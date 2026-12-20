/**
 * Motor del Algoritmo de Repetición Espaciada (SRS / Leitner Modificado)
 * Generador de Sesiones Inteligentes de 10 Pasos, Racha (Streak) y Diagnóstico Cognitivo
 */

import {
  SRSLevel,
  RatingScore,
  SRSReviewResult,
  ReviewLog,
  MethodComparisonMetrics,
  LearningMethod,
  UserCardProgress,
  HebrewCard,
  StreakData,
  DynamicSessionExercise,
  DailySessionSummary,
  CurriculumPhaseNumber,
  PhaseProgressStat,
  MatchPairToken,
} from '../types/hebrewSrs.types';

import {
  SEED_MINIMAL_PAIRS,
  SEED_CLOZE_ITEMS,
  SEED_SYLLABLE_BUILDERS,
  SEED_MATCH_PAIRS,
  SEED_SIDDUR_PHRASES,
  CURRICULUM_PHASES,
} from './seedData';

/**
 * Intervalos de reposo en días por cada una de las 5 cajas Leitner:
 * - Nivel 1: 1 día
 * - Nivel 2: 3 días
 * - Nivel 3: 7 días
 * - Nivel 4: 14 días
 * - Nivel 5: 30 días (Dominado en memoria a largo plazo)
 */
export const LEITNER_INTERVALS_DAYS: Record<SRSLevel, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};

export const METHOD_LABELS: Record<LearningMethod, string> = {
  srs_flashcard: 'Tarjeta Mnemotécnica',
  minimal_pair: 'Pares Mínimos (Discriminación)',
  cloze_niqqud: 'Cloze Inverso (Completar)',
  syllable_builder: 'Ensamblador de Sílabas',
  match_pairs: 'Emparejamiento Rápido',
  siddur_phrase: 'Frase del Siddur / Torá',
  srs_puro: 'SRS Clásico',
  kinetic: 'Kinético',
  auditory: 'Auditivo',
  analytic: 'Analítico',
};

export function formatISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISODate(): string {
  return formatISODate(new Date());
}

export function addDaysToDate(days: number, baseDate: Date = new Date()): string {
  const result = new Date(baseDate.getTime());
  result.setDate(result.getDate() + days);
  return formatISODate(result);
}

/**
 * Lógica Leitner con 4 botones de evaluación
 */
export function calculateNextReview(
  currentLevel: SRSLevel,
  rating: RatingScore,
  baseDate: Date = new Date()
): SRSReviewResult {
  let newLevel: SRSLevel = currentLevel;
  let isLapse = false;

  switch (rating) {
    case 'again':
      newLevel = 1;
      isLapse = currentLevel > 1;
      break;
    case 'hard':
      newLevel = currentLevel;
      isLapse = false;
      break;
    case 'good':
      newLevel = Math.min(5, currentLevel + 1) as SRSLevel;
      isLapse = false;
      break;
    case 'easy':
      newLevel = Math.min(5, currentLevel + 2) as SRSLevel;
      isLapse = false;
      break;
  }

  const intervalDays = LEITNER_INTERVALS_DAYS[newLevel];
  const nextReviewDate = addDaysToDate(intervalDays, baseDate);

  return {
    previousLevel: currentLevel,
    newLevel,
    intervalDays,
    nextReviewDate,
    isLapse,
  };
}

/**
 * Calcula la racha diaria (Streak) de días consecutivos estudiando
 */
export function updateStreakOnSessionComplete(currentStreak: StreakData): StreakData {
  const today = getTodayISODate();
  if (currentStreak.last_active_date === today && currentStreak.completed_today) {
    return currentStreak; // Ya registrada hoy
  }

  const yesterday = addDaysToDate(-1, new Date());
  let newStreakCount = 1;

  if (currentStreak.last_active_date === yesterday) {
    newStreakCount = currentStreak.current_streak + 1;
  } else if (currentStreak.last_active_date === today) {
    newStreakCount = Math.max(1, currentStreak.current_streak);
  }

  return {
    current_streak: newStreakCount,
    best_streak: Math.max(newStreakCount, currentStreak.best_streak || 0),
    last_active_date: today,
    completed_today: true,
  };
}

