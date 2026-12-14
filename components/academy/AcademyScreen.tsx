"use client";

import { useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle2, ChevronRight, GraduationCap, Lightbulb, ListChecks, RotateCcw, Sparkles, TriangleAlert, Trophy, XCircle } from "lucide-react";
import { LESSONS, type Lesson } from "@/data/lessons";
import { dispatch } from "@/lib/game/store";
import { useGame, useI18n, withGame } from "@/lib/game/hooks";
import { MAX_SKILL_RANK } from "@/lib/simulation/business";
import type { SkillId } from "@/lib/game/types";
import type { TranslationKey } from "@/lib/localization";
import { Button, Card, Pill, ProgressBar } from "@/components/ui/primitives";
import { XpIcon } from "@/components/ui/icons";
import { TryIt } from "./TryIt";

const SKILLS: SkillId[] = ["pricing", "operations", "negotiation"];

function Skills() {
  const { game } = useGame();
  const { t, num } = useI18n();
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <Sparkles className="size-5 text-violet" /> {t("academy.skills")}
        </h2>
        <Pill className="bg-violet text-white">{t("academy.skillPoints", { n: num(game.skillPoints) })}</Pill>
      </div>
      <p className="mb-3 text-sm font-medium text-navy-soft">{t("academy.skillsHelp")}</p>
      <ul className="flex flex-col gap-2">
        {SKILLS.map((s) => {
          const rank = game.skills[s];
          return (
            <li key={s} className="flex items-center gap-3 rounded-2xl bg-navy/5 p-3">
              <div className="min-w-0 flex-1">
                <div className="font-extrabold">{t(`skill.${s}` as TranslationKey)}</div>
                <div className="text-xs font-semibold text-navy-soft">
                  {t(`skill.${s}Desc` as TranslationKey)} · {t("academy.rank", { r: num(rank), max: num(MAX_SKILL_RANK) })}
                </div>
              </div>
              <Button
                variant="navy"
                className="min-h-10 px-3 text-sm"
                disabled={game.skillPoints < 1 || rank >= MAX_SKILL_RANK}
                onClick={() => dispatch({ type: "SPEND_SKILL", skill: s })}
              >
                {t("academy.improve")}
              </Button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Quiz({ lesson, onNext }: { lesson: Lesson; onNext: (() => void) | null }) {
  const { game } = useGame();
  const { t, l, num } = useI18n();
  const total = lesson.questions.length;
  const progress = game.lessons[lesson.id];
  const [qIdx, setQIdx] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [missed, setMissed] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = lesson.questions[qIdx];

  const check = () => {
    if (choice === null) return;
    const ok = choice === q.correct;
    setChecked(ok);
    if (ok && !missed) setScore((s) => s + 1);
    if (!ok) setMissed(true);
  };

  const advance = () => {
    if (qIdx + 1 < total) {
      setQIdx(qIdx + 1);
      setChoice(null);
      setChecked(null);
      setMissed(false);
      return;
    }
    setFinished(true);
    dispatch({ type: "COMPLETE_LESSON", lessonId: lesson.id, score });
  };

  const restart = () => {
    setQIdx(0);
    setChoice(null);
    setChecked(null);
    setMissed(false);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <Card className="animate-pop-in p-5">
        <span data-testid="lesson-finished" hidden />
        <div className="flex items-center gap-2 text-xl font-extrabold">
          <Trophy className="size-6 text-gold-dark" /> {t("academy.lessonComplete")}
        </div>
        <p className="mt-2 font-semibold">{t("academy.score", { score: num(score), total: num(total) })}</p>
        {progress && (
          <p className="mt-1 text-sm font-bold text-navy-soft">
            {t("academy.best", { score: num(progress.bestScore), total: num(total) })}
          </p>
        )}
        <p className="mt-2 flex items-center gap-1.5 text-sm font-extrabold text-violet">
          <XpIcon className="size-4" />
          {t("academy.claimed")} · {t("academy.reward", { xp: num(lesson.xp), sp: num(lesson.skillPoints) })}
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button variant="soft" className="flex-1" onClick={restart}>
            <RotateCcw className="size-4" /> {t("academy.practiceAgain")}
          </Button>
          {onNext && (
            <Button variant="navy" className="flex-1" onClick={onNext}>
              {t("academy.next")} <ChevronRight className="size-4 rtl:rotate-180" />
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-extrabold">
          <GraduationCap className="size-5 text-violet" /> {t("academy.practice")}
        </h2>
        <Pill className="bg-navy/8">{t("academy.questionN", { n: num(qIdx + 1), total: num(total) })}</Pill>
      </div>
      <ProgressBar value={qIdx / total} className="mb-3" label={t("academy.practice")} />
      <p className="mb-3 text-lg font-bold" data-testid="question-text">{l(q.question)}</p>
      <div role="radiogroup" aria-label={l(q.question)} className="flex flex-col gap-2">
        {q.options.map((opt, i) => {
          const selected = choice === i;
          const showCorrect = checked === true && i === q.correct;
          const showWrong = checked === false && selected;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={checked === true}
              onClick={() => {
                setChoice(i);
                setChecked(null);
              }}
              data-testid={`option-${i}`}
              className={`flex min-h-12 items-center gap-3 rounded-2xl border-2 px-4 py-2 text-start font-bold transition focus-visible:outline-3 focus-visible:outline-navy ${
                showCorrect
                  ? "border-growth-dark bg-growth-light"
                  : showWrong
                    ? "border-coral bg-coral-light"
                    : selected
                      ? "border-navy bg-navy/5"
                      : "border-navy/10 bg-paper hover:border-navy/30"
              }`}
            >
              <span className={`grid size-7 shrink-0 place-items-center rounded-full text-sm ${selected ? "bg-navy text-cream" : "bg-navy/10"}`}>
                {String.fromCharCode(65 + i)}
              </span>
              {l(opt)}
            </button>
          );
        })}
      </div>

      {checked !== true && (
        <Button className="mt-4 w-full" onClick={check} disabled={choice === null || checked === false} data-testid="check-answer">
          {t("academy.check")}
        </Button>
      )}
      {checked === false && (
        <div className="mt-3 flex gap-2 rounded-2xl bg-coral-light p-3 font-semibold" role="alert">
          <XCircle className="size-5 shrink-0 text-coral" /> {t("academy.wrong")}
        </div>
      )}
      {checked === true && (
        <div className="mt-4 animate-pop-in rounded-2xl bg-growth-light p-4" role="status">
          <div className="flex items-center gap-2 text-lg font-extrabold">
            <CheckCircle2 className="size-6 text-growth-dark" /> {t("academy.correct")}
          </div>
          <p className="mt-1 font-semibold">
            <span className="font-extrabold">{t("academy.why")}: </span>
            {l(q.explanation)}
          </p>
          <Button variant="navy" className="mt-3 w-full" onClick={advance} data-testid="next-question">
            {qIdx + 1 < total ? t("academy.nextQuestion") : t("academy.finish")} <ChevronRight className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      )}
    </Card>
  );
}

function LessonView({ lesson, index, onBack, onNext }: { lesson: Lesson; index: number; onBack: () => void; onNext: (() => void) | null }) {
  const { t, l, num } = useI18n();

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-4">
      <button type="button" onClick={onBack} className="flex w-fit items-center gap-1.5 rounded-full px-2 py-1 font-bold text-navy-soft hover:bg-navy/5">
        <ArrowLeft className="size-4 rtl:rotate-180" /> {t("academy.back")}
      </button>
      <header>
        <p className="text-sm font-bold text-growth-dark">{t("academy.lessonN", { n: num(index + 1) })}</p>
        <h1 className="text-3xl font-extrabold leading-tight">{l(lesson.title)}</h1>
        <p className="mt-1 font-semibold text-navy-soft">{l(lesson.summary)}</p>
      </header>

      <Card className="p-5">
        <h2 className="mb-2 flex items-center gap-2 font-extrabold">
          <BookOpen className="size-5 text-growth-dark" /> {t("academy.explanation")}
        </h2>
        <div className="flex flex-col gap-3">
          {lesson.sections.map((para, i) => (
            <p key={i} className="text-lg font-medium leading-relaxed">{l(para)}</p>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-2 flex items-center gap-2 font-extrabold">
          <ListChecks className="size-5 text-growth-dark" /> {t("academy.keyPoints")}
        </h2>
        <ul className="flex flex-col gap-1.5">
          {lesson.keyPoints.map((kp, i) => (
            <li key={i} className="flex gap-2 font-semibold">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-growth-dark" /> {l(kp)}
            </li>
          ))}
        </ul>
        {lesson.formula && (
          <div className="mt-3 rounded-2xl bg-navy p-3 text-cream">
            <div className="text-xs font-bold uppercase tracking-wide text-growth">{t("academy.formula")}</div>
            <div className="font-extrabold">{l(lesson.formula)}</div>
          </div>
        )}
      </Card>

      <Card className="bg-gold-light p-5">
        <h2 className="mb-1 flex items-center gap-2 font-extrabold">
          <Lightbulb className="size-5 text-gold-dark" /> {t("academy.example")}
        </h2>
        <p className="font-medium leading-relaxed">{l(lesson.example)}</p>
      </Card>

      <Card className="bg-coral-light p-5">
        <h2 className="mb-1 flex items-center gap-2 font-extrabold">
          <TriangleAlert className="size-5 text-coral" /> {t("academy.mistake")}
        </h2>
        <p className="font-medium leading-relaxed">{l(lesson.mistake)}</p>
      </Card>

      {lesson.tryIt && (
        <Card className="p-5">
          <h2 className="mb-3 font-extrabold">{t("academy.tryIt")}</h2>
          <TryIt kind={lesson.tryIt} />
        </Card>
      )}

      <Quiz lesson={lesson} onNext={onNext} />
    </article>
  );
}

function AcademyScreenInner() {
  const { game } = useGame();
  const { t, l, num } = useI18n();
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const doneCount = LESSONS.filter((x) => game.lessons[x.id]?.completed).length;

  if (openIdx !== null) {
    const lesson = LESSONS[openIdx];
    return (
      <LessonView
        key={lesson.id}
        lesson={lesson}
        index={openIdx}
        onBack={() => setOpenIdx(null)}
        onNext={openIdx < LESSONS.length - 1 ? () => setOpenIdx(openIdx + 1) : null}
      />
    );
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <header className="rounded-[2rem] bg-navy p-5 text-cream sm:p-6">
        <div className="flex items-center gap-3">
          <GraduationCap className="size-10 text-growth" />
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{t("academy.title")}</h1>
            <p className="text-sm font-medium text-cream/80">{t("academy.subtitle")}</p>
          </div>
        </div>
        <div className="mt-4">
          <div className="mb-1 text-sm font-bold">{t("academy.progress", { done: num(doneCount), total: num(LESSONS.length) })}</div>
          <ProgressBar value={doneCount / LESSONS.length} className="bg-cream/15" label={t("academy.title")} />
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ul className="flex flex-col gap-3">
          {LESSONS.map((lesson, i) => {
            const done = !!game.lessons[lesson.id]?.completed;
            return (
              <li key={lesson.id}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(i)}
                  data-testid={`lesson-${lesson.id}`}
                  className="flex w-full items-center gap-3 rounded-3xl border border-navy/8 bg-paper p-4 text-start shadow-card transition hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-navy"
                >
                  <span className={`grid size-12 shrink-0 place-items-center rounded-2xl text-lg font-extrabold ${done ? "bg-growth text-navy" : "bg-navy/8"}`}>
                    {done ? <CheckCircle2 className="size-6" /> : num(i + 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold leading-tight">{l(lesson.title)}</span>
                    <span className="block text-xs font-semibold text-navy-soft">{l(lesson.summary)}</span>
                    <span className="block text-xs font-bold text-violet">
                      {t("academy.questionsCount", { n: num(lesson.questions.length) })} · {t("academy.reward", { xp: num(lesson.xp), sp: num(lesson.skillPoints) })}
                      {done && ` · ${t("academy.best", { score: num(game.lessons[lesson.id].bestScore), total: num(lesson.questions.length) })}`}
                    </span>
                  </span>
                  <Pill className={done ? "bg-growth-light text-growth-dark" : "bg-gold text-navy"}>
                    {done ? t("academy.completed") : t("academy.start")}
                  </Pill>
                </button>
              </li>
            );
          })}
        </ul>
        <Skills />
      </div>
    </div>
  );
}

export const AcademyScreen = withGame(AcademyScreenInner);
