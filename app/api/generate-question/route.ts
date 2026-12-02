import { NextRequest, NextResponse } from "next/server";
import { generateJson } from "@/lib/gemini";
import { buildQuestionPrompt } from "@/lib/prompts";
import { createServerClient } from "@/lib/supabase/server";
import {
  DIFFICULTIES,
  INTERVIEW_TYPES,
  LIMITS,
  fits,
  isOneOf,
  normalizeQuestionType,
} from "@/lib/limits";
import type { GeneratedQuestion } from "@/types";

export async function POST(req: NextRequest) {
  try {
    // Only signed-in users may spend model quota. The only caller is the
    // protected /session page.
    const supabase = createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }

    const { role, interviewType, difficulty, jobDescription, previousQuestions } =
      await req.json();

    if (!role || !interviewType || !difficulty) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!isOneOf(interviewType, INTERVIEW_TYPES) || !isOneOf(difficulty, DIFFICULTIES)) {
      return NextResponse.json(
        { error: "Invalid interview type or difficulty" },
        { status: 400 }
      );
    }

    if (!fits(role, LIMITS.role)) {
      return NextResponse.json({ error: "Input too long" }, { status: 413 });
    }

    // Trim long context instead of rejecting it, so older sessions with a
    // long saved job description still work.
    const jd =
      typeof jobDescription === "string" && jobDescription
        ? jobDescription.slice(0, LIMITS.jobDescription)
        : undefined;
    const prev = Array.isArray(previousQuestions)
      ? previousQuestions
          .filter((q: unknown): q is string => typeof q === "string")
          .slice(-LIMITS.previousQuestions)
          .map((q: string) => q.slice(0, LIMITS.question))
      : [];

    const prompt = buildQuestionPrompt({
      role,
      interviewType,
      difficulty,
      jobDescription: jd,
      previousQuestions: prev,
    });

    const parsed = await generateJson<GeneratedQuestion>(prompt, 500);
    parsed.question_type = normalizeQuestionType(parsed.question_type, interviewType);

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Question generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate question" },
      { status: 500 }
    );
  }
}