export interface DailySessionOptions {
  recentItemIds?: string[];
  sessionSeed?: number;
  today?: string;
}

/**
 * Calcula estadísticas de avance real por cada una de las 5 fases curriculares.
 */
export function getPhaseProgressStats(
  cards: HebrewCard[],
  progressList: UserCardProgress[]
): PhaseProgressStat[] {
  const progressMap = new Map(progressList.map((p) => [p.card_id, p]));
  const phases: CurriculumPhaseNumber[] = [1, 2, 3, 4, 5];

  return phases.map((phase) => {
    const phaseCards = cards.filter((c) => (c.phase || 1) === phase);
    const totalCards = phaseCards.length;
    let reviewedCards = 0;
    let progressedCards = 0;
    let masteredCards = 0;

    for (const card of phaseCards) {
      const prog = progressMap.get(card.id);
      if (prog) {
        if (prog.repetitions > 0) reviewedCards++;
        if (prog.srs_level >= 2) progressedCards++;
        if (prog.srs_level >= 4) masteredCards++;
      }
    }

    const percentComplete =
      totalCards > 0 ? Math.round((progressedCards / totalCards) * 100) : 0;

    return {
      phase,
      totalCards,
      reviewedCards,
      progressedCards,
      masteredCards,
      percentComplete,
    };
  });
}

/**
 * Evalúa si el usuario dominó lo suficiente la fase actual (>= 80% en nivel >= 2)
 * para avanzar automáticamente a la siguiente fase curricular.
 */
export function evaluatePhaseAdvancement(
  cards: HebrewCard[],
  progressList: UserCardProgress[],
  currentPhase: CurriculumPhaseNumber
): { advanced: boolean; nextPhase: CurriculumPhaseNumber; reason?: string } {
  if (currentPhase >= 5) {
    return { advanced: false, nextPhase: currentPhase };
  }

  const stats = getPhaseProgressStats(cards, progressList);
  const currentStat = stats.find((s) => s.phase === currentPhase);

  if (
    currentStat &&
    currentStat.totalCards > 0 &&
    currentStat.progressedCards / currentStat.totalCards >= 0.8
  ) {
    const nextPhase = (currentPhase + 1) as CurriculumPhaseNumber;
    const nextPhaseMeta = CURRICULUM_PHASES.find((p) => p.number === nextPhase);
    return {
      advanced: true,
      nextPhase,
      reason: `¡Superaste la Fase ${currentPhase} (${currentStat.progressedCards}/${currentStat.totalCards} tarjetas avanzaron de nivel)! Se activó ${
        nextPhaseMeta ? nextPhaseMeta.title : `Fase ${nextPhase}`
      }.`,
    };
  }

  return { advanced: false, nextPhase: currentPhase };
}

function getLastReviewedTimestamp(prog?: UserCardProgress): number {
  if (!prog?.last_reviewed_at) return 0;
  const ts = new Date(prog.last_reviewed_at).getTime();
  return isNaN(ts) ? 0 : ts;
}

function sortLeastRecentFirst<T extends { id: string }>(
  items: T[],
  recentIds: string[]
): T[] {
  return [...items].sort((a, b) => {
    const idxA = recentIds.indexOf(a.id);
    const idxB = recentIds.indexOf(b.id);
    const rankA = idxA === -1 ? -1 : idxA;
    const rankB = idxB === -1 ? -1 : idxB;
    return rankA - rankB;
  });
}

