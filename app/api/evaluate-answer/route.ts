import { NextRequest, NextResponse } from "next/server";
import { generateJson } from "@/lib/gemini";
import { buildEvaluationPrompt } from "@/lib/prompts";
import { createServerClient } from "@/lib/supabase/server";
import {
  DIFFICULTIES,
  LIMITS,
  QUESTION_TYPES,
  fits,
  fitsOptional,
  isOneOf,
} from "@/lib/limits";
import type { FeedbackResult } from "@/types";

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

    const {
      role,
      question,
      questionType,
      difficulty,
      answer,
      sessionId,
      questionNumber,
    } = await req.json();

    if (!question || !answer) {
      return NextResponse.json(
        { error: "Missing question or answer" },
        { status: 400 }
      );
    }

    if (
      (questionType != null && !isOneOf(questionType, QUESTION_TYPES)) ||
      (difficulty != null && !isOneOf(difficulty, DIFFICULTIES))
    ) {
      return NextResponse.json(
        { error: "Invalid question type or difficulty" },
        { status: 400 }
      );
    }

    if (
      !fits(question, LIMITS.question) ||
      !fits(answer, LIMITS.answer) ||
      !fitsOptional(role, LIMITS.role)
    ) {
      return NextResponse.json({ error: "Input too long" }, { status: 413 });
    }

    const prompt = buildEvaluationPrompt({
      role,
      question,
      questionType,
      difficulty,
      answer,
    });

    const feedback = await generateJson<FeedbackResult>(prompt, 1000);

    // Persist the response (best-effort — never block feedback on a DB error).
    try {
      if (sessionId) {
        await supabase.from("responses").insert({
          session_id: sessionId,
          user_id: user.id,
          question_number: questionNumber,
          question,
          question_type: questionType,
          user_answer: answer,
          score: feedback.score,
          strengths: feedback.strengths,
          improvements: feedback.improvements,
          model_answer: feedback.model_answer,
          star_breakdown: feedback.star_breakdown ?? null,
        });
      }
    } catch (dbError) {
      console.error("Failed to persist response:", dbError);
    }

    return NextResponse.json(feedback);
  } catch (error) {
    console.error("Evaluation error:", error);
    return NextResponse.json(
      { error: "Failed to evaluate answer" },
      { status: 500 }
    );
  }
}
