/**
 * Servicio de Persistencia Dual (LocalStorage síncrono + Supabase user_metadata)
 * Evita condiciones de carrera y sincroniza las 5 fases entre dispositivos.
 */

import { supabase } from '../../../lib/supabase';
import {
  StudyBlock,
  HebrewCard,
  UserCardProgress,
  ReviewLog,
  LearningMethod,
  RatingScore,
  SRSLevel,
  StreakData,
  CurriculumPhaseNumber,
  RotationState,
} from '../types/hebrewSrs.types';
import { SEED_STUDY_BLOCKS, SEED_HEBREW_CARDS } from './seedData';
import { calculateNextReview, getTodayISODate } from './srsAlgorithm';

const STORAGE_KEYS = {
  BLOCK_SETTINGS: 'hebrew_srs_block_settings',
  CARD_PROGRESS: 'hebrew_srs_card_progress',
  REVIEW_LOGS: 'hebrew_srs_review_logs',
  STREAK: 'hebrew_srs_streak',
  ACTIVE_PHASE: 'hebrew_srs_active_phase',
  ROTATION_STATE: 'hebrew_srs_rotation_state',
};

const MAX_RECENT_ITEMS = 24;
const MAX_LOCAL_LOGS = 500;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface HebrewCloudState {
  progress?: UserCardProgress[];
  streak?: StreakData;
  activePhase?: CurriculumPhaseNumber;
  rotationState?: RotationState;
  updatedAt?: string;
}

function isValidUuid(id?: string): boolean {
  return Boolean(id && UUID_REGEX.test(id));
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function getProgressTimestamp(p?: UserCardProgress): number {
  const tsStr = p?.updated_at || p?.last_reviewed_at;
  if (!tsStr) return 0;
  const ts = new Date(tsStr).getTime();
  return isNaN(ts) ? 0 : ts;
}

function mergeProgressLists(
  local: UserCardProgress[],
  remote: UserCardProgress[]
): UserCardProgress[] {
  const merged = new Map<string, UserCardProgress>();

  for (const item of [...local, ...remote]) {
    if (!item || !item.card_id) continue;
    const existing = merged.get(item.card_id);
    if (!existing) {
      merged.set(item.card_id, item);
      continue;
    }

    const existingTs = getProgressTimestamp(existing);
    const candidateTs = getProgressTimestamp(item);
    if (
      candidateTs > existingTs ||
      (candidateTs === existingTs && (item.repetitions || 0) > (existing.repetitions || 0))
    ) {
      merged.set(item.card_id, item);
    }
  }

  return Array.from(merged.values());
}

function normalizeRotationState(raw?: Partial<RotationState> | null): RotationState {
  if (!raw || typeof raw !== 'object') {
    return { completedSessionsCount: 0, recentItemIds: [] };
  }
  const count =
    typeof raw.completedSessionsCount === 'number' && !isNaN(raw.completedSessionsCount)
      ? Math.max(0, Math.floor(raw.completedSessionsCount))
      : 0;
  const recent = Array.isArray(raw.recentItemIds)
    ? Array.from(new Set(raw.recentItemIds.filter((id) => typeof id === 'string' && id.length > 0))).slice(
        -MAX_RECENT_ITEMS
      )
    : [];
  return {
    completedSessionsCount: count,
    recentItemIds: recent,
  };
}

function readLocalProgress(userId: string): UserCardProgress[] {
  const data = readLocalJson<UserCardProgress[]>(`${STORAGE_KEYS.CARD_PROGRESS}_${userId}`, []);
  return Array.isArray(data) ? data : [];
}

function writeLocalProgress(userId: string, list: UserCardProgress[]): void {
  writeLocalJson(`${STORAGE_KEYS.CARD_PROGRESS}_${userId}`, list);
}

function readLocalLogs(userId: string): ReviewLog[] {
  const data = readLocalJson<ReviewLog[]>(`${STORAGE_KEYS.REVIEW_LOGS}_${userId}`, []);
  return Array.isArray(data) ? data : [];
}

function writeLocalLogs(userId: string, list: ReviewLog[]): void {
  writeLocalJson(`${STORAGE_KEYS.REVIEW_LOGS}_${userId}`, list.slice(0, MAX_LOCAL_LOGS));
}

function readLocalStreak(userId: string): StreakData {
  const defaultStreak: StreakData = {
    current_streak: 1,
    best_streak: 1,
    last_active_date: getTodayISODate(),
    completed_today: false,
  };
  const parsed = readLocalJson<Partial<StreakData> | null>(`${STORAGE_KEYS.STREAK}_${userId}`, null);
  if (!parsed || typeof parsed !== 'object') return defaultStreak;
  const today = getTodayISODate();
  return {
    current_streak: typeof parsed.current_streak === 'number' ? parsed.current_streak : 1,
    best_streak: typeof parsed.best_streak === 'number' ? parsed.best_streak : 1,
    last_active_date: parsed.last_active_date || today,
    completed_today: parsed.last_active_date === today && Boolean(parsed.completed_today),
  };
}

function readLocalActivePhase(userId: string): CurriculumPhaseNumber {
  try {
    if (typeof localStorage === 'undefined') return 1;
    const raw = localStorage.getItem(`${STORAGE_KEYS.ACTIVE_PHASE}_${userId}`);
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (parsed >= 1 && parsed <= 5) return parsed as CurriculumPhaseNumber;
    }
  } catch {}
  return 1;
}

