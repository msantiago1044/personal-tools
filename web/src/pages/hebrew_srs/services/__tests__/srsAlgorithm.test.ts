import { describe, it, expect, beforeEach, vi } from 'vitest';

let store: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => store[key] || null,
  setItem: (key: string, value: string) => {
    store[key] = value.toString();
  },
  removeItem: (key: string) => {
    delete store[key];
  },
  clear: () => {
    store = {};
  },
  key: (i: number) => Object.keys(store)[i] || null,
  get length() {
    return Object.keys(store).length;
  },
};

vi.stubGlobal('localStorage', localStorageMock);

vi.mock('../../../../lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          order: () => Promise.resolve({ data: [], error: null }),
        }),
      }),
      upsert: () => Promise.resolve({ data: null, error: null }),
      insert: () => Promise.resolve({ data: null, error: null }),
    }),
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      updateUser: () => Promise.resolve({ data: { user: null }, error: null }),
    },
  },
}));

import {
  calculateNextReview,
  LEITNER_INTERVALS_DAYS,
  formatISODate,
  generateDailySession,
  evaluatePhaseAdvancement,
  getPhaseProgressStats,
} from '../srsAlgorithm';
import { SEED_HEBREW_CARDS } from '../seedData';
import { HebrewSrsService } from '../hebrewSrsService';
import { DynamicSessionExercise, UserCardProgress } from '../../types/hebrewSrs.types';

function extractInteractiveIds(queue: DynamicSessionExercise[]): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  for (const ex of queue) {
    if (ex.data.kind === 'cloze_niqqud') result.cloze = ex.data.item.id;
    if (ex.data.kind === 'syllable_builder') result.syllable = ex.data.item.id;
    if (ex.data.kind === 'siddur_phrase') result.phrase = ex.data.item.id;
    if (ex.data.kind === 'minimal_pair') result.minimal_pair = ex.data.item.id;
  }
  return result;
}

