export type GraderMode = "test" | "io" | "custom";
export type Difficulty = "beginner" | "easy" | "medium" | "hard";
export type Verdict = "AC" | "WA" | "TLE" | "RE" | "CE" | "PASS" | "FAIL";

export interface FileSpec {
  path: string;
  content: string;
  readonly: boolean;
  hidden: boolean;
}

export interface FileInput {
  path: string;
  content: string;
}

export interface IOTestCase {
  name: string;
  input: string;
  expected_output: string;
  hidden: boolean;
}

export interface LessonSummary {
  id: string;
  slug: string;
  title: string;
  chapter_id: string;
  chapter_title: string;
  chapter_order: number;
  order: number;
  track_id: string;
  track_title: string;
  mode: GraderMode;
  difficulty: Difficulty;
  tags: string[];
  languages: string[];
  default_language: string;
  solved: boolean;
}

export interface ChapterSummary {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: LessonSummary[];
}

export interface TrackSummary {
  id: string;
  title: string;
  description: string;
  default_language: string;
  tags: string[];
  total_lessons: number;
  solved_lessons: number;
}

export interface TrackDetail extends TrackSummary {
  chapters: ChapterSummary[];
}

export interface LessonDetail {
  id: string;
  slug: string;
  title: string;
  track_id: string;
  track_title: string;
  chapter_id: string;
  chapter_title: string;
  mode: GraderMode;
  difficulty: Difficulty;
  tags: string[];
  languages: string[];
  default_language: string;
  markdown: string;
  hints: string[];
  files_by_language: Record<string, FileSpec[]>;
  sample_cases: IOTestCase[];
  solved: boolean;
  prev_lesson_id: string | null;
  next_lesson_id: string | null;
}

export interface SolutionResponse {
  language: string;
  files: FileSpec[];
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
  verdict: Verdict;
  duration_ms: number;
  hidden: boolean;
  input: string | null;
  expected: string | null;
  actual: string | null;
  output: string;
}

export interface GradeResponse {
  passed: boolean;
  verdict: Verdict;
  mode: GraderMode;
  action: "run" | "submit";
  summary: string;
  duration_ms: number;
  stdout: string;
  stderr: string;
  compile_error: string | null;
  cases: TestCaseResult[];
  solved: boolean;
}

export interface LanguageInfo {
  id: string;
  label: string;
  monaco_language: string;
}
