import { useMemo, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import hljs from "highlight.js/lib/common";
import type { FileSpec } from "../types";

interface SolutionModalProps {
  open: boolean;
  files: FileSpec[];
  onClose: () => void;
  onApply: (files: FileSpec[]) => void;
}

function guessHljsLang(path: string): string | undefined {
  if (path.endsWith(".go")) return "go";
  if (path.endsWith(".py")) return "python";
  if (path.endsWith(".cpp") || path.endsWith(".cc") || path.endsWith(".h")) return "cpp";
  if (path.endsWith(".rs")) return "rust";
  if (path.endsWith(".ts") || path.endsWith(".tsx")) return "typescript";
  if (path.endsWith(".js") || path.endsWith(".jsx")) return "javascript";
  if (path.endsWith(".sql")) return "sql";
  if (path.endsWith(".sh")) return "bash";
  return undefined;
}

export function SolutionModal({ open, files, onClose, onApply }: SolutionModalProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const editableFiles = files.filter((f) => !f.readonly);
  const displayFiles = editableFiles.length > 0 ? editableFiles : files;
  const active = displayFiles[selectedIdx] ?? displayFiles[0];

  const highlightedHtml = useMemo(() => {
    if (!active?.content) return "";
    const lang = guessHljsLang(active.path);
    try {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(active.content, { language: lang }).value;
      }
      return hljs.highlightAuto(active.content).value;
    } catch {
      return active.content;
    }
  }, [active]);

  if (!open) return null;

  const handleCopy = async () => {
    if (!active) return;
    await navigator.clipboard.writeText(active.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141518]/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[82vh] flex flex-col rounded-xl border border-[#434754] bg-[#26282e] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[#343742] flex items-center justify-between">
          <h3 className="text-[15.5px] font-bold text-[#e4e7f0]">Reference Solution</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#9ca2b3] hover:text-[#e4e7f0] hover:bg-[#343742] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {displayFiles.length > 1 && (
          <div className="px-4 pt-2 border-b border-[#343742] flex gap-1 bg-[#1e1f24]">
            {displayFiles.map((f, idx) => (
              <button
                key={f.path}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-1.5 text-[13.5px] font-mono border-b-2 transition-colors cursor-pointer ${
                  idx === selectedIdx
                    ? "border-[#8caaee] text-[#e4e7f0]"
                    : "border-transparent text-[#9ca2b3] hover:text-[#e4e7f0]"
                }`}
              >
                {f.path}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-auto p-5 bg-[#1b1c20]">
          {active ? (
            <pre className="text-[14.5px] font-mono leading-relaxed whitespace-pre hljs">
              <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
            </pre>
          ) : (
            <p className="text-[13.5px] text-[#808699]">No solution available.</p>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#343742] flex items-center justify-between bg-[#26282e]">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg border border-[#434754] bg-[#2e3038] text-[13.5px] text-[#d2d6e0] hover:bg-[#343742] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#a6d189]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-[13.5px] text-[#9ca2b3] hover:text-[#e4e7f0] cursor-pointer transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onApply(displayFiles);
                onClose();
              }}
              className="px-3.5 py-1.5 rounded-lg bg-[#8caaee] hover:bg-[#9db7f2] text-[#1b1c20] font-semibold text-[13.5px] transition-colors cursor-pointer"
            >
              Apply to Editor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