describe('SRS Leitner Algorithm', () => {
  const fixedBaseDate = new Date(2026, 9, 17); // 2026-10-17

  beforeEach(() => {
    store = {};
  });

  it('promotes level by +1 on rating "good"', () => {
    const result = calculateNextReview(1, 'good', fixedBaseDate);
    expect(result.newLevel).toBe(2);
    expect(result.intervalDays).toBe(LEITNER_INTERVALS_DAYS[2]);
    expect(result.isLapse).toBe(false);
  });

  it('promotes level by +2 on rating "easy" capped at level 5', () => {
    const result = calculateNextReview(2, 'easy', fixedBaseDate);
    expect(result.newLevel).toBe(4);

    const maxResult = calculateNextReview(4, 'easy', fixedBaseDate);
    expect(maxResult.newLevel).toBe(5);
  });

  it('keeps current level on rating "hard"', () => {
    const result = calculateNextReview(3, 'hard', fixedBaseDate);
    expect(result.newLevel).toBe(3);
    expect(result.intervalDays).toBe(LEITNER_INTERVALS_DAYS[3]);
    expect(result.isLapse).toBe(false);
  });

  it('resets level to 1 on rating "again" and flags lapse when level > 1', () => {
    const result = calculateNextReview(4, 'again', fixedBaseDate);
    expect(result.newLevel).toBe(1);
    expect(result.intervalDays).toBe(1);
    expect(result.isLapse).toBe(true);

    const fromLevelOne = calculateNextReview(1, 'again', fixedBaseDate);
    expect(fromLevelOne.newLevel).toBe(1);
    expect(fromLevelOne.isLapse).toBe(false);
  });

  it('formats dates to standard ISO YYYY-MM-DD correctly', () => {
    const testDate = new Date(2026, 0, 5); // 5 Jan 2026
    expect(formatISODate(testDate)).toBe('2026-01-05');
  });

  it('generates 10 exercises prioritizing activePhase with no duplicate cardIds', () => {
    const queue = generateDailySession(SEED_HEBREW_CARDS, [], 1, {
      today: '2026-12-20',
      sessionSeed: 0,
    });
    expect(queue).toHaveLength(10);

    const cardIds = queue.map((q) => q.cardId).filter((id): id is string => Boolean(id));
    expect(new Set(cardIds).size).toBe(cardIds.length);

    const phase1Cards = queue.slice(0, 6).filter((q) => q.phase === 1);
    expect(phase1Cards).toHaveLength(6);
  });

  it('rotates cloze, syllable_builder, and siddur_phrase across consecutive sessions', () => {
    const session1 = generateDailySession(SEED_HEBREW_CARDS, [], 1, {
      today: '2026-12-20',
      recentItemIds: [],
      sessionSeed: 0,
    });
    const ids1 = extractInteractiveIds(session1);
    expect(ids1.cloze).toBeTruthy();
    expect(ids1.syllable).toBeTruthy();
    expect(ids1.phrase).toBeTruthy();

    const recentAfter1 = Object.values(ids1).filter((v): v is string => Boolean(v));
    const session2 = generateDailySession(SEED_HEBREW_CARDS, [], 1, {
      today: '2026-12-21',
      recentItemIds: recentAfter1,
      sessionSeed: 1,
    });
    const ids2 = extractInteractiveIds(session2);

    expect(ids2.cloze).not.toBe(ids1.cloze);
    expect(ids2.syllable).not.toBe(ids1.syllable);
    expect(ids2.phrase).not.toBe(ids1.phrase);
  });

  it('advances from Phase 1 to Phase 2 after >= 80% of Phase 1 cards reach level >= 2 and serves Phase 2 cards next', () => {
    const phase1Cards = SEED_HEBREW_CARDS.filter((c) => c.phase === 1);
    const progress: UserCardProgress[] = phase1Cards.slice(0, 5).map((card) => ({
      id: `prog_${card.id}`,
      user_id: 'u1',
      card_id: card.id,
      srs_level: 2,
      next_review_date: '2026-12-23',
      last_reviewed_at: '2026-12-20T12:00:00.000Z',
      repetitions: 1,
      lapses: 0,
      current_streak: 1,
      updated_at: '2026-12-20T12:00:00.000Z',
    }));

    const stats = getPhaseProgressStats(SEED_HEBREW_CARDS, progress);
    const p1Stat = stats.find((s) => s.phase === 1);
    expect(p1Stat?.progressedCards).toBe(5);

    const advancement = evaluatePhaseAdvancement(SEED_HEBREW_CARDS, progress, 1);
    expect(advancement.advanced).toBe(true);
    expect(advancement.nextPhase).toBe(2);

    const nextDayQueue = generateDailySession(SEED_HEBREW_CARDS, progress, 2, {
      today: '2026-12-21',
      sessionSeed: 1,
    });
    const phase2CardsInQueue = nextDayQueue.filter((q) => q.cardId?.startsWith('card-2-'));
    expect(phase2CardsInQueue.length).toBeGreaterThanOrEqual(4);
  });

  it('rotates by oldest last_reviewed_at when all cards have future next_review_date', () => {
    const allFutureProgress: UserCardProgress[] = SEED_HEBREW_CARDS.map((card, idx) => ({
      id: `prog_${card.id}`,
      user_id: 'u1',
      card_id: card.id,
      srs_level: 2,
      next_review_date: '2026-12-30',
      last_reviewed_at: new Date(Date.UTC(2026, 11, 1 + (idx % 15), 12, 0, 0)).toISOString(),
      repetitions: 1,
      lapses: 0,
      current_streak: 1,
      updated_at: new Date(Date.UTC(2026, 11, 1 + (idx % 15), 12, 0, 0)).toISOString(),
    }));

    // Make card-1-6 the oldest reviewed card in Phase 1
    const targetIdx = allFutureProgress.findIndex((p) => p.card_id === 'card-1-6');
    allFutureProgress[targetIdx].last_reviewed_at = '2026-11-01T00:00:00.000Z';
    allFutureProgress[targetIdx].updated_at = '2026-11-01T00:00:00.000Z';

    const queue = generateDailySession(SEED_HEBREW_CARDS, allFutureProgress, 1, {
      today: '2026-12-20',
      recentItemIds: ['mp-1'],
      sessionSeed: 0,
    });
    const firstCardIds = queue.slice(0, 6).map((q) => q.cardId);
    expect(firstCardIds[0]).toBe('card-1-6');

    const ids = extractInteractiveIds(queue);
    expect(ids.minimal_pair).not.toBe('mp-1');
  });

  it('HebrewSrsService.recordReview persists multiple consecutive reviews without overwriting earlier updates', async () => {
    const userId = 'local_test_user';
    const r1 = await HebrewSrsService.recordReview(
      userId,
      'card-1-1',
      'srs_flashcard',
      1200,
      'good',
      []
    );
    const r2 = await HebrewSrsService.recordReview(
      userId,
      'card-1-2',
      'srs_flashcard',
      950,
      'easy',
      [r1.updatedProgress]
    );

    const saved = await HebrewSrsService.getUserProgress(userId);
    expect(saved).toHaveLength(2);
    expect(saved.find((p) => p.card_id === 'card-1-1')?.srs_level).toBe(2);
    expect(saved.find((p) => p.card_id === 'card-1-2')?.srs_level).toBe(r2.updatedProgress.srs_level);
    expect(saved.find((p) => p.card_id === 'card-1-2')?.srs_level).toBe(3);

    const logs = await HebrewSrsService.getReviewLogs(userId);
    expect(logs).toHaveLength(2);
  });
});
