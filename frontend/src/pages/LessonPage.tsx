import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Editor, { type Monaco, type OnMount } from "@monaco-editor/react";
import type { editor as MonacoEditor } from "monaco-editor";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Send,
} from "lucide-react";
import { api } from "../api";
import { Navbar } from "../components/Navbar";
import { OutputConsole } from "../components/OutputConsole";
import { SolutionModal } from "../components/SolutionModal";
import {
  registerIntelliSense,
  updateIntelliSenseFiles,
} from "../editor/registerIntelliSense";
import {
  CATPPUCCIN_MONACO_THEME,
  registerCatppuccinTheme,
} from "../theme/catppuccinMonaco";
import type {
  FileSpec,
  GradeResponse,
  LessonDetail,
  TrackDetail,
} from "../types";

const MONACO_LANG_MAP: Record<string, string> = {
  go: "go",
  python: "python",
  cpp: "cpp",
  rust: "rust",
  javascript: "javascript",
  typescript: "typescript",
  sql: "sql",
  shell: "shell",
};

function guessMonacoLanguage(path: string, fallbackLang: string): string {
  if (path.endsWith(".go")) return "go";
  if (path === "go.mod" || path.endsWith(".mod")) return "plaintext";
  if (path.endsWith(".py")) return "python";
  if (path.endsWith(".cpp") || path.endsWith(".cc") || path.endsWith(".h")) return "cpp";
  if (path.endsWith(".rs")) return "rust";
  if (path.endsWith(".ts") || path.endsWith(".tsx")) return "typescript";
  if (path.endsWith(".js") || path.endsWith(".jsx")) return "javascript";
  if (path.endsWith(".sql")) return "sql";
  if (path.endsWith(".sh")) return "shell";
  if (path.endsWith(".json")) return "json";
  if (path.endsWith(".yaml") || path.endsWith(".yml")) return "yaml";
  return MONACO_LANG_MAP[fallbackLang] ?? "plaintext";
}