function pickNextRotatingItem<T extends { id: string; phase?: CurriculumPhaseNumber }>(
  pool: T[],
  phase: CurriculumPhaseNumber,
  usedIds: Set<string>,
  recentIds: string[],
  seed: number,
  options?: { strictPhaseOnly?: boolean }
): T | null {
  const available = pool.filter((item) => !usedIds.has(item.id));
  if (available.length === 0) return null;

  const recentSet = new Set(recentIds);
  const safeSeed = Math.abs(seed);

  const tier1 = available.filter(
    (item) => (item.phase ?? 1) === phase && !recentSet.has(item.id)
  );
  if (tier1.length > 0) {
    return tier1[safeSeed % tier1.length];
  }

  if (options?.strictPhaseOnly) {
    const samePhaseFallback = sortLeastRecentFirst(
      available.filter((item) => (item.phase ?? 1) === phase),
      recentIds
    );
    return samePhaseFallback[0] || null;
  }

  const tier2 = available.filter(
    (item) => (item.phase ?? 1) <= phase && !recentSet.has(item.id)
  );
  if (tier2.length > 0) {
    return tier2[safeSeed % tier2.length];
  }

  const tier3 = available.filter((item) => !recentSet.has(item.id));
  if (tier3.length > 0) {
    return tier3[safeSeed % tier3.length];
  }

  const tier4 = sortLeastRecentFirst(
    available.filter((item) => (item.phase ?? 1) === phase),
    recentIds
  );
  if (tier4.length > 0) {
    return tier4[0];
  }

  const tier5 = sortLeastRecentFirst(available, recentIds);
  return tier5[0] || null;
}

function pickMatchPairTokensForPhase(
  pool: MatchPairToken[],
  phase: CurriculumPhaseNumber,
  seed: number
): MatchPairToken[] {
  const safeSeed = Math.abs(seed);
  const targetCount = 6;
  const picked: MatchPairToken[] = [];
  const usedIds = new Set<string>();

  const rotate = (list: MatchPairToken[]) => {
    if (list.length === 0) return list;
    const offset = safeSeed % list.length;
    return [...list.slice(offset), ...list.slice(0, offset)];
  };

  const tiers = [
    rotate(pool.filter((t) => (t.phase ?? 1) === phase)),
    rotate(pool.filter((t) => (t.phase ?? 1) < phase)),
    rotate(pool.filter((t) => (t.phase ?? 1) > phase)),
  ];

  for (const tier of tiers) {
    for (const token of tier) {
      if (picked.length >= targetCount) break;
      if (!usedIds.has(token.id)) {
        usedIds.add(token.id);
        picked.push(token);
      }
    }
    if (picked.length >= targetCount) break;
  }

  return picked;
}

/**
 * Generador Inteligente de la Sesión Diaria (10 Ejercicios Balanceados)
 * Prioriza la fase activa, evita repetir tarjetas/ejercicios en la misma sesión
 * y rota el contenido usando recentItemIds y sessionSeed.
 */
