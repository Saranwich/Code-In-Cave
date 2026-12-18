import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Terminal,
  XCircle,
} from "lucide-react";
import type { GradeResponse, GraderMode, IOTestCase } from "../types";

interface OutputConsoleProps {
  mode: GraderMode;
  result: GradeResponse | null;
  running: boolean;
  error: string | null;
  sampleCases: IOTestCase[];
  customStdin: string;
  useCustomStdin: boolean;
  onChangeCustomStdin: (val: string) => void;
  onToggleCustomStdin: (enabled: boolean) => void;
}

export function OutputConsole({
  mode,
  result,
  running,
  error,
  sampleCases,
  customStdin,
  useCustomStdin,
  onChangeCustomStdin,
  onToggleCustomStdin,
}: OutputConsoleProps) {
  const [activeTab, setActiveTab] = useState<"output" | "stdin">("output");
  const [expandedCase, setExpandedCase] = useState<string | null>(null);

  const verdictBadgeColor = (verdict: string, passed: boolean) => {
    if (passed || verdict === "AC" || verdict === "PASS") {
      return "bg-[#a6d189]/15 text-[#a6d189] border-[#a6d189]/35";
    }
    if (verdict === "TLE") {
      return "bg-[#e5c890]/15 text-[#e5c890] border-[#e5c890]/35";
    }
    return "bg-[#e78284]/15 text-[#e78284] border-[#e78284]/35";
  };

  return (
    <div className="h-full flex flex-col bg-[#1e1f24] border-t border-[#343742] min-h-0">
      {/* Console Header */}
      <div className="h-9 shrink-0 px-3 bg-[#26282e] border-b border-[#343742]/80 flex items-center justify-between text-[13.5px]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("output")}
            className={`px-2.5 py-1 rounded-md text-[13.5px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === "output"
                ? "bg-[#343742] text-[#e4e7f0]"
                : "text-[#9ca2b3] hover:text-[#e4e7f0]"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Output
          </button>

          {mode === "io" && (
            <button
              type="button"
              onClick={() => setActiveTab("stdin")}
              className={`px-2.5 py-1 rounded-md text-[13.5px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === "stdin"
                  ? "bg-[#343742] text-[#e4e7f0]"
                  : "text-[#9ca2b3] hover:text-[#e4e7f0]"
              }`}
            >
              Custom Stdin
              {useCustomStdin && <span className="w-1.5 h-1.5 rounded-full bg-[#8caaee]" />}
            </button>
          )}
        </div>

        {result && !running && (
          <div className="flex items-center gap-2.5">
            <span
              className={`px-2 py-0.5 rounded-md border text-[13px] font-semibold font-mono ${verdictBadgeColor(
                result.verdict,
                result.passed
              )}`}
            >
              {result.verdict}
            </span>
            <span className="text-[#808699] font-mono text-[13px] flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {Math.round(result.duration_ms)} ms
            </span>
          </div>
        )}
      </div>

      {/* Console Body */}
      <div className="flex-1 overflow-y-auto p-4 text-[13.5px] font-mono min-h-0">
        {activeTab === "stdin" && mode === "io" ? (
          <div className="space-y-3 font-sans">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[13.5px] text-[#d2d6e0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={useCustomStdin}
                  onChange={(e) => onToggleCustomStdin(e.target.checked)}
                  className="rounded border-[#434754] bg-[#1b1c20] accent-[#8caaee]"
                />
                Use custom stdin when clicking <strong className="text-[#e4e7f0]">Run</strong>
              </label>

              {sampleCases.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onChangeCustomStdin(sampleCases[0].input);
                    onToggleCustomStdin(true);
                  }}
                  className="text-[13.5px] text-[#8caaee] hover:text-[#babbf1] cursor-pointer"
                >
                  Load sample #1
                </button>
              )}
            </div>

            <textarea
              value={customStdin}
              onChange={(e) => {
                onChangeCustomStdin(e.target.value);
                if (!useCustomStdin) onToggleCustomStdin(true);
              }}
              placeholder="Paste custom input here..."
              rows={5}
              className="w-full rounded-lg bg-[#1b1c20] border border-[#343742] p-3 text-[13.5px] font-mono text-[#d2d6e0] placeholder:text-[#6c7182] focus:outline-none focus:border-[#8caaee]/70"
            />
          </div>
        ) : running ? (
          <div className="text-[#9ca2b3] flex items-center gap-2 py-2 font-sans">
            <span className="w-2 h-2 rounded-full bg-[#8caaee] animate-pulse" />
            Running code...
          </div>
        ) : error ? (
          <div className="rounded-lg border border-[#e78284]/35 bg-[#e78284]/10 p-3 text-[#e78284] font-sans">
            {error}
          </div>
        ) : !result ? (
          <div className="text-[#808699] font-sans py-1">
            Press{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-[#2e3038] border border-[#343742] text-[#d2d6e0] text-[13px]">
              ⌘↵
            </kbd>{" "}
            to Run or{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-[#2e3038] border border-[#343742] text-[#d2d6e0] text-[13px]">
              ⌘⇧↵
            </kbd>{" "}
            to Submit.
          </div>
        ) : (
          <div className="space-y-3">
            {/* Summary banner */}
            <div
              className={`rounded-lg border px-3.5 py-2.5 flex items-center gap-2 font-sans text-[13.5px] font-medium ${
                result.passed
                  ? "border-[#a6d189]/35 bg-[#a6d189]/10 text-[#a6d189]"
                  : "border-[#e78284]/35 bg-[#e78284]/10 text-[#e78284]"
              }`}
            >
              {result.passed ? (
                <CheckCircle2 className="w-4 h-4 text-[#a6d189] shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-[#e78284] shrink-0" />
              )}
              <span>{result.summary}</span>
            </div>

            {/* Compile error */}
            {result.compile_error && (
              <div className="rounded-lg border border-[#e78284]/30 bg-[#1b1c20] p-3.5">
                <div className="text-[#e78284] font-sans font-medium mb-1.5 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Compiler Output
                </div>
                <pre className="whitespace-pre-wrap text-[#ea999c] text-[13px] leading-relaxed">
                  {result.compile_error}
                </pre>
              </div>
            )}

            {/* Structured test cases */}
            {result.cases.length > 0 && (
              <div className="space-y-1.5">
                {result.cases.map((tc) => {
                  const autoOpen = !tc.passed && expandedCase === null;
                  const isOpen =
                    expandedCase === tc.name ||
                    (autoOpen && result.cases.find((c) => !c.passed)?.name === tc.name);
                  const hasDetails = Boolean(
                    tc.output || tc.input !== null || tc.expected !== null || tc.actual !== null
                  );

                  return (
                    <div
                      key={tc.name}
                      className="rounded-lg border border-[#343742] bg-[#26282e] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedCase(isOpen ? "__none__" : tc.name)}
                        className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-[#2e3038]/60 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {hasDetails ? (
                            isOpen ? (
                              <ChevronDown className="w-3.5 h-3.5 text-[#808699] shrink-0" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-[#808699] shrink-0" />
                            )
                          ) : (
                            <span className="w-3.5" />
                          )}
                          {tc.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#a6d189] shrink-0" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-[#e78284] shrink-0" />
                          )}
                          <span className="text-[#d2d6e0] truncate">{tc.name}</span>
                          {tc.hidden && (
                            <span className="px-1.5 py-0.2 rounded bg-[#343742] text-[#9ca2b3] text-[10px] font-sans">
                              hidden
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span
                            className={`text-[11.5px] font-semibold ${
                              tc.passed ? "text-[#a6d189]" : "text-[#e78284]"
                            }`}
                          >
                            {tc.verdict}
                          </span>
                          <span className="text-[#808699] text-[11.5px]">
                            {Math.round(tc.duration_ms)}ms
                          </span>
                        </div>
                      </button>

                      {isOpen && hasDetails && (
                        <div className="px-3 pb-3 pt-2 border-t border-[#343742]/70 space-y-2.5">
                          {tc.output && (
                            <pre className="whitespace-pre-wrap text-[#d2d6e0] bg-[#1b1c20] p-2.5 rounded-md border border-[#343742]/80 text-[13px] leading-relaxed">
                              {tc.output}
                            </pre>
                          )}

                          {tc.input !== null && (
                            <div>
                              <div className="text-[11.5px] text-[#808699] font-sans mb-1">
                                Input
                              </div>
                              <pre className="whitespace-pre-wrap text-[#d2d6e0] bg-[#1b1c20] p-2.5 rounded-md border border-[#343742]/80">
                                {tc.input}
                              </pre>
                            </div>
                          )}

                          {tc.expected !== null && tc.actual !== null && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              <div>
                                <div className="text-[11.5px] text-[#a6d189] font-sans mb-1">
                                  Expected
                                </div>
                                <pre className="whitespace-pre-wrap text-[#a6d189] bg-[#1b1c20] p-2.5 rounded-md border border-[#a6d189]/25">
                                  {tc.expected}
                                </pre>
                              </div>
                              <div>
                                <div className="text-[11.5px] text-[#e78284] font-sans mb-1">
                                  Actual
                                </div>
                                <pre className="whitespace-pre-wrap text-[#ea999c] bg-[#1b1c20] p-2.5 rounded-md border border-[#e78284]/25">
                                  {tc.actual || "(empty)"}
                                </pre>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Raw stdout / stderr when applicable */}
            {result.stdout.trim() && result.cases.length === 0 && (
              <div>
                <div className="text-[11.5px] text-[#808699] font-sans mb-1">stdout</div>
                <pre className="whitespace-pre-wrap text-[#d2d6e0] bg-[#1b1c20] p-3 rounded-lg border border-[#343742] leading-relaxed">
                  {result.stdout}
                </pre>
              </div>
            )}

            {result.stderr.trim() && !result.compile_error && (
              <div>
                <div className="text-[11.5px] text-[#e78284] font-sans mb-1">stderr</div>
                <pre className="whitespace-pre-wrap text-[#ea999c] bg-[#1b1c20] p-3 rounded-lg border border-[#e78284]/30 leading-relaxed">
                  {result.stderr}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
