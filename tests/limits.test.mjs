// Run with: npm test (node --test). Node 22 strips TypeScript types itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DIFFICULTIES,
  INTERVIEW_TYPES,
  LIMITS,
  QUESTION_TYPES,
  fits,
  fitsOptional,
  isOneOf,
  normalizeQuestionType,
} from "../lib/limits.ts";

test("allow lists match the values the UI sends", () => {
  for (const v of ["behavioral", "technical", "mixed"]) assert.ok(isOneOf(v, INTERVIEW_TYPES));
  for (const v of ["entry", "mid", "senior"]) assert.ok(isOneOf(v, DIFFICULTIES));
  for (const v of ["behavioral", "technical", "situational"]) assert.ok(isOneOf(v, QUESTION_TYPES));
});

test("isOneOf rejects other values, wrong types and huge strings", () => {
  assert.equal(isOneOf("Senior", DIFFICULTIES), false);
  assert.equal(isOneOf("x".repeat(1_000_000), DIFFICULTIES), false);
  assert.equal(isOneOf(["mid"], DIFFICULTIES), false);
  assert.equal(isOneOf(null, INTERVIEW_TYPES), false);
  assert.equal(isOneOf(3, INTERVIEW_TYPES), false);
});

test("normalizeQuestionType maps model output onto the allow list", () => {
  assert.equal(normalizeQuestionType("Behavioral ", "mixed"), "behavioral");
  assert.equal(normalizeQuestionType("coding", "technical"), "technical");
  assert.equal(normalizeQuestionType(undefined, "behavioral"), "behavioral");
  assert.equal(normalizeQuestionType("other", "mixed"), "situational");
});

test("size caps", () => {
  assert.ok(fits("a".repeat(LIMITS.answer), LIMITS.answer));
  assert.equal(fits("a".repeat(LIMITS.answer + 1), LIMITS.answer), false);
  assert.equal(fits(42, LIMITS.answer), false);
  assert.ok(fitsOptional(undefined, LIMITS.role));
  assert.equal(fitsOptional("a".repeat(LIMITS.role + 1), LIMITS.role), false);
});
