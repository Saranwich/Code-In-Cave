import type { FileSpec } from "../types";

export type SymbolKind =
  | "function"
  | "method"
  | "field"
  | "type"
  | "constant"
  | "variable"
  | "module"
  | "keyword"
  | "snippet";

export interface SymbolEntry {
  name: string;
  kind: SymbolKind;
  /** Type signature or short detail shown on the right of the suggest row */
  detail: string;
  /** Short human-readable documentation */
  documentation?: string;
  /** Snippet text for insertion (falls back to name + parens for functions/methods) */
  insertText?: string;
  /** Return type hint used for simple type inference (e.g. "strings.Builder", "error") */
  returnType?: string;
  /** Parameter labels for SignatureHelp */
  params?: string[];
}

export type WorkspaceFilesGetter = () => FileSpec[];
