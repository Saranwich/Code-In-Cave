import type { Monaco } from "@monaco-editor/react";
import type { editor, Position } from "monaco-editor";
import {
  extractGoScopeVariables,
  inferGoVariableTypes,
  parseGoWorkspace,
  resolveGoDotCompletions,
} from "./goParser";
import { GO_BUILTINS } from "./goStdlib";
import {
  CPP_CONTAINER_METHODS,
  CPP_STL_FUNCTIONS,
  PYTHON_BUILTINS,
  PYTHON_COMMON_METHODS,
  PYTHON_MODULES,
  RUST_COMMON_METHODS,
  SQL_COMPLETIONS,
  parseCppLocalFunctions,
  parsePythonLocalSymbols,
  parseRustLocalSymbols,
} from "./otherLanguages";
import type { SymbolEntry, SymbolKind, WorkspaceFilesGetter } from "./types";

const registeredMonacos = new WeakSet<object>();
let currentGetFiles: WorkspaceFilesGetter = () => [];

function mapCompletionKind(monaco: Monaco, kind: SymbolKind) {
  const K = monaco.languages.CompletionItemKind;
  switch (kind) {
    case "function":
      return K.Function;
    case "method":
      return K.Method;
    case "field":
      return K.Field;
    case "type":
      return K.Struct;
    case "constant":
      return K.Constant;
    case "variable":
      return K.Variable;
    case "module":
      return K.Module;
    case "keyword":
      return K.Keyword;
    case "snippet":
      return K.Snippet;
  }
}

function toCompletionItem(
  monaco: Monaco,
  entry: SymbolEntry,
  range: {
    startLineNumber: number;
    endLineNumber: number;
    startColumn: number;
    endColumn: number;
  },
  sortPrefix = "1"
) {
  const insertText = entry.insertText ?? entry.name;
  return {
    label: {
      label: entry.name,
      detail: entry.detail ? `  ${entry.detail}` : undefined,
    },
    kind: mapCompletionKind(monaco, entry.kind),
    detail: entry.detail,
    documentation: entry.documentation ? { value: entry.documentation } : undefined,
    insertText,
    range,
    sortText: `${sortPrefix}_${entry.name}`,
  };
}

const GO_DOT_CHAIN_BEFORE_WORD =
  /((?:\(\s*\*+\s*[A-Za-z_]\w*\s*\)|[A-Za-z_]\w*)(?:\.[A-Za-z_]\w*)*)\.\w*$/;
const GO_DOT_CHAIN_EXACT =
  /((?:\(\s*\*+\s*[A-Za-z_]\w*\s*\)|[A-Za-z_]\w*)(?:\.[A-Za-z_]\w*)*)\.$/;

function splitGoChain(expr: string): string[] {
  return expr
    .split(".")
    .map((part) => part.replace(/^\(\s*\*+\s*|\s*\)$/g, "").trim())
    .filter(Boolean);
}