function readLocalRotationState(userId: string): RotationState {
  return normalizeRotationState(
    readLocalJson<Partial<RotationState> | null>(`${STORAGE_KEYS.ROTATION_STATE}_${userId}`, null)
  );
}

function writeLocalRotationState(userId: string, state: RotationState): void {
  writeLocalJson(`${STORAGE_KEYS.ROTATION_STATE}_${userId}`, normalizeRotationState(state));
}

export class HebrewSrsService {
  /**
   * Lee el estado compacto sincronizado en user_metadata de Supabase (si hay sesión).
   */
  private static async readCloudState(userId: string): Promise<HebrewCloudState | null> {
    if (!isValidUuid(userId)) return null;
    try {
      const { data } = await supabase.auth.getUser();
      const cloudUser = data?.user;
      if (!cloudUser || cloudUser.id !== userId) return null;
      const state = cloudUser.user_metadata?.hebrew_srs_state;
      return state && typeof state === 'object' ? (state as HebrewCloudState) : null;
    } catch {
      return null;
    }
  }

  /**
   * Guarda un snapshot compacto en user_metadata para sincronizar progreso,
   * fase activa, racha y rotación entre dispositivos (celular y PC).
   */
  private static async pushCloudState(userId: string): Promise<void> {
    if (!isValidUuid(userId)) return;
    try {
      const { data } = await supabase.auth.getUser();
      const cloudUser = data?.user;
      if (!cloudUser || cloudUser.id !== userId) return;

      const compactProgress = readLocalProgress(userId).map((p) => ({
        id: p.id,
        user_id: p.user_id,
        card_id: p.card_id,
        srs_level: p.srs_level,
        next_review_date: p.next_review_date,
        last_reviewed_at: p.last_reviewed_at,
        repetitions: p.repetitions,
        lapses: p.lapses,
        current_streak: p.current_streak,
        updated_at: p.updated_at,
      }));

      const snapshot: HebrewCloudState = {
        progress: compactProgress,
        streak: readLocalStreak(userId),
        activePhase: readLocalActivePhase(userId),
        rotationState: readLocalRotationState(userId),
        updatedAt: new Date().toISOString(),
      };

      await supabase.auth.updateUser({
        data: {
          hebrew_srs_state: snapshot,
        },
      });
    } catch {
      // Silencioso si no hay red; el estado ya quedó guardado en localStorage
    }
  }

  /**
   * Obtiene siempre los 5 bloques completos del currículo (evita quedarse en Qamats/Pataj).
   */
  public static async getStudyBlocks(): Promise<StudyBlock[]> {
    return SEED_STUDY_BLOCKS;
  }

  /**
   * Obtiene siempre el banco completo de tarjetas de las 5 fases con mnemotecnias.
   */
  public static async getCards(blockId?: string): Promise<HebrewCard[]> {
    return blockId && blockId !== 'all'
      ? SEED_HEBREW_CARDS.filter((c) => c.block_id === blockId)
      : SEED_HEBREW_CARDS;
  }

