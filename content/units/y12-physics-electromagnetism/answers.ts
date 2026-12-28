import type { AnswerSet } from "@/lib/types";

import { withWrongExplanations } from "../../explanation-helpers";
import { explanations } from "./explanations";
import { questions } from "./questions";
import { applicationAnswers } from "./answers-applications";
import { chargedParticleAnswers } from "./answers-charged-particles";
import { inductionAnswers } from "./answers-induction";
import { motorEffectAnswers } from "./answers-motor-effect";

// Answer key for y12-physics-electromagnetism. NO "server-only" import here (the validator
// reads it); only re-exported via content/answers/index.ts, which is server-only. Never import
// from a client component. This unit's ids are three digits, so the explanations helper is told
// the width is 3.
const keyWithoutExplanations: AnswerSet = Object.fromEntries([...motorEffectAnswers, ...chargedParticleAnswers, ...inductionAnswers, ...applicationAnswers]);

export const answers: AnswerSet = withWrongExplanations(keyWithoutExplanations, questions, "y12-physics-electromagnetism", explanations, 3);