function registerGoProviders(monaco: Monaco) {
  // 1. Completion Provider
  monaco.languages.registerCompletionItemProvider("go", {
    triggerCharacters: ["."],
    provideCompletionItems(model: editor.ITextModel, position: Position) {
      const source = model.getValue();
      const workspace = parseGoWorkspace(currentGetFiles(), source);

      const linePrefix = model.getValueInRange({
        startLineNumber: position.lineNumber,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      });

      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      // Check if cursor is right after a dot chain: e.g. `fmt.`, `(*e).messag`, `u.Profile.Na`
      const dotMatch = linePrefix.match(GO_DOT_CHAIN_BEFORE_WORD);
      if (dotMatch) {
        const chain = splitGoChain(dotMatch[1]);
        const sourceUpToCursor = model.getValueInRange({
          startLineNumber: 1,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column,
        });
        const varTypes = inferGoVariableTypes(sourceUpToCursor, workspace);
        const members = resolveGoDotCompletions(chain, workspace, varTypes);
        return {
          suggestions: members.map((entry) => toCompletionItem(monaco, entry, range, "0")),
        };
      }

      // Top-level completions: local variables/constants, local functions, local types, imported stdlib packages, builtins
      const sourceUpToCursor = model.getValueInRange({
        startLineNumber: 1,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      });
      const scopeVars = extractGoScopeVariables(sourceUpToCursor, workspace);

      const suggestions = [
        ...scopeVars.map((e) => toCompletionItem(monaco, e, range, "0")),
        ...workspace.functions.map((e) => toCompletionItem(monaco, e, range, "1")),
        ...workspace.types.map((e) => toCompletionItem(monaco, e, range, "1")),
        ...Array.from(workspace.imports.keys()).map((alias) =>
          toCompletionItem(
            monaco,
            {
              name: alias,
              kind: "module",
              detail: `package ${workspace.imports.get(alias)}`,
              insertText: alias,
            },
            range,
            "1"
          )
        ),
        ...GO_BUILTINS.map((e) => toCompletionItem(monaco, e, range, "2")),
      ];

      return { suggestions };
    },
  });

  // 2. Signature Help Provider (parameter hints inside `foo(` or `fmt.Sprintf(`)
  monaco.languages.registerSignatureHelpProvider("go", {
    signatureHelpTriggerCharacters: ["(", ","],
    provideSignatureHelp(model: editor.ITextModel, position: Position) {
      const linePrefix = model.getValueInRange({
        startLineNumber: position.lineNumber,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      });

      // Walk backwards to find the unmatched '(' and count top-level commas
      let depth = 0;
      let activeParam = 0;
      let openIdx = -1;
      for (let i = linePrefix.length - 1; i >= 0; i--) {
        const ch = linePrefix[i];
        if (ch === ")") depth++;
        else if (ch === "(") {
          if (depth === 0) {
            openIdx = i;
            break;
          }
          depth--;
        } else if (ch === "," && depth === 0) {
          activeParam++;
        }
      }
      if (openIdx === -1) return null;

      const beforeParen = linePrefix.slice(0, openIdx).trimEnd();
      const calleeMatch = beforeParen.match(
        /((?:\(\s*\*+\s*[A-Za-z_]\w*\s*\)|[A-Za-z_]\w*)(?:\.[A-Za-z_]\w*)*)$/
      );
      if (!calleeMatch) return null;

      const callee = calleeMatch[1];
      const source = model.getValue();
      const workspace = parseGoWorkspace(currentGetFiles(), source);

      let entry: SymbolEntry | undefined;
      if (callee.includes(".")) {
        const parts = splitGoChain(callee);
        const fnName = parts.pop()!;
        const sourceUpToCursor = model.getValueInRange({
          startLineNumber: 1,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column,
        });
        const varTypes = inferGoVariableTypes(sourceUpToCursor, workspace);
        const members = resolveGoDotCompletions(parts, workspace, varTypes);
        entry = members.find((m) => m.name === fnName);
      } else {
        entry =
          workspace.functions.find((f) => f.name === callee) ??
          GO_BUILTINS.find((b) => b.name === callee);
      }

      if (!entry) return null;

      const params = entry.params ?? [];
      return {
        value: {
          signatures: [
            {
              label: `${entry.name}${entry.detail.replace(/^func/, "")}`,
              documentation: entry.documentation ? { value: entry.documentation } : undefined,
              parameters: params.map((p) => ({ label: p })),
            },
          ],
          activeSignature: 0,
          activeParameter: Math.min(activeParam, Math.max(0, params.length - 1)),
        },
        dispose() {},
      };
    },
  });

  // 3. Hover Provider (shows signature + doc on hover for stdlib & local symbols)
  monaco.languages.registerHoverProvider("go", {
    provideHover(model: editor.ITextModel, position: Position) {
      const word = model.getWordAtPosition(position);
      if (!word) return null;

      const source = model.getValue();
      const workspace = parseGoWorkspace(currentGetFiles(), source);

      const lineContent = model.getLineContent(position.lineNumber);
      const beforeWord = lineContent.slice(0, word.startColumn - 1);
      const dotMatch = beforeWord.match(GO_DOT_CHAIN_EXACT);

      let entry: SymbolEntry | undefined;
      if (dotMatch) {
        const chain = splitGoChain(dotMatch[1]);
        const sourceUpToCursor = model.getValueInRange({
          startLineNumber: 1,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column,
        });
        const varTypes = inferGoVariableTypes(sourceUpToCursor, workspace);
        const members = resolveGoDotCompletions(chain, workspace, varTypes);
        entry = members.find((m) => m.name === word.word);
      } else {
        entry =
          workspace.functions.find((f) => f.name === word.word) ??
          workspace.types.find((t) => t.name === word.word) ??
          GO_BUILTINS.find((b) => b.name === word.word);
      }

      if (!entry) return null;

      const contents = [{ value: `\`\`\`go\n${entry.name} ${entry.detail}\n\`\`\`` }];
      if (entry.documentation) {
        contents.push({ value: entry.documentation });
      }
      return {
        range: new monaco.Range(
          position.lineNumber,
          word.startColumn,
          position.lineNumber,
          word.endColumn
        ),
        contents,
      };
    },
  });
}