export function generateDailySession(
  cards: HebrewCard[],
  progressList: UserCardProgress[],
  activePhase: CurriculumPhaseNumber = 1,
  options: DailySessionOptions = {}
): DynamicSessionExercise[] {
  const today = options.today || getTodayISODate();
  const recentItemIds = options.recentItemIds || [];
  const sessionSeed = Math.abs(options.sessionSeed ?? 0);
  const progressMap = new Map(progressList.map((p) => [p.card_id, p]));

  const isDue = (card: HebrewCard) => {
    const prog = progressMap.get(card.id);
    return !prog || prog.next_review_date <= today;
  };

  const rotateBySeed = <T,>(list: T[]): T[] => {
    if (list.length <= 1) return list;
    const offset = sessionSeed % list.length;
    return [...list.slice(offset), ...list.slice(0, offset)];
  };

  // Bucket 1: Pendientes en la fase activa (nuevas primero, luego nivel más bajo, luego más antiguas)
  const bucket1 = rotateBySeed(
    cards.filter((c) => (c.phase || 1) === activePhase && isDue(c))
  ).sort((a, b) => {
    const pa = progressMap.get(a.id);
    const pb = progressMap.get(b.id);
    if (!pa && pb) return -1;
    if (pa && !pb) return 1;
    const lvlDiff = (pa?.srs_level || 1) - (pb?.srs_level || 1);
    if (lvlDiff !== 0) return lvlDiff;
    return getLastReviewedTimestamp(pa) - getLastReviewedTimestamp(pb);
  });

  // Bucket 2: Repasos pendientes de fases anteriores
  const bucket2 = cards
    .filter((c) => (c.phase || 1) < activePhase && isDue(c))
    .sort((a, b) => {
      const pa = progressMap.get(a.id);
      const pb = progressMap.get(b.id);
      const dateA = pa?.next_review_date || '';
      const dateB = pb?.next_review_date || '';
      if (dateA !== dateB) return dateA.localeCompare(dateB);
      return getLastReviewedTimestamp(pa) - getLastReviewedTimestamp(pb);
    });

  // Bucket 3: Vista previa de la siguiente fase cuando la actual ya está al día
  const nextPhase = Math.min(5, activePhase + 1) as CurriculumPhaseNumber;
  const bucket3 =
    activePhase < 5
      ? rotateBySeed(cards.filter((c) => (c.phase || 1) === nextPhase && isDue(c)))
      : [];

  // Bucket 4: Tarjetas repasadas hace más tiempo (fase activa primero, luego el resto)
  const bucket4Active = rotateBySeed(
    cards.filter((c) => (c.phase || 1) === activePhase && !isDue(c))
  ).sort(
    (a, b) =>
      getLastReviewedTimestamp(progressMap.get(a.id)) -
      getLastReviewedTimestamp(progressMap.get(b.id))
  );

  const bucket4Rest = rotateBySeed(
    cards.filter((c) => (c.phase || 1) !== activePhase)
  ).sort(
    (a, b) =>
      getLastReviewedTimestamp(progressMap.get(a.id)) -
      getLastReviewedTimestamp(progressMap.get(b.id))
  );

  const usedCardIds = new Set<string>();
  const usedItemIds = new Set<string>();
  const selectedCards: HebrewCard[] = [];

  for (const bucket of [bucket1, bucket2, bucket3, bucket4Active, bucket4Rest]) {
    for (const card of bucket) {
      if (selectedCards.length >= 6) break;
      if (!usedCardIds.has(card.id)) {
        usedCardIds.add(card.id);
        selectedCards.push(card);
      }
    }
    if (selectedCards.length >= 6) break;
  }

  const sessionQueue: DynamicSessionExercise[] = [];
  let exerciseIndex = 0;

  // 1. Hasta 6 ejercicios vinculados a tarjetas únicas con formato adaptativo
  for (let i = 0; i < selectedCards.length; i++) {
    const card = selectedCards[i];
    exerciseIndex++;
    const prog = progressMap.get(card.id);
    const level = prog ? prog.srs_level : 1;
    const cardPhase = (card.phase || activePhase) as CurriculumPhaseNumber;

    if (level === 2) {
      const pair = pickNextRotatingItem(
        SEED_MINIMAL_PAIRS,
        cardPhase,
        usedItemIds,
        recentItemIds,
        sessionSeed + i
      );
      if (pair) {
        usedItemIds.add(pair.id);
        sessionQueue.push({
          id: `sess_ex_${exerciseIndex}_${pair.id}`,
          type: 'minimal_pair',
          cardId: card.id,
          method: 'minimal_pair',
          phase: cardPhase,
          data: { kind: 'minimal_pair', item: pair },
        });
        continue;
      }
    } else if (level >= 3) {
      const preferSyllable = (sessionSeed + i) % 2 === 0;
      if (preferSyllable) {
        const builder = pickNextRotatingItem(
          SEED_SYLLABLE_BUILDERS,
          cardPhase,
          usedItemIds,
          recentItemIds,
          sessionSeed + i
        );
        if (builder) {
          usedItemIds.add(builder.id);
          sessionQueue.push({
            id: `sess_ex_${exerciseIndex}_${builder.id}`,
            type: 'syllable_builder',
            cardId: card.id,
            method: 'syllable_builder',
            phase: cardPhase,
            data: { kind: 'syllable_builder', item: builder },
          });
          continue;
        }
      } else {
        const cloze = pickNextRotatingItem(
          SEED_CLOZE_ITEMS,
          cardPhase,
          usedItemIds,
          recentItemIds,
          sessionSeed + i
        );
        if (cloze) {
          usedItemIds.add(cloze.id);
          sessionQueue.push({
            id: `sess_ex_${exerciseIndex}_${cloze.id}`,
            type: 'cloze_niqqud',
            cardId: card.id,
            method: 'cloze_niqqud',
            phase: cardPhase,
            data: { kind: 'cloze_niqqud', item: cloze },
          });
          continue;
        }
      }
    }

    // Nivel 1 o respaldo cuando no quedan ítems interactivos sin usar
    sessionQueue.push({
      id: `sess_ex_${exerciseIndex}_${card.id}`,
      type: 'flashcard',
      cardId: card.id,
      method: 'srs_flashcard',
      phase: cardPhase,
      data: { kind: 'flashcard', card },
    });
  }

  // 2. Cuatro ranuras interactivas con rotación persistente por fase y sesión
  if (sessionQueue.length < 10) {
    exerciseIndex++;
    const tokens = pickMatchPairTokensForPhase(SEED_MATCH_PAIRS, activePhase, sessionSeed);
    sessionQueue.push({
      id: `sess_ex_${exerciseIndex}_match_p${activePhase}_s${sessionSeed}`,
      type: 'match_pairs',
      method: 'match_pairs',
      phase: activePhase,
      data: { kind: 'match_pairs', items: tokens },
    });
  }

  if (sessionQueue.length < 10) {
    const cloze = pickNextRotatingItem(
      SEED_CLOZE_ITEMS,
      activePhase,
      usedItemIds,
      recentItemIds,
      sessionSeed
    );
    if (cloze) {
      usedItemIds.add(cloze.id);
      exerciseIndex++;
      sessionQueue.push({
        id: `sess_ex_${exerciseIndex}_${cloze.id}`,
        type: 'cloze_niqqud',
        method: 'cloze_niqqud',
        phase: cloze.phase || activePhase,
        data: { kind: 'cloze_niqqud', item: cloze },
      });
    }
  }

  if (sessionQueue.length < 10) {
    const builder = pickNextRotatingItem(
      SEED_SYLLABLE_BUILDERS,
      activePhase,
      usedItemIds,
      recentItemIds,
      sessionSeed
    );
    if (builder) {
      usedItemIds.add(builder.id);
      exerciseIndex++;
      sessionQueue.push({
        id: `sess_ex_${exerciseIndex}_${builder.id}`,
        type: 'syllable_builder',
        method: 'syllable_builder',
        phase: builder.phase || activePhase,
        data: { kind: 'syllable_builder', item: builder },
      });
    }
  }

  if (sessionQueue.length < 10) {
    const phrase = pickNextRotatingItem(
      SEED_SIDDUR_PHRASES,
      activePhase,
      usedItemIds,
      recentItemIds,
      sessionSeed
    );
    if (phrase) {
      usedItemIds.add(phrase.id);
      exerciseIndex++;
      sessionQueue.push({
        id: `sess_ex_${exerciseIndex}_${phrase.id}`,
        type: 'siddur_phrase',
        method: 'siddur_phrase',
        phase: phrase.phase || activePhase,
        data: { kind: 'siddur_phrase', item: phrase },
      });
    }
  }

  // 3. Rellenar si faltan ranuras hasta llegar a 10 usando tarjetas no usadas ordenadas por antigüedad
  if (sessionQueue.length < 10) {
    const remainingCards = rotateBySeed(
      cards.filter((c) => !usedCardIds.has(c.id))
    ).sort(
      (a, b) =>
        getLastReviewedTimestamp(progressMap.get(a.id)) -
        getLastReviewedTimestamp(progressMap.get(b.id))
    );

    for (const card of remainingCards) {
      if (sessionQueue.length >= 10) break;
      usedCardIds.add(card.id);
      exerciseIndex++;
      sessionQueue.push({
        id: `sess_ex_${exerciseIndex}_${card.id}`,
        type: 'flashcard',
        cardId: card.id,
        method: 'srs_flashcard',
        phase: card.phase || activePhase,
        data: { kind: 'flashcard', card },
      });
    }
  }

  return sessionQueue.slice(0, 10);
}

