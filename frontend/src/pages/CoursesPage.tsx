import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Layers,
} from "lucide-react";
import { api } from "../api";
import { Navbar } from "../components/Navbar";
import type { TrackDetail, TrackSummary } from "../types";

function difficultyBadgeClass(diff: string): string {
  switch (diff.toLowerCase()) {
    case "beginner":
      return "text-[#81c8be] bg-[#81c8be]/12 border-[#81c8be]/25";
    case "easy":
      return "text-[#a6d189] bg-[#a6d189]/12 border-[#a6d189]/25";
    case "medium":
      return "text-[#e5c890] bg-[#e5c890]/12 border-[#e5c890]/25";
    case "hard":
      return "text-[#e78284] bg-[#e78284]/12 border-[#e78284]/25";
    default:
      return "text-[#b8becf] bg-[#2e3038] border-[#434754]";
  }
}

export function CoursesPage() {
  const navigate = useNavigate();
  const [tracks, setTracks] = useState<TrackSummary[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [trackDetail, setTrackDetail] = useState<TrackDetail | null>(null);
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getTracks()
      .then((list) => {
        if (!active) return;
        setTracks(list);
        if (list.length > 0) setSelectedTrackId(list[0].id);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedTrackId) return;
    let active = true;
    api
      .getTrack(selectedTrackId)
      .then((detail) => {
        if (!active) return;
        setTrackDetail(detail);
        // Open the first chapter with an unsolved lesson (plus chapter 1 if all solved)
        const initial: Record<string, boolean> = {};
        const firstActiveChapter =
          detail.chapters.find((ch) => ch.lessons.some((l) => !l.solved)) ??
          detail.chapters[0];
        for (const ch of detail.chapters) {
          initial[ch.id] = ch.id === firstActiveChapter?.id;
        }
        setOpenChapters(initial);
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [selectedTrackId]);

  const nextUnsolved = trackDetail?.chapters
    .flatMap((c) => c.lessons)
    .find((l) => !l.solved);
  const firstLesson = trackDetail?.chapters[0]?.lessons[0];
  const resumeLesson = nextUnsolved ?? firstLesson;

  const allExpanded =
    trackDetail != null &&
    trackDetail.chapters.length > 0 &&
    trackDetail.chapters.every((ch) => openChapters[ch.id]);

  const toggleAllChapters = () => {
    if (!trackDetail) return;
    const nextState = !allExpanded;
    const updated: Record<string, boolean> = {};
    for (const ch of trackDetail.chapters) updated[ch.id] = nextState;
    setOpenChapters(updated);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#232428]">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-9 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-extrabold tracking-tight text-[#e4e7f0]">Courses</h1>
            <p className="text-[15px] text-[#9ca2b3] mt-1.5">
              Structured tracks loaded directly from{" "}
              <code className="px-1.5 py-0.5 rounded bg-[#343742] text-[#e4e7f0] text-[13.5px]">
                courses/
              </code>
              .
            </p>
          </div>

          {trackDetail && resumeLesson && (
            <button
              type="button"
              onClick={() => navigate(`/tracks/${trackDetail.id}/lessons/${resumeLesson.id}`)}
              className="px-4 py-2 rounded-lg bg-[#8caaee] hover:bg-[#9db7f2] text-[#1b1c20] font-semibold text-[13.5px] flex items-center gap-2 transition-colors self-start sm:self-auto cursor-pointer"
            >
              {trackDetail.solved_lessons > 0 ? "Continue Learning" : "Start Track"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-[#e78284]/35 bg-[#e78284]/10 p-4 text-[15px] text-[#e78284]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-[15px] text-[#808699]">Loading tracks...</div>
        ) : tracks.length === 0 ? (
          <div className="rounded-xl border border-[#343742] bg-[#26282e] p-8 text-center text-[15px] text-[#9ca2b3]">
            No course packs found in <code>courses/</code>. See <code>COURSE_SPEC.md</code> to add
            one.
          </div>
        ) : (
          <>
            {/* Track Selector Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tracks.map((track) => {
                const selected = track.id === selectedTrackId;
                const pct =
                  track.total_lessons > 0
                    ? Math.round((track.solved_lessons / track.total_lessons) * 100)
                    : 0;

                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setSelectedTrackId(track.id)}
                    className={`text-left rounded-xl border p-5 transition-all cursor-pointer shadow-md shadow-black/20 ${
                      selected
                        ? "border-[#8caaee]/65 ring-1 ring-[#8caaee]/20 bg-[#26282e]"
                        : "border-[#3a3e4c] bg-[#26282e]/75 hover:border-[#555a6a]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Layers className="w-4 h-4 text-[#8caaee]" />
                          <h2 className="font-semibold text-[#e4e7f0]">{track.title}</h2>
                        </div>
                        <p className="text-[13.5px] text-[#9ca2b3] mt-2 leading-relaxed">
                          {track.description}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-[#343742] text-[#d2d6e0] font-mono text-[13px] uppercase shrink-0">
                        {track.default_language}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between text-[13.5px]">
                        <span className="text-[#9ca2b3]">
                          {track.solved_lessons} / {track.total_lessons} solved
                        </span>
                        <span className="font-mono text-[#d2d6e0]">{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#343742] overflow-hidden">
                        <div
                          className="h-full bg-[#a6d189] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Chapter & Lesson Syllabus */}
            {trackDetail && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[13.5px] text-[#9ca2b3]">
                    {trackDetail.chapters.length} chapters · {trackDetail.total_lessons} lessons
                  </span>
                  <button
                    type="button"
                    onClick={toggleAllChapters}
                    className="text-[13.5px] text-[#8caaee] hover:text-[#babbf1] transition-colors cursor-pointer"
                  >
                    {allExpanded ? "Collapse all" : "Expand all"}
                  </button>
                </div>

                {trackDetail.chapters.map((chapter) => {
                  const isOpen = openChapters[chapter.id] ?? false;
                  const chSolved = chapter.lessons.filter((l) => l.solved).length;
                  const allDone =
                    chapter.lessons.length > 0 && chSolved === chapter.lessons.length;

                  return (
                    <section
                      key={chapter.id}
                      className="rounded-xl border border-[#3a3e4c] bg-[#26282e] shadow-sm shadow-black/15 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenChapters((prev) => ({ ...prev, [chapter.id]: !isOpen }))
                        }
                        className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#2e3038]/60 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 text-left">
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-[#808699]" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#808699]" />
                          )}
                          <div>
                            <div className="text-[15.5px] font-bold text-[#e4e7f0]">
                              <span className="text-[#8caaee] font-mono mr-2">
                                CH{chapter.order}
                              </span>
                              {chapter.title}
                            </div>
                            {chapter.description && (
                              <div className="text-[13.5px] text-[#9ca2b3] mt-0.5">
                                {chapter.description}
                              </div>
                            )}
                          </div>
                        </div>

                        <span
                          className={`text-[13.5px] font-mono shrink-0 ${
                            allDone ? "text-[#a6d189]" : "text-[#9ca2b3]"
                          }`}
                        >
                          {chSolved}/{chapter.lessons.length}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-[#343742] divide-y divide-[#343742]/60">
                          {chapter.lessons.map((lesson) => (
                            <Link
                              key={lesson.id}
                              to={`/tracks/${trackDetail.id}/lessons/${lesson.id}`}
                              className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-[#2e3038]/65 transition-colors group"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {lesson.solved ? (
                                  <CheckCircle2 className="w-4 h-4 text-[#a6d189] shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-[#555a6a] group-hover:text-[#9ca2b3] shrink-0" />
                                )}
                                <span className="text-[13.5px] font-mono text-[#808699] shrink-0 w-7">
                                  L{lesson.order}
                                </span>
                                <span className="text-[15px] text-[#d2d6e0] group-hover:text-[#e4e7f0] truncate">
                                  {lesson.title}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span
                                  className={`px-2.5 py-0.5 rounded-md border text-[12px] font-medium capitalize ${difficultyBadgeClass(
                                    lesson.difficulty
                                  )}`}
                                >
                                  {lesson.difficulty}
                                </span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