  /**
   * Obtiene la Racha Diaria del Usuario (Streak) fusionando local + nube.
   */
  public static async getStreak(userId: string): Promise<StreakData> {
    const local = readLocalStreak(userId);
    const cloud = await this.readCloudState(userId);
    const remoteStreak = cloud?.streak;

    if (remoteStreak && typeof remoteStreak === 'object') {
      const today = getTodayISODate();
      const useRemote =
        (remoteStreak.last_active_date || '') > (local.last_active_date || '') ||
        (remoteStreak.last_active_date === local.last_active_date &&
          Boolean(remoteStreak.completed_today) &&
          !local.completed_today);

      if (useRemote) {
        const merged: StreakData = {
          current_streak: Math.max(remoteStreak.current_streak || 1, local.current_streak || 1),
          best_streak: Math.max(remoteStreak.best_streak || 1, local.best_streak || 1),
          last_active_date: remoteStreak.last_active_date || today,
          completed_today:
            remoteStreak.last_active_date === today && Boolean(remoteStreak.completed_today),
        };
        writeLocalJson(`${STORAGE_KEYS.STREAK}_${userId}`, merged);
        return merged;
      }
    }

    return local;
  }

  /**
   * Guarda la Racha Diaria en localStorage y en metadata de la nube.
   */
  public static async saveStreak(userId: string, streak: StreakData): Promise<void> {
    writeLocalJson(`${STORAGE_KEYS.STREAK}_${userId}`, streak);
    void this.pushCloudState(userId);
  }