/**
 * Generador de Práctica Libre (Sin alterar fechas del SRS)
 */
export function generateFreePracticeSession(
  mode: 'all' | 'syllables' | 'pairs' | 'phrases' | 'match',
  cards: HebrewCard[]
): DynamicSessionExercise[] {
  const result: DynamicSessionExercise[] = [];

  if (mode === 'syllables') {
    SEED_SYLLABLE_BUILDERS.forEach((item, i) => {
      result.push({
        id: `free_syl_${i}`,
        type: 'syllable_builder',
        method: 'syllable_builder',
        phase: 1,
        data: { kind: 'syllable_builder', item },
      });
    });
  } else if (mode === 'pairs') {
    SEED_MINIMAL_PAIRS.forEach((item, i) => {
      result.push({
        id: `free_pair_${i}`,
        type: 'minimal_pair',
        method: 'minimal_pair',
        phase: 1,
        data: { kind: 'minimal_pair', item },
      });
    });
  } else if (mode === 'phrases') {
    SEED_SIDDUR_PHRASES.forEach((item, i) => {
      result.push({
        id: `free_phrase_${i}`,
        type: 'siddur_phrase',
        method: 'siddur_phrase',
        phase: 5,
        data: { kind: 'siddur_phrase', item },
      });
    });
  } else if (mode === 'match') {
    result.push({
      id: 'free_match_1',
      type: 'match_pairs',
      method: 'match_pairs',
      phase: 1,
      data: { kind: 'match_pairs', items: SEED_MATCH_PAIRS },
    });
  } else {
    // Mezcla equilibrada para entrenamiento general
    cards.slice(0, 4).forEach((card, i) => {
      result.push({
        id: `free_card_${i}`,
        type: 'flashcard',
        cardId: card.id,
        method: 'srs_flashcard',
        phase: card.phase || 1,
        data: { kind: 'flashcard', card },
      });
    });
    SEED_SYLLABLE_BUILDERS.slice(0, 3).forEach((item, i) => {
      result.push({
        id: `free_mix_syl_${i}`,
        type: 'syllable_builder',
        method: 'syllable_builder',
        phase: 1,
        data: { kind: 'syllable_builder', item },
      });
    });
    result.push({
      id: 'free_mix_match',
      type: 'match_pairs',
      method: 'match_pairs',
      phase: 1,
      data: { kind: 'match_pairs', items: SEED_MATCH_PAIRS },
    });
    SEED_SIDDUR_PHRASES.slice(0, 2).forEach((item, i) => {
      result.push({
        id: `free_mix_phrase_${i}`,
        type: 'siddur_phrase',
        method: 'siddur_phrase',
        phase: 5,
        data: { kind: 'siddur_phrase', item },
      });
    });
  }

  return result;
}

