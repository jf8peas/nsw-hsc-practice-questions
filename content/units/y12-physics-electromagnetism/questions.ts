import type { Question } from "@/lib/types";
import { conceptOfQuestionId } from "./concept-tags";
import { applicationQuestions } from "./questions-applications";
import { chargedParticleQuestions } from "./questions-charged-particles";
import { inductionQuestions } from "./questions-induction";
import { motorEffectQuestions } from "./questions-motor-effect";

// PUBLIC — no answer keys here. Module 6 Electromagnetism (2017 syllabus, examined in the
// 2027 HSC). Every question is copied word for word from a school trial or half-yearly paper and
// shows its source (constitution Principle V); no HSC questions. See
// docs/y12-physics-electromagnetism-research.md.
export const questions: Question[] = [...motorEffectQuestions, ...chargedParticleQuestions, ...inductionQuestions, ...applicationQuestions].map((q) => ({ ...q, concept: conceptOfQuestionId[q.id] }));
