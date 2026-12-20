import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  StudyBlock,
  HebrewCard,
  UserCardProgress,
  ReviewLog,
  RatingScore,
  SRSLevel,
  DailyReviewStats,
  MethodComparisonMetrics,
  StreakData,
  DynamicSessionExercise,
  DailySessionSummary,
  CurriculumPhaseNumber,
  RotationState,
} from '../types/hebrewSrs.types';
import { HebrewSrsService } from '../services/hebrewSrsService';
import {
  generateDailySession,
  generateFreePracticeSession,
  updateStreakOnSessionComplete,
  calculateDailySessionSummary,
  calculateMethodMetrics,
  evaluatePhaseAdvancement,
  getTodayISODate,
} from '../services/srsAlgorithm';
import { HebrewSrsTab } from '../components/HebrewSrsHeader';

const MAX_RECENT_ROTATION_IDS = 24;

function extractExerciseRotationIds(exercises: DynamicSessionExercise[]): string[] {
  const ids: string[] = [];
  for (const ex of exercises) {
    if (ex.data.kind === 'minimal_pair' || ex.data.kind === 'cloze_niqqud' || ex.data.kind === 'syllable_builder' || ex.data.kind === 'siddur_phrase') {
      ids.push(ex.data.item.id);
    }
  }
  return ids;
}

