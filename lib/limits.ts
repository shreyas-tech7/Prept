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