function registerPythonProvider(monaco: Monaco) {
  monaco.languages.registerCompletionItemProvider("python", {
    triggerCharacters: ["."],
    provideCompletionItems(model: editor.ITextModel, position: Position) {
      const source = model.getValue();
      const local = parsePythonLocalSymbols(source);
      const linePrefix = model.getValueInRange({
        startLineNumber: position.lineNumber,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      });
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const dotMatch = linePrefix.match(/([A-Za-z_]\w*)\.\w*$/);
      if (dotMatch) {
        const target = dotMatch[1];
        if (PYTHON_MODULES[target]) {
          return {
            suggestions: PYTHON_MODULES[target].map((e) => toCompletionItem(monaco, e, range, "0")),
          };
        }
        return {
          suggestions: [
            ...local.methods.map((e) => toCompletionItem(monaco, e, range, "0")),
            ...PYTHON_COMMON_METHODS.map((e) => toCompletionItem(monaco, e, range, "1")),
          ],
        };
      }

      return {
        suggestions: [
          ...local.functions.map((e) => toCompletionItem(monaco, e, range, "0")),
          ...PYTHON_BUILTINS.map((e) => toCompletionItem(monaco, e, range, "1")),
          ...Object.keys(PYTHON_MODULES).map((mod) =>
            toCompletionItem(
              monaco,
              { name: mod, kind: "module", detail: `module ${mod}`, insertText: mod },
              range,
              "2"
            )
          ),
        ],
      };
    },
  });
}

function registerCppProvider(monaco: Monaco) {
  monaco.languages.registerCompletionItemProvider("cpp", {
    triggerCharacters: [".", ">", ":"],
    provideCompletionItems(model: editor.ITextModel, position: Position) {
      const source = model.getValue();
      const localFuncs = parseCppLocalFunctions(source);
      const linePrefix = model.getValueInRange({
        startLineNumber: position.lineNumber,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      });
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      if (/(?:\.|->)\w*$/.test(linePrefix)) {
        return {
          suggestions: CPP_CONTAINER_METHODS.map((e) => toCompletionItem(monaco, e, range, "0")),
        };
      }

      return {
        suggestions: [
          ...localFuncs.map((e) => toCompletionItem(monaco, e, range, "0")),
          ...CPP_STL_FUNCTIONS.map((e) => toCompletionItem(monaco, e, range, "1")),
        ],
      };
    },
  });
}

function registerRustProvider(monaco: Monaco) {
  monaco.languages.registerCompletionItemProvider("rust", {
    triggerCharacters: ["."],
    provideCompletionItems(model: editor.ITextModel, position: Position) {
      const source = model.getValue();
      const local = parseRustLocalSymbols(source);
      const linePrefix = model.getValueInRange({
        startLineNumber: position.lineNumber,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      });
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      if (/\.\w*$/.test(linePrefix)) {
        return {
          suggestions: [
            ...local.methods.map((e) => toCompletionItem(monaco, e, range, "0")),
            ...RUST_COMMON_METHODS.map((e) => toCompletionItem(monaco, e, range, "1")),
          ],
        };
      }

      return {
        suggestions: local.functions.map((e) => toCompletionItem(monaco, e, range, "0")),
      };
    },
  });
}

function registerSqlProvider(monaco: Monaco) {
  monaco.languages.registerCompletionItemProvider("sql", {
    provideCompletionItems(model: editor.ITextModel, position: Position) {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };
      return {
        suggestions: SQL_COMPLETIONS.map((e) => toCompletionItem(monaco, e, range, "0")),
      };
    },
  });
}

/**
 * Registers language completion, signature help, and hover providers once per
 * Monaco instance while always reading the latest workspace files via `getFiles`.
 */
export function registerIntelliSense(monaco: Monaco, getFiles: WorkspaceFilesGetter) {
  currentGetFiles = getFiles;
  if (registeredMonacos.has(monaco)) return;
  registeredMonacos.add(monaco);

  registerGoProviders(monaco);
  registerPythonProvider(monaco);
  registerCppProvider(monaco);
  registerRustProvider(monaco);
  registerSqlProvider(monaco);
}

/** Keep the active lesson files pointer updated without re-registering providers */
export function updateIntelliSenseFiles(getFiles: WorkspaceFilesGetter) {
  currentGetFiles = getFiles;
}
