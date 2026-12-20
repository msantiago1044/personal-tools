import React, { useState, useEffect, useRef, useCallback } from 'react';
import { UnadExam, AnswerKey, UserUnadGpProgress } from '../types/unadGp.types';
import { UNAD_EXAMS } from '../data';
import {
  Timer,
  CheckCircle,
  XCircle,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Award,
  Eye,
} from 'lucide-react';

interface UnadExamRunnerProps {
  examResults: UserUnadGpProgress['examResults'];
  onSaveExamResult: (examId: string, score: number, total: number, passed: boolean) => void;
}

export const UnadExamRunner: React.FC<UnadExamRunnerProps> = ({
  examResults,
  onSaveExamResult,
}) => {
  const [selectedExam, setSelectedExam] = useState<UnadExam | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AnswerKey>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const answersRef = useRef<Record<number, AnswerKey>>({});
  const hasFinishedRef = useRef(false);

  const startExam = (exam: UnadExam) => {
    answersRef.current = {};
    hasFinishedRef.current = false;
    setSelectedExam(exam);
    setCurrentIndex(0);
    setAnswers({});
    setTimeLeftSeconds(exam.timeLimitMinutes * 60);
    setIsFinished(false);
    setShowReview(false);
  };

  const finishExam = useCallback(
    (exam: UnadExam) => {
      if (hasFinishedRef.current) return;
      hasFinishedRef.current = true;
      setIsFinished(true);

      const latestAnswers = answersRef.current;
      const correctCount = exam.questions.reduce(
        (acc, q) => (latestAnswers[q.id] === q.correctKey ? acc + 1 : acc),
        0
      );
      const percentage = Math.round((correctCount / exam.questions.length) * 100);
      const passed = percentage >= exam.cutoffPercentage;
      onSaveExamResult(exam.id, correctCount, exam.questions.length, passed);
    },
    [onSaveExamResult]
  );

  useEffect(() => {
    if (!selectedExam || isFinished) return;

    const timer = window.setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finishExam(selectedExam);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [selectedExam, isFinished, finishExam]);

  const handleSelectAnswer = (questionId: number, key: AnswerKey) => {
    if (isFinished) return;
    const next = { ...answersRef.current, [questionId]: key };
    answersRef.current = next;
    setAnswers(next);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!selectedExam) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto pb-12">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm mb-2">
            <Award className="w-5 h-5" />
            <span>Simulacros Cronometrados · I Periodo</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Evaluador de Conocimientos UNAD (3 Cursos)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Practica cada curso por separado o el examen integral antes de presentar tus cuestionarios del campus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {UNAD_EXAMS.map((exam) => {
            const best = examResults[exam.id];

            return (
              <div
                key={exam.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-indigo-500/40 transition shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                      {exam.questionsCount} Preguntas
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
                      <Timer className="w-3.5 h-3.5" /> {exam.timeLimitMinutes} min
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                    {exam.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                    {exam.description}
                  </p>

                  {best && (
                    <div
                      className={`mb-4 px-3 py-2 rounded-xl text-xs font-semibold border ${
                        best.passed
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-50 dark:bg-amber-950/30 border-amber-500/30 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      Último resultado: {best.score}/{best.total} ({best.percentage}%) ·{' '}
                      {best.passed ? 'Aprobado' : 'Por reforzar'}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs text-slate-400">
                    Corte: {exam.cutoffPercentage}%
                  </span>
                  <button
                    onClick={() => startExam(exam)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <span>{best ? 'Reintentar' : 'Iniciar'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const currentQuestion = selectedExam.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const correctCount = selectedExam.questions.reduce(
    (acc, q) => (answers[q.id] === q.correctKey ? acc + 1 : acc),
    0
  );
  const percentage = Math.round((correctCount / selectedExam.questions.length) * 100);
  const passed = percentage >= selectedExam.cutoffPercentage;

  if (isFinished && !showReview) {
    return (
      <div className="max-w-2xl mx-auto pb-12">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-sm space-y-5">
          <div
            className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
              passed
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600'
                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-600'
            }`}
          >
            {passed ? <CheckCircle className="w-9 h-9" /> : <XCircle className="w-9 h-9" />}
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {passed ? '¡Simulacro Aprobado!' : 'Sigue Reforzando'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {selectedExam.title}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 py-4 border-y border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-xs text-slate-400 block">Aciertos</span>
              <strong className="text-xl font-black text-slate-900 dark:text-white">
                {correctCount}/{selectedExam.questions.length}
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Puntaje</span>
              <strong
                className={`text-xl font-black ${
                  passed ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {percentage}%
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Corte</span>
              <strong className="text-xl font-black text-slate-700 dark:text-slate-300">
                {selectedExam.cutoffPercentage}%
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setShowReview(true)}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Revisar Explicaciones</span>
            </button>
            <button
              onClick={() => startExam(selectedExam)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Repetir</span>
            </button>
            <button
              onClick={() => setSelectedExam(null)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Volver a Simulacros
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showReview) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 pb-12">
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
            Revisión: {selectedExam.title} ({correctCount}/{selectedExam.questions.length})
          </h3>
          <button
            onClick={() => setSelectedExam(null)}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
          >
            Salir
          </button>
        </div>

        {selectedExam.questions.map((q) => {
          const picked = answers[q.id];
          const ok = picked === q.correctKey;

          return (
            <div
              key={q.id}
              className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 space-y-2 ${
                ok ? 'border-emerald-500/40' : 'border-rose-500/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400">Pregunta {q.id}</span>
                <span className={ok ? 'text-emerald-600' : 'text-rose-600'}>
                  {ok ? '✓ Correcta' : `✗ Elegiste ${picked || '—'} · Correcta: ${q.correctKey}`}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.question}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                <strong>Respuesta ({q.correctKey}): </strong>
                {q.options.find((o) => o.key === q.correctKey)?.text}
              </p>
              <p className="text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50/60 dark:bg-indigo-950/30 p-2.5 rounded-xl">
                {q.explanation}
              </p>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-12">
      {/* Barra superior del examen */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">{selectedExam.title}</h3>
          <p className="text-xs text-slate-500">
            Respondidas: {answeredCount}/{selectedExam.questions.length}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border ${
              timeLeftSeconds < 120
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border-rose-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            {formatTime(timeLeftSeconds)}
          </span>
          <button
            onClick={() => setSelectedExam(null)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Salir
          </button>
        </div>
      </div>

      {/* Selector rápido de preguntas */}
      <div className="flex flex-wrap gap-1.5">
        {selectedExam.questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = Boolean(answers[q.id]);

          return (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(idx)}
              className={`w-8 h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                isCurrent
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isAnswered
                  ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                  : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Pregunta activa */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Pregunta {currentIndex + 1} de {selectedExam.questions.length}
          </span>
          <span className="uppercase font-semibold">
            {currentQuestion.courseId} · Fase {currentQuestion.phase}
          </span>
        </div>

        <p className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
          {currentQuestion.question}
        </p>

        <div className="space-y-2.5">
          {currentQuestion.options.map((opt) => {
            const isSelected = answers[currentQuestion.id] === opt.key;

            return (
              <button
                key={opt.key}
                onClick={() => handleSelectAnswer(currentQuestion.id, opt.key)}
                className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-950 dark:text-indigo-100'
                    : 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.key}
                </span>
                <span className="text-xs sm:text-sm leading-relaxed">{opt.text}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navegación y envío */}
      <div className="flex items-center justify-between gap-3">
        <button
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Anterior
        </button>

        {currentIndex < selectedExam.questions.length - 1 ? (
          <button
            onClick={() => setCurrentIndex((i) => i + 1)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
          >
            Siguiente <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => finishExam(selectedExam)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
          >
            Finalizar y Calificar <CheckCircle className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
