import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  Terminal,
} from "lucide-react";
import type { LessonDetail, TrackDetail } from "../types";

interface NavbarProps {
  track?: TrackDetail | null;
  lesson?: LessonDetail | null;
}

export function Navbar({ track, lesson }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const [openMenu, setOpenMenu] = useState<"chapter" | "lesson" | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const isCourses = location.pathname === "/" || location.pathname.startsWith("/tracks");
  const isPractice = location.pathname.startsWith("/practice");
  const currentChapter = track?.chapters.find((c) => c.id === lesson?.chapter_id);
  const currentLessonOrder = currentChapter?.lessons.find((l) => l.id === lesson?.id)?.order;

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className="h-13 shrink-0 border-b border-[#343742] bg-[#26282e] px-4 flex items-center justify-between gap-4 select-none">
      {/* Left: Brand & main nav */}
      <div className="flex items-center gap-5 min-w-0">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#e4e7f0] hover:text-[#8caaee] transition-colors shrink-0"
        >
          <div className="w-7 h-7 rounded-lg bg-[#8caaee]/15 border border-[#8caaee]/35 flex items-center justify-center text-[#8caaee]">
            <Terminal className="w-4 h-4" />
          </div>
          <span className="font-semibold tracking-tight text-[15px]">Code in Cave</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-md text-[13.5px] font-medium flex items-center gap-1.5 transition-colors border ${
              isCourses
                ? "bg-[#8caaee]/14 border-[#8caaee]/35 text-[#e4e7f0]"
                : "border-transparent text-[#9ca2b3] hover:text-[#e4e7f0] hover:bg-[#343742]/50"
            }`}
          >
            <BookOpen className={`w-3.5 h-3.5 ${isCourses ? "text-[#8caaee]" : ""}`} />
            Courses
          </Link>
          <Link
            to="/practice"
            className={`px-3 py-1.5 rounded-md text-[13.5px] font-medium flex items-center gap-1.5 transition-colors border ${
              isPractice
                ? "bg-[#8caaee]/14 border-[#8caaee]/35 text-[#e4e7f0]"
                : "border-transparent text-[#9ca2b3] hover:text-[#e4e7f0] hover:bg-[#343742]/50"
            }`}
          >
            <Code2 className={`w-3.5 h-3.5 ${isPractice ? "text-[#8caaee]" : ""}`} />
            Practice
          </Link>
        </nav>
      </div>

      {/* Center: Chapter progress dots when inside a lesson */}
      {track && lesson && currentChapter && (
        <div className="hidden xl:flex items-center gap-1.5">
          {currentChapter.lessons.map((item) => {
            const active = item.id === lesson.id;
            return (
              <button
                key={item.id}
                type="button"
                title={`L${item.order}: ${item.title}`}
                onClick={() => navigate(`/tracks/${track.id}/lessons/${item.id}`)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  active
                    ? "w-5 bg-[#8caaee]"
                    : item.solved
                    ? "w-2 bg-[#a6d189] hover:bg-[#b7db9f]"
                    : "w-2 bg-[#434754] hover:bg-[#6c7182]"
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Right: Custom Chapter/Lesson dropdowns + Prev/Next */}
      {track && lesson ? (
        <div ref={menuRef} className="flex items-center gap-2 min-w-0">
          {/* Chapter dropdown */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "chapter" ? null : "chapter"))}
              className="max-w-[200px] bg-[#232428] hover:bg-[#2e3038] border border-[#343742] text-[#d2d6e0] text-[13.5px] font-medium rounded-lg px-3 py-1.5 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span className="truncate">
                {currentChapter ? `CH${currentChapter.order}: ${currentChapter.title}` : "Chapter"}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#808699] shrink-0" />
            </button>

            {openMenu === "chapter" && (
              <div className="absolute right-0 mt-1.5 w-72 max-h-[65vh] overflow-y-auto rounded-xl border border-[#434754] bg-[#26282e] shadow-xl py-1.5 z-50">
                {track.chapters.map((ch) => {
                  const isCurrent = ch.id === lesson.chapter_id;
                  const chSolved = ch.lessons.filter((l) => l.solved).length;
                  const allDone = ch.lessons.length > 0 && chSolved === ch.lessons.length;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        const first = ch.lessons[0];
                        if (first) navigate(`/tracks/${track.id}/lessons/${first.id}`);
                      }}
                      className={`w-full px-3 py-2 text-left text-[13.5px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isCurrent
                          ? "bg-[#343742]/80 text-[#e4e7f0] font-medium"
                          : "text-[#d2d6e0] hover:bg-[#2e3038]"
                      }`}
                    >
                      <span className="truncate">
                        <span className="text-[#8caaee] font-mono mr-1.5">CH{ch.order}</span>
                        {ch.title}
                      </span>
                      <span
                        className={`text-[13px] font-mono shrink-0 ${
                          allDone ? "text-[#a6d189]" : "text-[#808699]"
                        }`}
                      >
                        {chSolved}/{ch.lessons.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Lesson dropdown */}
          {currentChapter && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "lesson" ? null : "lesson"))}
                className="max-w-[230px] bg-[#232428] hover:bg-[#2e3038] border border-[#343742] text-[#d2d6e0] text-[13.5px] font-medium rounded-lg px-3 py-1.5 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span className="truncate">
                  {currentLessonOrder != null ? `L${currentLessonOrder}: ` : ""}
                  {lesson.title}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#808699] shrink-0" />
              </button>

              {openMenu === "lesson" && (
                <div className="absolute right-0 mt-1.5 w-72 max-h-[65vh] overflow-y-auto rounded-xl border border-[#434754] bg-[#26282e] shadow-xl py-1.5 z-50">
                  {currentChapter.lessons.map((l) => {
                    const isCurrent = l.id === lesson.id;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          navigate(`/tracks/${track.id}/lessons/${l.id}`);
                        }}
                        className={`w-full px-3 py-2 text-left text-[13.5px] flex items-center gap-2.5 transition-colors cursor-pointer ${
                          isCurrent
                            ? "bg-[#343742]/80 text-[#e4e7f0] font-medium"
                            : "text-[#d2d6e0] hover:bg-[#2e3038]"
                        }`}
                      >
                        {l.solved ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#a6d189] shrink-0" />
                        ) : isCurrent ? (
                          <span className="w-3.5 h-3.5 rounded-full border-2 border-[#8caaee] bg-[#8caaee]/25 shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-[#555a6a] shrink-0" />
                        )}
                        <span className="truncate">
                          <span className="text-[#9ca2b3] font-mono mr-1.5">{l.order}:</span>
                          {l.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-1 ml-0.5">
            <button
              type="button"
              disabled={!lesson.prev_lesson_id}
              onClick={() =>
                lesson.prev_lesson_id &&
                navigate(`/tracks/${track.id}/lessons/${lesson.prev_lesson_id}`)
              }
              title="Previous lesson (⌘,)"
              className="p-1.5 rounded-lg border border-[#343742] bg-[#232428] text-[#d2d6e0] hover:bg-[#343742] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!lesson.next_lesson_id}
              onClick={() =>
                lesson.next_lesson_id &&
                navigate(`/tracks/${track.id}/lessons/${lesson.next_lesson_id}`)
              }
              title="Next lesson (⌘.)"
              className="p-1.5 rounded-lg border border-[#343742] bg-[#232428] text-[#d2d6e0] hover:bg-[#343742] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="text-[13.5px] text-[#808699] hidden sm:block">Local-first Grader</div>
      )}
    </header>
  );
}
