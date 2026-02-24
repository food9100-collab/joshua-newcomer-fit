"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useReducer } from "react";

import { EnvelopeIntro } from "@/components/matching/EnvelopeIntro";
import { OptionalAssetImage } from "@/components/matching/OptionalAssetImage";
import { Quiz } from "@/components/matching/Quiz";
import { ResultCard } from "@/components/matching/ResultCard";
import { TieBreaker } from "@/components/matching/TieBreaker";
import { questions, tieBreakerQuestion } from "@/data/questions";
import type { GroupName } from "@/data/questions";

type Stage = "intro" | "quiz" | "tiebreaker" | "result";

interface MatchState {
  stage: Stage;
  isEnvelopeOpen: boolean;
  selectedIntroGroup: GroupName | null;
  currentIndex: number;
  answers: Array<GroupName | null>;
  tieBreakerChoice: GroupName | null;
  finalResult: GroupName | null;
}

type MatchAction =
  | { type: "OPEN_ENVELOPE" }
  | { type: "SELECT_INTRO_GROUP"; payload: GroupName }
  | { type: "START_QUIZ" }
  | { type: "ANSWER_QUESTION"; payload: GroupName }
  | { type: "PREVIOUS_QUESTION" }
  | { type: "RESOLVE_TIEBREAKER"; payload: GroupName }
  | { type: "RESTART" };

const createEmptyAnswers = () => Array.from({ length: questions.length }, () => null as GroupName | null);

const initialState: MatchState = {
  stage: "intro",
  isEnvelopeOpen: false,
  selectedIntroGroup: null,
  currentIndex: 0,
  answers: createEmptyAnswers(),
  tieBreakerChoice: null,
  finalResult: null
};

function calculateScores(answers: Array<GroupName | null>, tieBreakerChoice: GroupName | null = null) {
  let shineScore = 0;
  let anointScore = 0;

  for (const answer of answers) {
    if (answer === "Shine") {
      shineScore += 1;
    }
    if (answer === "Anointing") {
      anointScore += 1;
    }
  }

  if (tieBreakerChoice === "Shine") {
    shineScore += 1;
  }
  if (tieBreakerChoice === "Anointing") {
    anointScore += 1;
  }

  return {
    shineScore,
    anointScore,
    diff: shineScore - anointScore
  };
}

function pickResultFromDiff(diff: number, fallback: GroupName = "Shine"): GroupName {
  if (diff > 0) {
    return "Shine";
  }
  if (diff < 0) {
    return "Anointing";
  }
  return fallback;
}

function reducer(state: MatchState, action: MatchAction): MatchState {
  switch (action.type) {
    case "OPEN_ENVELOPE": {
      return { ...state, isEnvelopeOpen: true };
    }
    case "SELECT_INTRO_GROUP": {
      return { ...state, selectedIntroGroup: action.payload };
    }
    case "START_QUIZ": {
      if (!state.isEnvelopeOpen || !state.selectedIntroGroup) {
        return state;
      }

      return {
        ...state,
        stage: "quiz",
        currentIndex: 0,
        answers: createEmptyAnswers(),
        tieBreakerChoice: null,
        finalResult: null
      };
    }
    case "ANSWER_QUESTION": {
      if (state.stage !== "quiz") {
        return state;
      }

      const nextAnswers = [...state.answers];
      nextAnswers[state.currentIndex] = action.payload;

      if (state.currentIndex < questions.length - 1) {
        return {
          ...state,
          answers: nextAnswers,
          currentIndex: state.currentIndex + 1
        };
      }

      const { diff } = calculateScores(nextAnswers);
      if (diff >= 3) {
        return {
          ...state,
          stage: "result",
          answers: nextAnswers,
          finalResult: "Shine"
        };
      }
      if (diff <= -3) {
        return {
          ...state,
          stage: "result",
          answers: nextAnswers,
          finalResult: "Anointing"
        };
      }

      return {
        ...state,
        stage: "tiebreaker",
        answers: nextAnswers
      };
    }
    case "PREVIOUS_QUESTION": {
      if (state.stage !== "quiz" || state.currentIndex === 0) {
        return state;
      }

      return {
        ...state,
        currentIndex: state.currentIndex - 1
      };
    }
    case "RESOLVE_TIEBREAKER": {
      if (state.stage !== "tiebreaker") {
        return state;
      }

      const finalScores = calculateScores(state.answers, action.payload);
      return {
        ...state,
        stage: "result",
        tieBreakerChoice: action.payload,
        finalResult: pickResultFromDiff(finalScores.diff, action.payload)
      };
    }
    case "RESTART": {
      return initialState;
    }
    default:
      return state;
  }
}

export default function HomePage() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const showRestart = state.stage !== "intro";
  const scores = useMemo(
    () => calculateScores(state.answers, state.tieBreakerChoice),
    [state.answers, state.tieBreakerChoice]
  );

  return (
    <main className="min-h-dvh px-3 pb-8 pt-4 sm:px-4 md:px-5 md:pt-5">
      <div className="mx-auto w-full max-w-[1140px]">
        <header className="relative mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <span className="justify-self-start" />

          <OptionalAssetImage
            src="/assets/wordmark-joshua.png"
            alt="JOSHUA wordmark"
            containerClassName="justify-self-center h-[28px] w-[150px]"
            imageClassName="object-contain"
            fallbackClassName="rounded-md border border-zinc-400/35 bg-zinc-100/75 text-[13px] font-semibold tracking-[0.12em]"
            fallbackLabel="JOSHUA"
            sizes="150px"
            priority
          />

          {showRestart ? (
            <button
              type="button"
              className="justify-self-end rounded-full border border-zinc-500/55 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-zinc-700 transition hover:border-zinc-800 hover:text-zinc-900"
              onClick={() => dispatch({ type: "RESTART" })}
            >
              다시 시작
            </button>
          ) : (
            <span className="justify-self-end" />
          )}
        </header>

        <AnimatePresence mode="wait">
          {state.stage === "intro" ? (
            <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EnvelopeIntro
                isOpen={state.isEnvelopeOpen}
                selectedGroup={state.selectedIntroGroup}
                onOpen={() => dispatch({ type: "OPEN_ENVELOPE" })}
                onSelectGroup={(group) => dispatch({ type: "SELECT_INTRO_GROUP", payload: group })}
                onStartQuiz={() => dispatch({ type: "START_QUIZ" })}
              />
            </motion.div>
          ) : null}

          {state.stage === "quiz" ? (
            <motion.div key={`quiz-${state.currentIndex}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Quiz
                question={questions[state.currentIndex]}
                currentIndex={state.currentIndex}
                total={questions.length}
                canGoBack={state.currentIndex > 0}
                onAnswer={(group) => dispatch({ type: "ANSWER_QUESTION", payload: group })}
                onPrevious={() => dispatch({ type: "PREVIOUS_QUESTION" })}
              />
            </motion.div>
          ) : null}

          {state.stage === "tiebreaker" ? (
            <motion.div key="tiebreaker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <TieBreaker
                question={tieBreakerQuestion}
                onResolve={(group) => dispatch({ type: "RESOLVE_TIEBREAKER", payload: group })}
              />
            </motion.div>
          ) : null}

          {state.stage === "result" && state.finalResult ? (
            <motion.div key="result" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <ResultCard
                result={state.finalResult}
                shineScore={scores.shineScore}
                anointScore={scores.anointScore}
                usedTieBreaker={Boolean(state.tieBreakerChoice)}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </main>
  );
}