export function useHebrewSrsData(userId: string) {
  const [loading, setLoading] = useState(true);
  const [blocks, setBlocks] = useState<StudyBlock[]>([]);
  const [cards, setCards] = useState<HebrewCard[]>([]);
  const [progress, setProgress] = useState<UserCardProgress[]>([]);
  const [logs, setLogs] = useState<ReviewLog[]>([]);
  const [streak, setStreak] = useState<StreakData>({
    current_streak: 1,
    best_streak: 1,
    last_active_date: getTodayISODate(),
    completed_today: false,
  });
  const [activePhase, setActivePhaseState] = useState<CurriculumPhaseNumber>(1);
  const [rotationState, setRotationState] = useState<RotationState>({
    completedSessionsCount: 0,
    recentItemIds: [],
  });

  // Refs síncronas para evitar stale closures en ráfagas rápidas y al completar el paso 10
  const progressRef = useRef<UserCardProgress[]>([]);
  const sessionLogsRef = useRef<ReviewLog[]>([]);
  const rotationRef = useRef<RotationState>({
    completedSessionsCount: 0,
    recentItemIds: [],
  });

  // Navegación principal
  const [activeTab, setActiveTab] = useState<HebrewSrsTab>('dashboard');

  // Sesión Activa
  const [activeSessionQueue, setActiveSessionQueue] = useState<DynamicSessionExercise[]>([]);
  const [sessionTitle, setSessionTitle] = useState('Sesión Diaria');
  const [isFreePracticeSession, setIsFreePracticeSession] = useState(false);

  // Modal de resumen diario
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [dailySummary, setDailySummary] = useState<DailySessionSummary | null>(null);

  // Carga inicial de datos
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        fetchedBlocks,
        fetchedCards,
        fetchedProgress,
        fetchedLogs,
        fetchedStreak,
        fetchedPhase,
        fetchedRotation,
      ] = await Promise.all([
        HebrewSrsService.getStudyBlocks(),
        HebrewSrsService.getCards(),
        HebrewSrsService.getUserProgress(userId),
        HebrewSrsService.getReviewLogs(userId),
        HebrewSrsService.getStreak(userId),
        HebrewSrsService.getActivePhase(userId),
        HebrewSrsService.getRotationState(userId),
      ]);

      setBlocks(fetchedBlocks);
      setCards(fetchedCards);
      progressRef.current = fetchedProgress;
      setProgress(fetchedProgress);
      setLogs(fetchedLogs);
      setStreak(fetchedStreak);
      setActivePhaseState(fetchedPhase);
      rotationRef.current = fetchedRotation;
      setRotationState(fetchedRotation);
    } catch (err) {
      console.error('[useHebrewSrsData] Error cargando datos:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Cambiar fase activa
  const handleSetActivePhase = useCallback(
    async (phase: CurriculumPhaseNumber) => {
      setActivePhaseState(phase);
      await HebrewSrsService.saveActivePhase(userId, phase);
    },
    [userId]
  );

  // Iniciar Sesión Diaria (Botón 1)
  const handleStartDailySession = useCallback(() => {
    const queue = generateDailySession(cards, progressRef.current, activePhase, {
      recentItemIds: rotationRef.current.recentItemIds,
      sessionSeed: rotationRef.current.completedSessionsCount,
    });
    setActiveSessionQueue(queue);
    setSessionTitle('Mi Sesión Diaria');
    setIsFreePracticeSession(false);
    sessionLogsRef.current = [];
    setActiveTab('session');
  }, [cards, activePhase]);

  // Iniciar Práctica Libre (Botón 2)
  const handleStartFreePractice = useCallback(
    (mode: 'all' | 'syllables' | 'pairs' | 'phrases' | 'match') => {
      const queue = generateFreePracticeSession(mode, cards);
      setActiveSessionQueue(queue);
      const titleMap = {
        all: 'Práctica Libre • Entrenamiento Mixto',
        syllables: 'Práctica Libre • Sílabas del Siddur',
        pairs: 'Práctica Libre • Pares Mínimos',
        phrases: 'Práctica Libre • Lectura de Oraciones',
        match: 'Práctica Libre • Emparejamiento Rápido',
      };
      setSessionTitle(titleMap[mode]);
      setIsFreePracticeSession(true);
      sessionLogsRef.current = [];
      setActiveTab('session');
    },
    [cards]
  );

  // Registro de un paso completado en la sesión
  const handleStepComplete = useCallback(
    async (
      exercise: DynamicSessionExercise,
      rating: RatingScore,
      reactionTimeMs: number,
      isCorrect?: boolean
    ) => {
      let createdLog: ReviewLog;

      if (exercise.cardId && !isFreePracticeSession) {
        // Tarjeta vinculada al motor SRS (usa progressRef para evitar stale closure)
        const result = await HebrewSrsService.recordReview(
          userId,
          exercise.cardId,
          exercise.method,
          reactionTimeMs,
          rating,
          progressRef.current,
          { isCorrect }
        );
        createdLog = result.log;

        const nextProgress = [
          ...progressRef.current.filter((p) => p.card_id !== exercise.cardId),
          result.updatedProgress,
        ];
        progressRef.current = nextProgress;
        setProgress(nextProgress);
      } else {
        // Ejercicio sin tarjeta fija o de práctica libre
        createdLog = {
          id: `log_free_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          user_id: userId,
          card_id: exercise.cardId || 'generic',
          method_used: exercise.method,
          reaction_time_ms: reactionTimeMs,
          rating_score: rating,
          previous_level: 1,
          new_level: 1,
          is_correct: isCorrect,
          created_at: new Date().toISOString(),
        };
      }

      sessionLogsRef.current = [createdLog, ...sessionLogsRef.current];
      setLogs((prev) => [createdLog, ...prev]);
    },
    [userId, isFreePracticeSession]
  );

  // Fin de sesión (Completó los 10 pasos)
  const handleSessionFinished = useCallback(async () => {
    if (!isFreePracticeSession) {
      // 1. Actualizar rotación para que la próxima sesión muestre ejercicios distintos
      const sessionItemIds = extractExerciseRotationIds(activeSessionQueue);
      const dedupedRecent = rotationRef.current.recentItemIds.filter(
        (id) => !sessionItemIds.includes(id)
      );
      const nextRotation: RotationState = {
        completedSessionsCount: rotationRef.current.completedSessionsCount + 1,
        recentItemIds: [...dedupedRecent, ...sessionItemIds].slice(-MAX_RECENT_ROTATION_IDS),
      };
      rotationRef.current = nextRotation;
      setRotationState(nextRotation);
      await HebrewSrsService.saveRotationState(userId, nextRotation);

      // 2. Actualizar Racha
      const updatedStreak = updateStreakOnSessionComplete(streak);
      setStreak(updatedStreak);
      await HebrewSrsService.saveStreak(userId, updatedStreak);

      // 3. Evaluar avance automático de fase (1 -> 2 -> 3 -> 4 -> 5)
      const advancement = evaluatePhaseAdvancement(cards, progressRef.current, activePhase);
      if (advancement.advanced) {
        setActivePhaseState(advancement.nextPhase);
        await HebrewSrsService.saveActivePhase(userId, advancement.nextPhase);
      }

      // 4. Calcular diagnóstico del día usando la ref síncrona (incluye el paso 10)
      const summary = calculateDailySessionSummary(
        sessionLogsRef.current,
        updatedStreak,
        activeSessionQueue.length,
        advancement.reason
      );
      setDailySummary(summary);
      setShowCompletionModal(true);
    } else {
      // Práctica libre finalizada -> vuelve al dashboard
      setActiveTab('dashboard');
    }
  }, [isFreePracticeSession, streak, activeSessionQueue, userId, cards, activePhase]);

  // Cerrar modal de resumen
  const handleCloseCompletionModal = useCallback(
    (goToFreePractice = false) => {
      setShowCompletionModal(false);
      setDailySummary(null);
      if (goToFreePractice) {
        handleStartFreePractice('all');
      } else {
        setActiveTab('dashboard');
      }
    },
    [handleStartFreePractice]
  );

  // Estadísticas del día
  const dailyStats: DailyReviewStats = useMemo(() => {
    const today = getTodayISODate();
    const progressMap = new Map(progress.map((p) => [p.card_id, p]));

    let pendingCount = 0;
    let masteredCount = 0;
    const levelDistribution: Record<SRSLevel, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    for (const card of cards) {
      const prog = progressMap.get(card.id);
      if (!prog || prog.next_review_date <= today) {
        pendingCount++;
      }
      const lvl = prog ? prog.srs_level : 1;
      levelDistribution[lvl]++;
      if (lvl === 5) masteredCount++;
    }

    return {
      totalPendingToday: pendingCount,
      completedToday: streak.completed_today ? 10 : 0,
      masteredCount,
      totalCards: cards.length,
      levelDistribution,
      streak,
      activePhase,
    };
  }, [cards, progress, streak, activePhase]);

  // Métricas agregadas por método
  const methodMetrics: MethodComparisonMetrics[] = useMemo(() => {
    return calculateMethodMetrics(logs, progress, cards);
  }, [logs, progress, cards]);

  return {
    loading,
    blocks,
    cards,
    progress,
    logs,
    streak,
    activePhase,
    rotationState,
    setActivePhase: handleSetActivePhase,
    activeTab,
    setActiveTab,
    activeSessionQueue,
    sessionTitle,
    dailyStats,
    methodMetrics,
    showCompletionModal,
    dailySummary,
    handleStartDailySession,
    handleStartFreePractice,
    handleStepComplete,
    handleSessionFinished,
    handleCloseCompletionModal,
  };
}
