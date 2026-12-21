import type { FileSpec } from "../types";
import { GO_STDLIB_PACKAGES, GO_TYPE_METHODS } from "./goStdlib";
import type { SymbolEntry } from "./types";

export interface ParsedGoWorkspace {
  /** Top-level functions across workspace Go files */
  functions: SymbolEntry[];
  /** Defined struct/interface/alias type names */
  types: SymbolEntry[];
  /** Fields + methods keyed by normalized type name (e.g. "User") */
  membersByType: Map<string, SymbolEntry[]>;
  /** Field types keyed by "TypeName.FieldName" -> normalized type name */
  fieldTypeMap: Map<string, string>;
  /** Function return type keyed by function name -> normalized primary return type */
  funcReturnType: Map<string, string>;
  /** Package alias -> stdlib package key (e.g. "myfmt" -> "fmt", "json" -> "json") */
  imports: Map<string, string>;
}

/** Strip leading pointer/slice/generic markers to get a lookup type name */
function normalizeType(raw: string): string {
  return raw
    .trim()
    .replace(/^\*+/, "")
    .replace(/\[.*\]$/, "")
    .trim();
}

function splitTopLevelCommas(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of input) {
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    else if (ch === ")" || ch === "]" || ch === "}") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

/** Parse Go parameter list like "a, b int, u *User" into [{ name, type, label }] */
function parseGoParams(paramStr: string): Array<{ name: string; type: string; label: string }> {
  const trimmed = paramStr.trim();
  if (!trimmed) return [];

  const chunks = splitTopLevelCommas(trimmed);
  const parsed: Array<{ name: string; type: string; label: string }> = [];

  // Go allows grouped params: "a, b int" -> "a" inherits "int" from the next typed entry.
  const rawEntries = chunks.map((chunk) => {
    const match = chunk.match(/^([A-Za-z_]\w*)(?:\s+(.+))?$/);
    if (!match) return { name: "", type: chunk, label: chunk };
    return {
      name: match[1],
      type: (match[2] ?? "").trim(),
      label: chunk,
    };
  });

  // Back-propagate types for grouped parameters
  let lastType = "";
  for (let i = rawEntries.length - 1; i >= 0; i--) {
    if (rawEntries[i].type) {
      lastType = rawEntries[i].type;
    } else if (lastType) {
      rawEntries[i].type = lastType;
      rawEntries[i].label = `${rawEntries[i].name} ${lastType}`;
    }
  }

  for (const e of rawEntries) {
    parsed.push(e);
  }
  return parsed;
}

function extractPrimaryReturnType(returns: string): string {
  const cleaned = returns.trim();
  if (!cleaned) return "";
  if (cleaned.startsWith("(") && cleaned.endsWith(")")) {
    const first = splitTopLevelCommas(cleaned.slice(1, -1))[0] ?? "";
    // Could be named return like "u *User" or unnamed "*User"
    const tokens = first.trim().split(/\s+/);
    const typeToken = tokens.length >= 2 ? tokens[tokens.length - 1] : tokens[0];
    return normalizeType(typeToken ?? "");
  }
  return normalizeType(cleaned);
}

function buildFunctionEntry(
  name: string,
  kind: "function" | "method",
  rawParams: string,
  rawReturns: string,
  ownerDoc?: string
): SymbolEntry {
  const params = parseGoParams(rawParams);
  const paramLabels = params.map((p) => p.label);
  const ret = rawReturns.trim();
  const detail = ret ? `func(${paramLabels.join(", ")}) ${ret}` : `func(${paramLabels.join(", ")})`;

  return {
    name,
    kind,
    detail,
    documentation: ownerDoc,
    insertText: name,
    returnType: extractPrimaryReturnType(ret) || undefined,
    params: paramLabels,
  };
}

function addMember(map: Map<string, SymbolEntry[]>, typeName: string, entry: SymbolEntry) {
  const key = normalizeType(typeName);
  if (!key) return;
  const list = map.get(key) ?? [];
  if (!list.some((existing) => existing.name === entry.name && existing.kind === entry.kind)) {
    list.push(entry);
    map.set(key, list);
  }
}

export function parseGoWorkspace(files: FileSpec[], activeSource: string): ParsedGoWorkspace {
  const functions: SymbolEntry[] = [];
  const seenFuncs = new Set<string>();
  const types: SymbolEntry[] = [];
  const seenTypes = new Set<string>();
  const membersByType = new Map<string, SymbolEntry[]>();
  const fieldTypeMap = new Map<string, string>();
  const funcReturnType = new Map<string, string>();
  const imports = new Map<string, string>();
  const embeddedStructs = new Map<string, string[]>();

  // Combine non-test Go files + active source so sibling files contribute symbols
  const sources: string[] = [activeSource];
  for (const f of files) {
    if (!f.path.endsWith(".go") || f.path.endsWith("_test.go")) continue;
    if (f.content !== activeSource) {
      sources.push(f.content);
    }
  }

  for (const src of sources) {
    // 1. Parse imports (single-line and grouped blocks)
    const importRegex = /(?:^|\s)(?:([A-Za-z_]\w*)\s+)?"([^"]+)"/gm;
    let impMatch: RegExpExecArray | null;
    while ((impMatch = importRegex.exec(src)) !== null) {
      const alias = impMatch[1];
      const pkgPath = impMatch[2];
      const baseName = pkgPath.split("/").pop() ?? pkgPath;
      if (GO_STDLIB_PACKAGES[baseName]) {
        imports.set(alias || baseName, baseName);
      }
    }

    // 2. Parse structs: type Name struct { ... }
    const structRegex = /\btype\s+([A-Za-z_]\w*)(?:\[[^\]]+\])?\s+struct\s*\{([\s\S]*?)\}/g;
    let structMatch: RegExpExecArray | null;
    while ((structMatch = structRegex.exec(src)) !== null) {
      const structName = structMatch[1];
      const body = structMatch[2];
      if (!seenTypes.has(structName)) {
        seenTypes.add(structName);
        types.push({
          name: structName,
          kind: "type",
          detail: `struct ${structName}`,
          insertText: structName,
        });
      }

      for (const rawLine of body.split("\n")) {
        const line = rawLine.replace(/\/\/.*$/, "").replace(/`[^`]*`/, "").trim();
        if (!line) continue;

        // Embedded struct: just "Base" or "*Base"
        const embeddedMatch = line.match(/^\*?([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)$/);
        if (embeddedMatch) {
          const embType = embeddedMatch[1];
          const embShort = embType.split(".").pop() ?? embType;
          const list = embeddedStructs.get(structName) ?? [];
          list.push(embType);
          embeddedStructs.set(structName, list);
          addMember(membersByType, structName, {
            name: embShort,
            kind: "field",
            detail: embType,
            documentation: `Embedded field of ${structName}`,
            insertText: embShort,
          });
          fieldTypeMap.set(`${structName}.${embShort}`, normalizeType(embType));
          continue;
        }

        // Regular field(s): "Name string" or "X, Y int"
        const fieldMatch = line.match(/^([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s+(.+)$/);
        if (fieldMatch) {
          const fieldNames = fieldMatch[1].split(",").map((s) => s.trim());
          const fieldType = fieldMatch[2].trim();
          for (const fieldName of fieldNames) {
            addMember(membersByType, structName, {
              name: fieldName,
              kind: "field",
              detail: fieldType,
              documentation: `Field of ${structName}`,
              insertText: fieldName,
            });
            fieldTypeMap.set(`${structName}.${fieldName}`, normalizeType(fieldType));
          }
        }
      }
    }

    // 3. Parse interfaces: type Name interface { ... }
    const ifaceRegex = /\btype\s+([A-Za-z_]\w*)(?:\[[^\]]+\])?\s+interface\s*\{([\s\S]*?)\}/g;
    let ifaceMatch: RegExpExecArray | null;
    while ((ifaceMatch = ifaceRegex.exec(src)) !== null) {
      const ifaceName = ifaceMatch[1];
      const body = ifaceMatch[2];
      if (!seenTypes.has(ifaceName)) {
        seenTypes.add(ifaceName);
        types.push({
          name: ifaceName,
          kind: "type",
          detail: `interface ${ifaceName}`,
          insertText: ifaceName,
        });
      }

      for (const rawLine of body.split("\n")) {
        const line = rawLine.replace(/\/\/.*$/, "").trim();
        const mMatch = line.match(/^([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(.*)$/);
        if (mMatch) {
          const entry = buildFunctionEntry(
            mMatch[1],
            "method",
            mMatch[2],
            mMatch[3],
            `Method on interface ${ifaceName}`
          );
          addMember(membersByType, ifaceName, entry);
        }
      }
    }

    // 4. Parse methods: func (r *Type) Method(params) returns {
    const methodRegex =
      /\bfunc\s+\(\s*(?:[A-Za-z_]\w*\s+)?(\*?[A-Za-z_]\w*(?:\[[^\]]+\])?)\s*\)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*([^{]*)\{/g;
    let methodMatch: RegExpExecArray | null;
    while ((methodMatch = methodRegex.exec(src)) !== null) {
      const receiverType = normalizeType(methodMatch[1]);
      const methodName = methodMatch[2];
      const entry = buildFunctionEntry(
        methodName,
        "method",
        methodMatch[3],
        methodMatch[4],
        `Method on ${receiverType}`
      );
      addMember(membersByType, receiverType, entry);
    }

    // 5. Parse top-level functions: func Name(params) returns {
    const funcRegex =
      /\bfunc\s+([A-Za-z_]\w*)(?:\[[^\]]+\])?\s*\(([^)]*)\)\s*([^{]*)\{/g;
    let funcMatch: RegExpExecArray | null;
    while ((funcMatch = funcRegex.exec(src)) !== null) {
      const funcName = funcMatch[1];
      if (funcName === "main" || funcName === "init") continue;
      if (seenFuncs.has(funcName)) continue;
      seenFuncs.add(funcName);
      const entry = buildFunctionEntry(
        funcName,
        "function",
        funcMatch[2],
        funcMatch[3],
        "Function in current lesson"
      );
      functions.push(entry);
      if (entry.returnType) {
        funcReturnType.set(funcName, entry.returnType);
      }
    }
  }

  // Promote embedded struct members onto outer structs
  for (const [outer, embeddedList] of embeddedStructs.entries()) {
    for (const emb of embeddedList) {
      const embKey = normalizeType(emb);
      const embMembers = membersByType.get(embKey) ?? GO_TYPE_METHODS[embKey] ?? [];
      for (const m of embMembers) {
        addMember(membersByType, outer, m);
      }
    }
  }

  return {
    functions,
    types,
    membersByType,
    fieldTypeMap,
    funcReturnType,
    imports,
  };
}

/**
 * Infer variable -> normalized type name in the active Go file up to the cursor line.
 * Handles receivers, function params, `var x Type`, `x := Type{}`, `x := NewType()`, etc.
 */
export function inferGoVariableTypes(
  sourceUpToCursor: string,
  workspace: ParsedGoWorkspace
): Map<string, string> {
  const vars = new Map<string, string>();

  // Package-level & local `var name Type`
  const varDeclRegex = /\bvar\s+([A-Za-z_]\w*)\s+(\*?[A-Za-z_][\w.]*(?:\[[^\]]+\])?)/g;
  let m: RegExpExecArray | null;
  while ((m = varDeclRegex.exec(sourceUpToCursor)) !== null) {
    vars.set(m[1], normalizeType(m[2]));
  }

  // Enclosing function receiver and params (use the last `func` header before cursor)
  const funcHeaderRegex =
    /\bfunc\s+(?:\(\s*([A-Za-z_]\w*)\s+(\*?[A-Za-z_]\w*(?:\[[^\]]+\])?)\s*\)\s+)?(?:[A-Za-z_]\w*(?:\[[^\]]+\])?)?\s*\(([^)]*)\)/g;
  let lastFuncMatch: RegExpExecArray | null = null;
  while ((m = funcHeaderRegex.exec(sourceUpToCursor)) !== null) {
    lastFuncMatch = m;
  }
  if (lastFuncMatch) {
    if (lastFuncMatch[1] && lastFuncMatch[2]) {
      vars.set(lastFuncMatch[1], normalizeType(lastFuncMatch[2]));
    }
    const params = parseGoParams(lastFuncMatch[3] ?? "");
    for (const p of params) {
      if (p.name && p.type) {
        vars.set(p.name, normalizeType(p.type));
      }
    }
  }

  // Struct literal: `x := Type{` or `x := &Type{` or `x := pkg.Type{`
  const litRegex = /\b([A-Za-z_]\w*)\s*:=\s*&?([A-Za-z_][\w.]*)\s*\{/g;
  while ((m = litRegex.exec(sourceUpToCursor)) !== null) {
    vars.set(m[1], normalizeType(m[2]));
  }

  // `x := new(Type)`
  const newRegex = /\b([A-Za-z_]\w*)\s*:=\s*new\(\s*([A-Za-z_][\w.]*)\s*\)/g;
  while ((m = newRegex.exec(sourceUpToCursor)) !== null) {
    vars.set(m[1], normalizeType(m[2]));
  }

  // Constructor / call assignment: `x := NewFoo(...)` or `x, err := pkg.Func(...)`
  const callRegex =
    /\b([A-Za-z_]\w*)(?:\s*,\s*([A-Za-z_]\w*))?\s*:=\s*([A-Za-z_][\w.]*)\s*\(/g;
  while ((m = callRegex.exec(sourceUpToCursor)) !== null) {
    const firstVar = m[1];
    const secondVar = m[2];
    const callee = m[3];

    if (secondVar === "err") {
      vars.set("err", "error");
    }

    if (callee.includes(".")) {
      const [pkgAlias, fnName] = callee.split(".");
      const stdPkg = workspace.imports.get(pkgAlias) ?? pkgAlias;
      const entry = GO_STDLIB_PACKAGES[stdPkg]?.find((e) => e.name === fnName);
      if (entry?.returnType) {
        vars.set(firstVar, normalizeType(entry.returnType));
      }
    } else {
      const ret = workspace.funcReturnType.get(callee);
      if (ret) {
        vars.set(firstVar, ret);
      }
    }
  }

  // Common convention: `err := ...`
  if (/\berr\s*:?=/.test(sourceUpToCursor) && !vars.has("err")) {
    vars.set("err", "error");
  }

  return vars;
}

/**
 * Extract all variables, parameters, receivers, and constants visible up to the cursor
 * so autocomplete suggests local & package-level variables with their types.
 */
export function extractGoScopeVariables(
  sourceUpToCursor: string,
  workspace: ParsedGoWorkspace
): SymbolEntry[] {
  const inferred = inferGoVariableTypes(sourceUpToCursor, workspace);
  const byName = new Map<string, SymbolEntry>();

  const upsert = (name: string, kind: "variable" | "constant", detail: string) => {
    if (!name || name === "_") return;
    const existing = byName.get(name);
    if (!existing || (existing.detail === "var" && detail !== "var")) {
      byName.set(name, {
        name,
        kind,
        detail,
        insertText: name,
      });
    }
  };

  // Seed with already-inferred typed variables (receivers, params, struct literals, constructors)
  for (const [name, typeName] of inferred.entries()) {
    upsert(name, "variable", typeName);
  }

  // Package-level & local `const Name ...`
  const constSingleRegex = /\bconst\s+([A-Za-z_]\w*)(?:\s+([A-Za-z_][\w.*[\]]*))?\s*=/g;
  let m: RegExpExecArray | null;
  while ((m = constSingleRegex.exec(sourceUpToCursor)) !== null) {
    upsert(m[1], "constant", m[2] || "const");
  }

  // Grouped `const ( ... )` blocks
  const constBlockRegex = /\bconst\s*\(([\s\S]*?)\)/g;
  while ((m = constBlockRegex.exec(sourceUpToCursor)) !== null) {
    for (const rawLine of m[1].split("\n")) {
      const line = rawLine.replace(/\/\/.*$/, "").trim();
      const lm = line.match(/^([A-Za-z_]\w*)(?:\s+([A-Za-z_][\w.*[\]]*))?(?:\s*=.*)?$/);
      if (lm) upsert(lm[1], "constant", lm[2] || "const");
    }
  }

  // Package-level & local `var a, b Type` or `var a = ...`
  const varSingleRegex = /\bvar\s+([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)(?:\s+([^=\n{]+))?/g;
  while ((m = varSingleRegex.exec(sourceUpToCursor)) !== null) {
    const names = m[1].split(",").map((s) => s.trim());
    const typeStr = (m[2] ?? "").trim();
    for (const name of names) {
      upsert(name, "variable", typeStr || inferred.get(name) || "var");
    }
  }

  // Grouped `var ( ... )` blocks
  const varBlockRegex = /\bvar\s*\(([\s\S]*?)\)/g;
  while ((m = varBlockRegex.exec(sourceUpToCursor)) !== null) {
    for (const rawLine of m[1].split("\n")) {
      const line = rawLine.replace(/\/\/.*$/, "").trim();
      const lm = line.match(/^([A-Za-z_]\w*)\s+([^=\n]+)/);
      if (lm) upsert(lm[1], "variable", lm[2].trim());
    }
  }

  // Find the enclosing function body so we only include local `:=` vars from the current function
  const funcHeaderRegex =
    /\bfunc\s+(?:\(\s*([A-Za-z_]\w*)\s+(\*?[A-Za-z_]\w*(?:\[[^\]]+\])?)\s*\)\s+)?(?:[A-Za-z_]\w*(?:\[[^\]]+\])?)?\s*\(([^)]*)\)\s*(?:\(([^)]*)\))?/g;
  let lastFuncMatch: RegExpExecArray | null = null;
  while ((m = funcHeaderRegex.exec(sourceUpToCursor)) !== null) {
    lastFuncMatch = m;
  }

  if (lastFuncMatch) {
    // Named return values: `func f(...) (total int, err error)`
    if (lastFuncMatch[4]) {
      const namedReturns = parseGoParams(lastFuncMatch[4]);
      for (const r of namedReturns) {
        if (r.name && r.type) {
          upsert(r.name, "variable", r.type);
        }
      }
    }

    const bodyStart = lastFuncMatch.index + lastFuncMatch[0].length;
    const currentFuncBody = sourceUpToCursor.slice(bodyStart);

    // Short variable declarations: `x := ...`, `k, v := range ...`, `a, b := foo()`
    const shortDeclRegex =
      /(?:^|[;\n{]|\bfor\s+|\bif\s+|\bswitch\s+)[ \t]*([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*:=/gm;
    while ((m = shortDeclRegex.exec(currentFuncBody)) !== null) {
      const names = m[1].split(",").map((s) => s.trim());
      for (const name of names) {
        upsert(name, "variable", inferred.get(name) || "var");
      }
    }
  }

  return Array.from(byName.values());
}

/** Resolve a dotted expression like `u` or `u.Profile` to its member list */
export function resolveGoDotCompletions(
  chain: string[],
  workspace: ParsedGoWorkspace,
  varTypes: Map<string, string>
): SymbolEntry[] {
  if (chain.length === 0) return [];

  const root = chain[0];

  // Case 1: Package selector (e.g. `fmt.`, `strings.`, `json.`)
  if (chain.length === 1) {
    const resolvedPkg = workspace.imports.get(root) ?? (GO_STDLIB_PACKAGES[root] ? root : undefined);
    if (resolvedPkg && GO_STDLIB_PACKAGES[resolvedPkg]) {
      return GO_STDLIB_PACKAGES[resolvedPkg];
    }
  }

  // Case 2: Variable or chained struct field (e.g. `u.`, `u.Profile.`, `mu.`, `b.`)
  let currentType = varTypes.get(root);
  if (!currentType) return [];

  for (let i = 1; i < chain.length; i++) {
    const fieldName = chain[i];
    const nextType = workspace.fieldTypeMap.get(`${currentType}.${fieldName}`);
    if (!nextType) return [];
    currentType = nextType;
  }

  return (
    workspace.membersByType.get(currentType) ??
    GO_TYPE_METHODS[currentType] ??
    []
  );
}
