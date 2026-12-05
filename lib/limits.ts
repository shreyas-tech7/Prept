/**
 * Input size caps for the AI routes. Long inputs cost model quota and make
 * prompt injection easier, so the routes reject anything past these sizes.
 */
export const LIMITS = {
  role: 200,
  question: 1000,
  answer: 8000,
  jobDescription: 6000,
  previousQuestions: 20,
} as const;

/** True when value is a string no longer than max characters. */
export function fits(value: unknown, max: number): boolean {
  return typeof value === "string" && value.length <= max;
}

/** True when value is missing or a short string. */
export function fitsOptional(value: unknown, max: number): boolean {
  return value === undefined || value === null || fits(value, max);
}

/** Values the UI and the schema allow. Anything else is rejected with 400. */
export const INTERVIEW_TYPES = ["behavioral", "technical", "mixed"] as const;
export const DIFFICULTIES = ["entry", "mid", "senior"] as const;
/** Question types the generate prompt asks the model to return. */
export const QUESTION_TYPES = ["behavioral", "technical", "situational"] as const;

/** True when value is a string equal to one of the allowed values. */
export function isOneOf(value: unknown, allowed: readonly string[]): value is string {
  return typeof value === "string" && allowed.includes(value);
}

/**
 * Map the model's question type onto the allow list, so the evaluate route
 * never rejects a question the generate route handed out.
 */
export function normalizeQuestionType(value: unknown, interviewType: string): string {
  const v = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (isOneOf(v, QUESTION_TYPES)) return v;
  if (interviewType === "behavioral") return "behavioral";
  if (interviewType === "technical") return "technical";
  return "situational";
}