/**
 * Calcula el resumen diario y el Diagnóstico Cognitivo al terminar la sesión
 */
export function calculateDailySessionSummary(
  logs: ReviewLog[],
  streak: StreakData,
  totalReviewed: number,
  phaseAdvanceText = 'Avanzaste en tu meta de lectura del Siddur y Jumash.'
): DailySessionSummary {
  const sessionLogs = logs.slice(0, totalReviewed);
  const correctCount = sessionLogs.filter(
    (l) => l.rating_score === 'good' || l.rating_score === 'easy' || l.is_correct === true
  ).length;

  const accuracyPercent =
    totalReviewed > 0 ? Math.round((correctCount / totalReviewed) * 100) : 100;

  const totalTime = sessionLogs.reduce((acc, l) => acc + (l.reaction_time_ms || 1500), 0);
  const avgReactionTimeMs = totalReviewed > 0 ? Math.round(totalTime / totalReviewed) : 1400;

  // Agrupar por método para encontrar el más fuerte de hoy
  const methodMap = new Map<LearningMethod, { correct: number; total: number; time: number }>();
  for (const log of sessionLogs) {
    const cur = methodMap.get(log.method_used) || { correct: 0, total: 0, time: 0 };
    cur.total++;
    cur.time += log.reaction_time_ms || 1500;
    if (log.rating_score === 'good' || log.rating_score === 'easy' || log.is_correct) {
      cur.correct++;
    }
    methodMap.set(log.method_used, cur);
  }

  let bestMethod: LearningMethod = 'syllable_builder';
  let bestScore = -1;

  methodMap.forEach((val, m) => {
    const rate = val.total > 0 ? (val.correct / val.total) * 100 : 0;
    if (rate > bestScore) {
      bestScore = rate;
      bestMethod = m;
    }
  });

  const bestMethodLabel = METHOD_LABELS[bestMethod] || 'Ensamblador de Sílabas';

  let verdictText = `Tu cerebro decodificó con ${accuracyPercent}% de precisión y ${avgReactionTimeMs}ms de velocidad promedio.`;
  if (accuracyPercent >= 90) {
    verdictText +=
      ' ¡Excelente sesión! Tu retención en el vocabulario del Siddur se afianzó sólidamente.';
  } else {
    verdictText +=
      ' Buen entrenamiento. El sistema programó las tarjetas de menor velocidad para repasar pronto.';
  }

  return {
    totalReviewed,
    correctCount,
    accuracyPercent,
    avgReactionTimeMs,
    streak: streak.current_streak,
    bestMethodToday: bestMethodLabel,
    bestMethodDescription: `Alcanzaste tu mayor precisión en ${bestMethodLabel}.`,
    verdictText,
    phaseAdvanceText,
  };
}