export function LessonPage() {
  const { trackId = "", lessonId = "" } = useParams();
  const navigate = useNavigate();

  const [track, setTrack] = useState<TrackDetail | null>(null);
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [language, setLanguage] = useState<string>("go");
  const [filesByLang, setFilesByLang] = useState<Record<string, FileSpec[]>>({});
  const [activeFilePath, setActiveFilePath] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [running, setRunning] = useState(false);
  const [gradeResult, setGradeResult] = useState<GradeResponse | null>(null);
  const [gradeError, setGradeError] = useState<string | null>(null);

  const [customStdin, setCustomStdin] = useState("");
  const [useCustomStdin, setUseCustomStdin] = useState(false);

  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [revealedHints, setRevealedHints] = useState(0);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [solutionFiles, setSolutionFiles] = useState<FileSpec[]>([]);

  // Resizable split ratios
  const [leftPct, setLeftPct] = useState(46);
  const [consoleHeight, setConsoleHeight] = useState(230);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);

  const files = useMemo(() => filesByLang[language] ?? [], [filesByLang, language]);
  const filesRef = useRef<FileSpec[]>(files);
  useEffect(() => {
    filesRef.current = files;
    updateIntelliSenseFiles(() => filesRef.current);
  }, [files]);

  const handleEditorBeforeMount = useCallback((monaco: Monaco) => {
    registerCatppuccinTheme(monaco);
    registerIntelliSense(monaco, () => filesRef.current);
  }, []);

  const handleEditorMount: OnMount = useCallback((editorInstance) => {
    editorRef.current = editorInstance;
  }, []);

  const currentChapter = track?.chapters.find((c) => c.id === lesson?.chapter_id);
  const currentLessonOrder = currentChapter?.lessons.find((l) => l.id === lesson?.id)?.order;

  // Load track + lesson
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    setGradeResult(null);
    setGradeError(null);
    setRevealedHints(0);
    setSolutionOpen(false);
    setUseCustomStdin(false);
    setCustomStdin("");
    setSaveState("idle");

    Promise.all([api.getTrack(trackId), api.getLesson(trackId, lessonId)])
      .then(([trackData, lessonData]) => {
        if (!active) return;
        setTrack(trackData);
        setLesson(lessonData);
        const defaultLang = lessonData.default_language;
        setLanguage(defaultLang);
        setFilesByLang(lessonData.files_by_language);
        const langFiles = lessonData.files_by_language[defaultLang] ?? [];
        setActiveFilePath(langFiles[0]?.path ?? "");
      })
      .catch((err) => active && setLoadError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [trackId, lessonId]);

  const scheduleAutoSave = useCallback(
    (nextFiles: FileSpec[], lang: string) => {
      if (!trackId || !lessonId) return;
      setSaveState("saving");
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        const editable = nextFiles
          .filter((f) => !f.readonly)
          .map((f) => ({ path: f.path, content: f.content }));
        api
          .saveDrafts(trackId, lessonId, lang, editable)
          .then(() => setSaveState("saved"))
          .catch(() => setSaveState("idle"));
      }, 600);
    },
    [trackId, lessonId]
  );

  const handleLanguageChange = (nextLang: string) => {
    if (!lesson) return;
    setLanguage(nextLang);
    const nextFiles = filesByLang[nextLang] ?? lesson.files_by_language[nextLang] ?? [];
    setActiveFilePath(nextFiles[0]?.path ?? "");
    setGradeResult(null);
  };

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      const updated = value ?? "";
      // Resolve the target file directly from the active Monaco model URI instead of
      // relying on the React `activeFilePath` closure. @monaco-editor/react calls
      // `editor.setValue()` on read-only tab switches without suppressing `onChange`
      // and before re-binding the `onChange` listener, which would otherwise overwrite
      // the previously active editable tab with the read-only file's content.
      const modelUriPath = editorRef.current?.getModel()?.uri.path.replace(/^\/+/, "");
      const prefix = `${trackId}/${lessonId}/${language}/`;
      let targetPath = activeFilePath;
      if (modelUriPath) {
        if (!modelUriPath.startsWith(prefix)) return;
        targetPath = modelUriPath.slice(prefix.length);
      }

      setFilesByLang((prev) => {
        const current = prev[language] ?? [];
        const target = current.find((f) => f.path === targetPath);
        if (!target || target.readonly || target.content === updated) {
          return prev;
        }
        const next = current.map((f) =>
          f.path === targetPath ? { ...f, content: updated } : f
        );
        scheduleAutoSave(next, language);
        return { ...prev, [language]: next };
      });
    },
    [trackId, lessonId, language, activeFilePath, scheduleAutoSave]
  );

  const handleRunOrSubmit = useCallback(
    async (action: "run" | "submit") => {
      if (!lesson || running) return;
      setRunning(true);
      setGradeError(null);
      try {
        const payloadFiles = files
          .filter((f) => !f.readonly)
          .map((f) => ({ path: f.path, content: f.content }));

        const res =
          action === "run"
            ? await api.runLesson(trackId, lessonId, {
                language,
                files: payloadFiles,
                custom_stdin:
                  lesson.mode === "io" && useCustomStdin ? customStdin : null,
              })
            : await api.submitLesson(trackId, lessonId, {
                language,
                files: payloadFiles,
              });

        setGradeResult(res);

        // Reflect solved state immediately in top bar dots & dropdown
        if (res.solved && !lesson.solved) {
          setLesson((prev) => (prev ? { ...prev, solved: true } : prev));
          setTrack((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              solved_lessons: prev.solved_lessons + 1,
              chapters: prev.chapters.map((ch) => ({
                ...ch,
                lessons: ch.lessons.map((l) =>
                  l.id === lessonId ? { ...l, solved: true } : l
                ),
              })),
            };
          });
        }
      } catch (err) {
        setGradeError(err instanceof Error ? err.message : "Execution failed");
      } finally {
        setRunning(false);
      }
    },
    [lesson, running, files, trackId, lessonId, language, useCustomStdin, customStdin]
  );

  // Global keyboard shortcuts:
  // Cmd/Ctrl+Enter = Run, Cmd/Ctrl+Shift+Enter = Submit
  // Cmd/Ctrl+. = Next lesson, Cmd/Ctrl+, = Previous lesson
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;

      if (e.key === "Enter") {
        e.preventDefault();
        void handleRunOrSubmit(e.shiftKey ? "submit" : "run");
        return;
      }

      if (e.shiftKey) return;

      if (e.key === "." || e.code === "Period") {
        e.preventDefault();
        e.stopPropagation();
        if (lesson?.next_lesson_id) {
          navigate(`/tracks/${trackId}/lessons/${lesson.next_lesson_id}`);
        }
        return;
      }

      if (e.key === "," || e.code === "Comma") {
        e.preventDefault();
        e.stopPropagation();
        if (lesson?.prev_lesson_id) {
          navigate(`/tracks/${trackId}/lessons/${lesson.prev_lesson_id}`);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [
    handleRunOrSubmit,
    lesson?.next_lesson_id,
    lesson?.prev_lesson_id,
    navigate,
    trackId,
  ]);

  const handleReset = async () => {
    if (!lesson) return;
    if (!window.confirm("Reset your code to the original starter files?")) return;
    await api.resetDrafts(trackId, lessonId, language);
    const fresh = await api.getLesson(trackId, lessonId);
    setLesson(fresh);
    const nextFiles = fresh.files_by_language[language] ?? [];
    setFilesByLang((prev) => ({ ...prev, [language]: nextFiles }));
    setActiveFilePath(nextFiles[0]?.path ?? "");
    setSaveState("idle");
    setGradeResult(null);
  };

  const handleOpenSolution = async () => {
    try {
      const sol = await api.getSolution(trackId, lessonId, language);
      setSolutionFiles(sol.files);
      setSolutionOpen(true);
    } catch (err) {
      setGradeError(err instanceof Error ? err.message : "No solution available");
    }
  };

  const handleApplySolution = (solFiles: FileSpec[]) => {
    const byPath = new Map(solFiles.map((f) => [f.path, f.content]));
    setFilesByLang((prev) => {
      const current = prev[language] ?? [];
      const next = current.map((f) =>
        !f.readonly && byPath.has(f.path)
          ? { ...f, content: byPath.get(f.path)! }
          : f
      );
      scheduleAutoSave(next, language);
      return { ...prev, [language]: next };
    });
  };

  // Drag handlers for resizing panes
  const startHorizontalDrag = () => {
    const onMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftPct(Math.min(68, Math.max(28, pct)));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const startVerticalDrag = (startY: number) => {
    const initial = consoleHeight;
    const onMove = (e: MouseEvent) => {
      const delta = startY - e.clientY;
      setConsoleHeight(Math.min(520, Math.max(120, initial + delta)));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const activeFile = files.find((f) => f.path === activeFilePath) ?? files[0];

  return (
    <div className="h-screen flex flex-col bg-[#232428] overflow-hidden">
      <Navbar track={track} lesson={lesson} />

      {loading ? (
        <div className="flex-1 flex items-center justify-center text-[15px] text-[#808699]">
          Loading lesson...
        </div>
      ) : loadError || !lesson ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="rounded-xl border border-[#e78284]/35 bg-[#e78284]/10 p-4 text-[15px] text-[#e78284]">
            {loadError ?? "Lesson not found"}
          </div>
        </div>
      ) : (
        <div ref={containerRef} className="flex-1 flex min-h-0">
          {/* LEFT PANE: Spacious Lesson Reading Area */}
          <aside
            style={{ width: `${leftPct}%` }}
            className="h-full overflow-y-auto bg-[#232428] border-r border-[#343742] px-8 py-8 lg:px-10 lg:py-9 shrink-0"
          >
            <div className="max-w-[66ch]">
              {/* Subtle eyebrow anchoring the lesson title */}
              <div className="flex items-center gap-2.5 mb-3 text-[13.5px]">
                {currentChapter && (
                  <span className="font-mono text-[12.5px] font-medium tracking-tight text-[#8caaee] bg-[#8caaee]/12 border border-[#8caaee]/25 px-2.5 py-0.5 rounded-md">
                    CH{currentChapter.order}
                    {currentLessonOrder != null ? ` · L${currentLessonOrder}` : ""}
                  </span>
                )}
                {lesson.solved && (
                  <span className="px-2.5 py-0.5 rounded-md bg-[#a6d189]/15 border border-[#a6d189]/35 text-[#a6d189] text-[12.5px] font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Solved
                  </span>
                )}
              </div>

              <article className="lesson-prose">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                >
                  {lesson.markdown}
                </ReactMarkdown>
              </article>

              {/* Sample I/O Cases preview for io mode */}
              {lesson.mode === "io" && lesson.sample_cases.length > 0 && (
                <div className="mt-8 space-y-3">
                  <h3 className="text-[13.5px] font-semibold uppercase tracking-wider text-[#9ca2b3]">
                    Sample Cases
                  </h3>
                  {lesson.sample_cases.map((sc) => (
                    <div
                      key={sc.name}
                      className="rounded-xl border border-[#343742] bg-[#1b1c20] p-3.5 grid grid-cols-2 gap-4 text-[13.5px] font-mono"
                    >
                      <div>
                        <div className="text-[13px] text-[#808699] font-sans mb-1.5">Input</div>
                        <pre className="whitespace-pre-wrap text-[#d2d6e0]">{sc.input}</pre>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#808699] font-sans mb-1.5">Output</div>
                        <pre className="whitespace-pre-wrap text-[#a6d189]">
                          {sc.expected_output}
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Progressive Hints */}
              {lesson.hints.length > 0 && (
                <div className="mt-8 pt-6 border-t border-[#343742] space-y-3">
                  {lesson.hints.slice(0, revealedHints).map((hint, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[#e5c890]/30 bg-[#e5c890]/8 px-4 py-3 text-[14.5px] text-[#d2d6e0] leading-relaxed"
                    >
                      <span className="text-[#e5c890] font-semibold mr-1.5">
                        Hint {i + 1}:
                      </span>
                      {hint}
                    </div>
                  ))}

                  {revealedHints < lesson.hints.length && (
                    <button
                      type="button"
                      onClick={() => setRevealedHints((n) => n + 1)}
                      className="px-3.5 py-2 rounded-lg border border-[#434754] bg-[#26282e] hover:bg-[#2e3038] text-[13.5px] text-[#d2d6e0] flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-[#e5c890]" />
                      Show hint ({revealedHints + 1}/{lesson.hints.length})
                    </button>
                  )}
                </div>
              )}

              {/* Next lesson CTA when solved */}
              {lesson.solved && lesson.next_lesson_id && (
                <div className="mt-8 pt-6 border-t border-[#343742]">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/tracks/${trackId}/lessons/${lesson.next_lesson_id}`)
                    }
                    className="px-4 py-2.5 rounded-lg bg-[#a6d189] hover:bg-[#b5db9b] text-[#1b1c20] font-semibold text-[13.5px] flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    Continue to Next Lesson
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Quiet lesson metadata footer */}
              <div className="mt-10 pt-4 border-t border-[#343742]/60 flex flex-wrap items-center gap-2 text-[13px] text-[#808699]">
                <span className="capitalize">{lesson.difficulty}</span>
                <span>·</span>
                <span className="font-mono">{lesson.mode}</span>
                {lesson.tags.length > 0 && (
                  <>
                    <span>·</span>
                    <span>{lesson.tags.map((t) => `#${t}`).join("  ")}</span>
                  </>
                )}
              </div>
            </div>
          </aside>

          {/* Horizontal Resizer */}
          <div
            onMouseDown={startHorizontalDrag}
            className="w-1 cursor-col-resize bg-transparent hover:bg-[#8caaee]/60 transition-colors shrink-0"
          />

          {/* RIGHT PANE: Editor + Action Bar + Output Console */}
          <section className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#202124]">
            {/* Editor Toolbar */}
            <div className="h-10 shrink-0 px-3 border-b border-[#343742] bg-[#26282e] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto min-w-0">
                {files.length > 1 ? (
                  files.map((f) => {
                    const active = f.path === activeFile?.path;
                    return (
                      <button
                        key={f.path}
                        type="button"
                        onClick={() => setActiveFilePath(f.path)}
                        className={`px-2.5 py-1 rounded-md text-[13.5px] font-mono flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer border ${
                          active
                            ? "bg-[#343742] border-[#8caaee]/40 text-[#e4e7f0]"
                            : "border-transparent text-[#9ca2b3] hover:text-[#e4e7f0] hover:bg-[#2e3038]"
                        }`}
                      >
                        {f.readonly && <Lock className="w-3 h-3 text-[#808699]" />}
                        {f.path}
                      </button>
                    );
                  })
                ) : (
                  <span className="text-[13.5px] font-mono text-[#9ca2b3] px-1">
                    {activeFile?.path}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {saveState === "saving" && (
                  <span className="text-[13px] text-[#808699]">Saving...</span>
                )}
                {saveState === "saved" && (
                  <span className="text-[13px] text-[#808699]">Saved</span>
                )}

                {lesson.languages.length > 1 && (
                  <select
                    aria-label="Language"
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="bg-[#232428] border border-[#434754] text-[#d2d6e0] text-[13.5px] rounded-md px-2 py-1 focus:outline-none focus:border-[#8caaee]"
                  >
                    {lesson.languages.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang.toUpperCase()}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset code to starter"
                  className="p-1.5 rounded-md text-[#9ca2b3] hover:text-[#e4e7f0] hover:bg-[#343742] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Monaco Editor (Catppuccin Frappé theme) */}
            <div className="flex-1 min-h-0 relative bg-[#202124]">
              {activeFile?.readonly && (
                <div className="absolute top-2.5 right-4 z-10 px-2.5 py-0.5 rounded-md bg-[#26282e]/95 border border-[#434754] text-[13px] text-[#9ca2b3] flex items-center gap-1 pointer-events-none">
                  <Lock className="w-3 h-3" /> Read-only
                </div>
              )}
              <Editor
                height="100%"
                theme={CATPPUCCIN_MONACO_THEME}
                beforeMount={handleEditorBeforeMount}
                onMount={handleEditorMount}
                path={`${trackId}/${lessonId}/${language}/${activeFile?.path ?? ""}`}
                language={guessMonacoLanguage(activeFile?.path ?? "", language)}
                value={activeFile?.content ?? ""}
                onChange={handleEditorChange}
                options={{
                  readOnly: activeFile?.readonly ?? false,
                  fontSize: 15,
                  lineHeight: 24,
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontLigatures: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 4,
                  padding: { top: 16, bottom: 16 },
                  lineNumbersMinChars: 3,
                  renderLineHighlight: "line",
                  smoothScrolling: true,
                  cursorBlinking: "smooth",
                  quickSuggestions: { other: true, comments: false, strings: false },
                  suggestOnTriggerCharacters: true,
                  wordBasedSuggestions: "currentDocument",
                  acceptSuggestionOnEnter: "on",
                  tabCompletion: "on",
                  snippetSuggestions: "none",
                  parameterHints: { enabled: true },
                  suggest: {
                    showVariables: true,
                    showConstants: true,
                    showWords: true,
                    showMethods: true,
                    showFunctions: true,
                    showFields: true,
                    showStructs: true,
                    showInterfaces: true,
                    showModules: true,
                    showSnippets: false,
                    preview: false,
                  },
                }}
              />
            </div>

            {/* Action Bar */}
            <div className="h-12 shrink-0 px-4 border-t border-[#343742] bg-[#26282e] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void handleRunOrSubmit("submit")}
                  className="px-4 py-1.5 rounded-lg bg-[#8caaee] hover:bg-[#9db7f2] disabled:opacity-50 text-[#1b1c20] font-semibold text-[13.5px] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit
                </button>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void handleRunOrSubmit("run")}
                  className="px-3.5 py-1.5 rounded-lg bg-[#343742] hover:bg-[#434754] disabled:opacity-50 border border-[#434754] text-[#e4e7f0] font-medium text-[13.5px] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Run
                </button>
                <button
                  type="button"
                  onClick={() => void handleOpenSolution()}
                  className="px-3.5 py-1.5 rounded-lg bg-transparent hover:bg-[#343742]/70 border border-[#434754] text-[#b8becf] font-medium text-[13.5px] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Solution
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-3 text-[13px] text-[#808699]">
                <span className="hidden xl:inline">
                  <kbd className="px-1.5 py-0.5 rounded bg-[#2e3038] border border-[#343742] text-[#d2d6e0]">
                    ⌘,
                  </kbd>{" "}
                  <kbd className="px-1.5 py-0.5 rounded bg-[#2e3038] border border-[#343742] text-[#d2d6e0]">
                    ⌘.
                  </kbd>{" "}
                  Nav
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-[#2e3038] border border-[#343742] text-[#d2d6e0]">
                    ⌘↵
                  </kbd>{" "}
                  Run
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-[#2e3038] border border-[#343742] text-[#d2d6e0]">
                    ⌘⇧↵
                  </kbd>{" "}
                  Submit
                </span>
              </div>
            </div>

            {/* Vertical Console Resizer */}
            <div
              onMouseDown={(e) => startVerticalDrag(e.clientY)}
              className="h-1 cursor-row-resize bg-transparent hover:bg-[#8caaee]/60 transition-colors shrink-0"
            />

            {/* Output Console */}
            <div style={{ height: `${consoleHeight}px` }} className="shrink-0 min-h-0">
              <OutputConsole
                mode={lesson.mode}
                result={gradeResult}
                running={running}
                error={gradeError}
                sampleCases={lesson.sample_cases}
                customStdin={customStdin}
                useCustomStdin={useCustomStdin}
                onChangeCustomStdin={setCustomStdin}
                onToggleCustomStdin={setUseCustomStdin}
              />
            </div>
          </section>
        </div>
      )}

      <SolutionModal
        open={solutionOpen}
        files={solutionFiles}
        onClose={() => setSolutionOpen(false)}
        onApply={handleApplySolution}
      />
    </div>
  );
}
