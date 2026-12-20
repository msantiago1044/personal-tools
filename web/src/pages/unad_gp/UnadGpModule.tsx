import React, { useState, useMemo } from 'react';
import { ModuleProps } from '../../modules/moduleRegistry';
import { ThemeMode, getStoredTheme, applyTheme } from '../../lib/theme';
import { UNAD_COURSES, UNAD_CLASSES } from './data';
import { UnadCourseId, UnadPhaseNumber } from './types/unadGp.types';
import { useUnadGpProgress } from './hooks/useUnadGpProgress';
import { UnadSummaryDashboard } from './components/UnadSummaryDashboard';
import { UnadClassViewer } from './components/UnadClassViewer';
import { UnadExamRunner } from './components/UnadExamRunner';
import {
  ArrowLeft,
  Sun,
  Moon,
  Laptop,
  BookOpen,
  Award,
  BarChart3,
  Search,
  CheckCircle,
} from 'lucide-react';

export const UnadGpModule: React.FC<ModuleProps> = ({ user, onBackToHub }) => {
  const userId = user?.id || 'local_user';
  const [theme, setTheme] = useState<ThemeMode>(getStoredTheme());
  const { progress, toggleClassComplete, saveCheckpointAnswer, saveExamResult } =
    useUnadGpProgress(userId);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'classes' | 'exams'>('dashboard');
  const [selectedClassId, setSelectedClassId] = useState<number>(1);
  const [courseFilter, setCourseFilter] = useState<UnadCourseId | 'all'>('all');
  const [phaseFilter, setPhaseFilter] = useState<UnadPhaseNumber | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleThemeChange = (newTheme: ThemeMode) => {
    setTheme(newTheme);
    applyTheme(newTheme);
  };

  const filteredClasses = useMemo(() => {
    let list = UNAD_CLASSES;
    if (courseFilter !== 'all') {
      list = list.filter((c) => c.courseId === courseFilter);
    }
    if (phaseFilter !== 'all') {
      list = list.filter((c) => c.phase === phaseFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.conceptCapsule.toLowerCase().includes(q) ||
          c.objective.toLowerCase().includes(q) ||
          c.referenceBasis.toLowerCase().includes(q)
      );
    }
    return list;
  }, [courseFilter, phaseFilter, searchQuery]);

  const currentClass = useMemo(() => {
    return UNAD_CLASSES.find((c) => c.id === selectedClassId) || UNAD_CLASSES[0];
  }, [selectedClassId]);

  const navList = filteredClasses.length > 0 ? filteredClasses : UNAD_CLASSES;
  const navIndex = navList.findIndex((c) => c.id === currentClass.id);
  const hasPrev = navIndex > 0;
  const hasNext = navIndex >= 0 && navIndex < navList.length - 1;

  const handleSelectCourseFromDashboard = (courseId: UnadCourseId, phase?: UnadPhaseNumber) => {
    setCourseFilter(courseId);
    setPhaseFilter(phase || 'all');
    const firstMatch = UNAD_CLASSES.find(
      (c) => c.courseId === courseId && (!phase || c.phase === phase)
    );
    if (firstMatch) setSelectedClassId(firstMatch.id);
    setActiveTab('classes');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToHub}
              title="Volver al Hub"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Especialización GP · UNAD
                </h1>
                <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/20">
                  I Periodo
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                HSC · Métodos de Optimización · Supply Chain Management (Fases 1–3)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Panel</span>
            </button>
            <button
              onClick={() => setActiveTab('classes')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'classes'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{UNAD_CLASSES.length} Clases</span>
            </button>
            <button
              onClick={() => setActiveTab('exams')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'exams'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Simulacros</span>
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => handleThemeChange('light')}
              title="Claro"
              className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                theme === 'light' ? 'bg-amber-100 text-amber-700 font-bold' : 'text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleThemeChange('dark')}
              title="Oscuro"
              className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                theme === 'dark' ? 'bg-blue-100 text-blue-700 font-bold' : 'text-slate-400'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleThemeChange('system')}
              title="Sistema"
              className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                theme === 'system' ? 'bg-emerald-100 text-emerald-700 font-bold' : 'text-slate-400'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'dashboard' && (
          <UnadSummaryDashboard
            progress={progress}
            onSelectCourse={handleSelectCourseFromDashboard}
            onGoToExams={() => setActiveTab('exams')}
          />
        )}

        {activeTab === 'classes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3 lg:sticky lg:top-24 max-h-[82vh] flex flex-col">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-2">
                  Índice de Clases ({filteredClasses.length}/{UNAD_CLASSES.length})
                </h3>
                <div className="relative mb-2.5">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar tema, fórmula o autor..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-sky-500 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Filtro de curso */}
                <div className="flex gap-1 overflow-x-auto pb-1.5 text-xs">
                  <button
                    onClick={() => setCourseFilter('all')}
                    className={`px-2 py-1 rounded-lg shrink-0 font-medium cursor-pointer ${
                      courseFilter === 'all'
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Todos
                  </button>
                  {UNAD_COURSES.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCourseFilter(c.id)}
                      className={`px-2 py-1 rounded-lg shrink-0 font-medium cursor-pointer ${
                        courseFilter === c.id
                          ? 'bg-sky-600 text-white font-bold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {c.shortName}
                    </button>
                  ))}
                </div>

                {/* Filtro de fase */}
                <div className="flex gap-1 text-xs">
                  <button
                    onClick={() => setPhaseFilter('all')}
                    className={`px-2 py-0.5 rounded-md font-medium cursor-pointer ${
                      phaseFilter === 'all'
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    Todas
                  </button>
                  {([1, 2, 3] as UnadPhaseNumber[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPhaseFilter(p)}
                      className={`px-2 py-0.5 rounded-md font-medium cursor-pointer ${
                        phaseFilter === p
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      Fase {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-y-auto space-y-1.5 flex-1 pr-1">
                {filteredClasses.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    No se encontraron clases con este filtro.
                  </p>
                ) : (
                  filteredClasses.map((cls) => {
                    const isSelected = cls.id === selectedClassId;
                    const isCompleted = progress.completedClasses.includes(cls.id);
                    const isAnswered = Boolean(progress.checkpointAnswers[cls.id]);

                    return (
                      <button
                        key={cls.id}
                        onClick={() => setSelectedClassId(cls.id)}
                        className={`w-full text-left p-2.5 rounded-xl border transition flex items-start justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-500/60 shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-400">
                              C{cls.id}
                            </span>
                            <span className="text-[10px] text-slate-400 truncate">
                              {cls.courseShortName} · {cls.phaseLabel}
                            </span>
                          </div>
                          <p
                            className={`text-xs font-semibold truncate ${
                              isSelected
                                ? 'text-sky-950 dark:text-sky-200'
                                : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {cls.title}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0 mt-0.5">
                          {isAnswered && (
                            <span
                              className="w-2 h-2 rounded-full bg-purple-500"
                              title="Checkpoint resuelto"
                            />
                          )}
                          {isCompleted && (
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            <div className="lg:col-span-8">
              <UnadClassViewer
                currentClass={currentClass}
                totalClasses={UNAD_CLASSES.length}
                isCompleted={progress.completedClasses.includes(currentClass.id)}
                savedAnswer={progress.checkpointAnswers[currentClass.id]}
                onToggleComplete={toggleClassComplete}
                onSaveAnswer={saveCheckpointAnswer}
                onPrevClass={() => hasPrev && setSelectedClassId(navList[navIndex - 1].id)}
                onNextClass={() => hasNext && setSelectedClassId(navList[navIndex + 1].id)}
                hasPrev={hasPrev}
                hasNext={hasNext}
              />
            </div>
          </div>
        )}

        {activeTab === 'exams' && (
          <UnadExamRunner
            examResults={progress.examResults}
            onSaveExamResult={saveExamResult}
          />
        )}
      </main>
    </div>
  );
};