/**
 * Métricas históricas completas agrupadas por método
 */
export function calculateMethodMetrics(
  logs: ReviewLog[],
  progress: UserCardProgress[],
  cards: HebrewCard[]
): MethodComparisonMetrics[] {
  const methods: LearningMethod[] = [
    'syllable_builder',
    'minimal_pair',
    'srs_flashcard',
    'cloze_niqqud',
    'match_pairs',
    'siddur_phrase',
  ];

  return methods.map((m) => {
    const methodLogs = logs.filter((l) => l.method_used === m);
    const totalReviews = methodLogs.length;

    const totalTime = methodLogs.reduce((acc, l) => acc + (l.reaction_time_ms || 1500), 0);
    const avgReactionTimeMs = totalReviews > 0 ? Math.round(totalTime / totalReviews) : 0;

    const correctLogs = methodLogs.filter(
      (l) => l.rating_score === 'good' || l.rating_score === 'easy' || l.is_correct === true
    );
    const accuracyRate = totalReviews > 0 ? Math.round((correctLogs.length / totalReviews) * 100) : 0;

    // Retención estimada: % que no cayó en 'again'
    const nonLapses = methodLogs.filter((l) => l.rating_score !== 'again');
    const retention7DaysPercent =
      totalReviews > 0 ? Math.round((nonLapses.length / totalReviews) * 100) : 0;

    return {
      method: m,
      methodLabel: METHOD_LABELS[m],
      totalReviews,
      avgReactionTimeMs,
      retention7DaysPercent,
      masteredCardsCount: progress.filter((p) => p.srs_level === 5).length,
      accuracyRate,
    };
  });
}