  /**
   * Obtiene la fase activa del currículo (1 a 5).
   */
  public static async getActivePhase(userId: string): Promise<CurriculumPhaseNumber> {
    const localPhase = readLocalActivePhase(userId);
    const cloud = await this.readCloudState(userId);
    const remotePhase = cloud?.activePhase;

    if (remotePhase && remotePhase >= 1 && remotePhase <= 5 && remotePhase > localPhase) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(`${STORAGE_KEYS.ACTIVE_PHASE}_${userId}`, String(remotePhase));
        }
      } catch {}
      return remotePhase;
    }

    return localPhase;
  }

  /**
   * Guarda la fase activa del currículo en localStorage y en metadata de la nube.
   */
  public static async saveActivePhase(
    userId: string,
    phase: CurriculumPhaseNumber
  ): Promise<void> {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(`${STORAGE_KEYS.ACTIVE_PHASE}_${userId}`, phase.toString());
      }
    } catch {}
    void this.pushCloudState(userId);
  }

  /**
   * Obtiene el estado de rotación de ejercicios diarios para evitar repeticiones.
   */
  public static async getRotationState(userId: string): Promise<RotationState> {
    const local = readLocalRotationState(userId);
    const cloud = await this.readCloudState(userId);
    const remote = cloud?.rotationState ? normalizeRotationState(cloud.rotationState) : null;

    if (remote && remote.completedSessionsCount > local.completedSessionsCount) {
      writeLocalRotationState(userId, remote);
      return remote;
    }

    return local;
  }

  /**
   * Guarda el estado de rotación en localStorage y en metadata de la nube.
   */
  public static async saveRotationState(userId: string, state: RotationState): Promise<void> {
    writeLocalRotationState(userId, state);
    void this.pushCloudState(userId);
  }

  /**
   * Obtiene el progreso de todas las tarjetas fusionando localStorage + user_metadata + tabla Supabase
   * sin sobrescribir jamás progreso local más reciente.
   */
  public static async getUserProgress(userId: string): Promise<UserCardProgress[]> {
    const local = readLocalProgress(userId);
    let merged = local;

    const cloud = await this.readCloudState(userId);
    if (cloud?.progress && Array.isArray(cloud.progress)) {
      merged = mergeProgressLists(merged, cloud.progress);
    }

    if (isValidUuid(userId)) {
      try {
        const { data, error } = await supabase
          .from('user_hebrew_card_progress')
          .select('*')
          .eq('user_id', userId);

        if (!error && Array.isArray(data) && data.length > 0) {
          merged = mergeProgressLists(merged, data as UserCardProgress[]);
        }
      } catch {}
    }

    if (merged.length > 0) {
      writeLocalProgress(userId, merged);
    }

    return merged;
  }

  /**
   * Obtiene el historial de revisiones (logs) combinando localStorage + tabla Supabase si aplica.
   */
  public static async getReviewLogs(userId: string): Promise<ReviewLog[]> {
    const local = readLocalLogs(userId);

    if (isValidUuid(userId)) {
      try {
        const { data, error } = await supabase
          .from('hebrew_review_logs')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data) && data.length > 0) {
          const seen = new Set<string>();
          const combined: ReviewLog[] = [];
          for (const entry of [...local, ...(data as ReviewLog[])]) {
            const key = entry.id || `${entry.card_id}_${entry.created_at}`;
            if (!seen.has(key)) {
              seen.add(key);
              combined.push(entry);
            }
          }
          combined.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
          return combined.slice(0, MAX_LOCAL_LOGS);
        }
      } catch {}
    }

    return local;
  }

  /**
   * Registra una revisión completada en el motor SRS de forma síncrona en LocalStorage
   * antes de sincronizar con Supabase, evitando pérdida por condiciones de carrera.
   */
  public static async recordReview(
    userId: string,
    cardId: string,
    methodUsed: LearningMethod,
    reactionTimeMs: number,
    ratingScore: RatingScore,
    currentProgressList: UserCardProgress[],
    options?: {
      isCorrect?: boolean;
      voiceVerified?: boolean;
      tactileVerified?: boolean;
    }
  ): Promise<{ updatedProgress: UserCardProgress; log: ReviewLog }> {
    const localBefore = readLocalProgress(userId);
    const baseList = mergeProgressLists(localBefore, currentProgressList);
    const existing = baseList.find((p) => p.card_id === cardId);
    const previousLevel: SRSLevel = existing ? existing.srs_level : 1;

    // Calcular siguiente nivel y fecha
    const srsResult = calculateNextReview(previousLevel, ratingScore);

    const nowISO = new Date().toISOString();
    const updatedProgress: UserCardProgress = {
      id: existing?.id || `prog_${cardId}_${Date.now()}`,
      user_id: userId,
      card_id: cardId,
      srs_level: srsResult.newLevel,
      next_review_date: srsResult.nextReviewDate,
      last_reviewed_at: nowISO,
      repetitions: (existing?.repetitions || 0) + 1,
      lapses: (existing?.lapses || 0) + (srsResult.isLapse ? 1 : 0),
      current_streak: srsResult.isLapse ? 0 : (existing?.current_streak || 0) + 1,
      updated_at: nowISO,
    };

    const log: ReviewLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      user_id: userId,
      card_id: cardId,
      method_used: methodUsed,
      reaction_time_ms: reactionTimeMs,
      rating_score: ratingScore,
      previous_level: previousLevel,
      new_level: srsResult.newLevel,
      is_correct:
        options?.isCorrect !== undefined
          ? options.isCorrect
          : ratingScore === 'good' || ratingScore === 'easy',
      tactile_verified: options?.tactileVerified || false,
      voice_verified: options?.voiceVerified || false,
      created_at: nowISO,
    };

    // 1. Persistencia local inmediata y síncrona (sin volver a leer de Supabase)
    const nextProgressList = baseList.filter((p) => p.card_id !== cardId);
    nextProgressList.push(updatedProgress);
    writeLocalProgress(userId, nextProgressList);

    const localLogs = readLocalLogs(userId);
    localLogs.unshift(log);
    writeLocalLogs(userId, localLogs);

    // 2. Sincronización remota en segundo plano (solo tablas SQL si cardId y userId son UUID)
    if (isValidUuid(userId) && isValidUuid(cardId)) {
      try {
        await supabase.from('user_hebrew_card_progress').upsert(
          {
            user_id: userId,
            card_id: cardId,
            srs_level: updatedProgress.srs_level,
            next_review_date: updatedProgress.next_review_date,
            last_reviewed_at: updatedProgress.last_reviewed_at,
            repetitions: updatedProgress.repetitions,
            lapses: updatedProgress.lapses,
            current_streak: updatedProgress.current_streak,
            updated_at: nowISO,
          },
          { onConflict: 'user_id,card_id' }
        );

        await supabase.from('hebrew_review_logs').insert({
          user_id: userId,
          card_id: cardId,
          method_used: methodUsed,
          reaction_time_ms: reactionTimeMs,
          rating_score: ratingScore,
          previous_level: previousLevel,
          new_level: srsResult.newLevel,
          tactile_verified: log.tactile_verified,
          created_at: nowISO,
        });
      } catch {}
    }

    // 3. Espejar estado compacto en user_metadata para todas las tarjetas del currículo
    void this.pushCloudState(userId);

    return { updatedProgress, log };
  }
}
