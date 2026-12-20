import React from 'react';
import {
  UNAD_COURSES,
  UNAD_CLASSES,
  UNAD_CHEATSHEET,
  UNAD_STUDY_DECALOGUE,
  UNAD_EXAMS,
} from '../data';
import {
  UnadCourseId,
  UnadPhaseNumber,
  UserUnadGpProgress,
} from '../types/unadGp.types';
import {
  BookOpen,
  Award,
  Sparkles,
  FileText,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

interface UnadSummaryDashboardProps {
  progress: UserUnadGpProgress;
  onSelectCourse: (courseId: UnadCourseId, phase?: UnadPhaseNumber) => void;
  onGoToExams: () => void;
}

export const UnadSummaryDashboard: React.FC<UnadSummaryDashboardProps> = ({
  progress,
  onSelectCourse,
  onGoToExams,
}) => {
  const totalClasses = UNAD_CLASSES.length;
  const completedCount = progress.completedClasses.length;
  const progressPercentage =
    totalClasses > 0 ? Math.round((completedCount / totalClasses) * 100) : 0;

  const answeredCount = Object.keys(progress.checkpointAnswers).length;
  const correctCheckpoints = Object.entries(progress.checkpointAnswers).reduce(
    (acc, [classIdStr, ansKey]) => {
      const cls = UNAD_CLASSES.find((c) => c.id === Number(classIdStr));
      return cls && cls.checkpoint.correctKey === ansKey ? acc + 1 : acc;
    },
    0
  );
  const checkpointAccuracy =
    answeredCount > 0 ? Math.round((correctCheckpoints / answeredCount) * 100) : 0;

  const passedExamsCount = Object.values(progress.examResults).filter(
    (r) => r.passed
  ).length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Hero de bienvenida y progreso */}
      <div className="bg-gradient-to-br from-sky-700 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-sky-200 border border-white/15">
              UNAD · ECBTI · I Periodo
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2 tracking-tight">
              Especialización en Gestión de Procesos Logísticos
            </h2>
            <p className="text-xs sm:text-sm text-sky-100/85 mt-1 max-w-2xl">
              3 cursos · Fases 1 a 3 · 27 clases microlearning con casos reales de tus entregables · 4 simulacros cronometrados (60 preguntas).
            </p>
          </div>

          <div className="text-right">
            <span className="text-3xl sm:text-4xl font-black">{progressPercentage}%</span>
            <span className="text-xs text-sky-200 block">Avance Global</span>
          </div>
        </div>

        <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden mb-6">
          <div
            className="bg-emerald-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10 text-xs">
          <div>
            <span className="text-sky-200/75 block">Clases Completadas</span>
            <strong className="text-base font-bold">
              {completedCount} / {totalClasses}
            </strong>
          </div>
          <div>
            <span className="text-sky-200/75 block">Checkpoints Resueltos</span>
            <strong className="text-base font-bold">
              {answeredCount} / {totalClasses}
            </strong>
          </div>
          <div>
            <span className="text-sky-200/75 block">Precisión Checkpoints</span>
            <strong className="text-base font-bold">{checkpointAccuracy}%</strong>
          </div>
          <div>
            <span className="text-sky-200/75 block">Simulacros Aprobados</span>
            <strong className="text-base font-bold text-amber-300">
              {passedExamsCount} / {UNAD_EXAMS.length}
            </strong>
          </div>
        </div>
      </div>

      {/* Tarjetas de los 3 Cursos con acceso rápido por Fase 1–3 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-600" />
            <span>Cursos del I Periodo (Fases 1 a 3)</span>
          </h3>
          <button
            onClick={onGoToExams}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Ir a Simulacros</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {UNAD_COURSES.map((course) => {
            const courseClasses = UNAD_CLASSES.filter((c) => c.courseId === course.id);
            const courseDone = courseClasses.filter((c) =>
              progress.completedClasses.includes(c.id)
            ).length;
            const coursePct = Math.round((courseDone / courseClasses.length) * 100);
            const phasePrefix = course.id === 'scm' ? 'Esc.' : 'Fase';

            return (
              <div
                key={course.id}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 transition shadow-xs flex flex-col justify-between ${course.accentClass}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{course.emoji}</span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${course.badgeClass}`}
                      >
                        Cód. {course.code}
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                      {coursePct}%
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                    {course.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                    {course.description}
                  </p>

                  {/* Acceso rápido por fase */}
                  <div className="space-y-1.5 mb-4">
                    {([1, 2, 3] as UnadPhaseNumber[]).map((phase) => {
                      const pClasses = courseClasses.filter((c) => c.phase === phase);
                      const pDone = pClasses.filter((c) =>
                        progress.completedClasses.includes(c.id)
                      ).length;

                      return (
                        <button
                          key={`${course.id}_p${phase}`}
                          onClick={() => onSelectCourse(course.id, phase)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2 text-left transition cursor-pointer"
                        >
                          <div className="min-w-0">
                            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block truncate">
                              {phasePrefix} {phase}: {course.phaseTitles[phase]}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold shrink-0 flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            {pDone === pClasses.length && pClasses.length > 0 && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            )}
                            {pDone}/{pClasses.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={() => onSelectCourse(course.id)}
                  className="w-full pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-sky-700 dark:text-sky-400 hover:opacity-80 cursor-pointer"
                >
                  <span>
                    Clases {course.classRange[0]} a {course.classRange[1]} ({courseDone}/
                    {courseClasses.length})
                  </span>
                  <span className="flex items-center gap-1">
                    Estudiar <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hoja de fórmulas, datos y cifras clave */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm mb-4">
          <FileText className="w-4 h-4" />
          <span>Ficha Rápida de Cifras, Modelos y Resultados Clave (Fases 1–3)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {UNAD_CHEATSHEET.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                {item.courseLabel}
              </span>
              <strong className="text-slate-900 dark:text-white block">{item.title}</strong>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{item.content}</p>
              {item.highlight && (
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 pt-0.5">
                  {item.highlight}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Decálogo de estudio */}
      <div className="bg-amber-500/5 dark:bg-amber-950/10 border border-amber-500/20 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-sm mb-3">
          <Sparkles className="w-4 h-4" />
          <span>Decálogo Clave de Estudio y Evaluación — I Periodo</span>
        </div>

        <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
          {UNAD_STUDY_DECALOGUE.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ol>
      </div>
    </div>
  );
};
