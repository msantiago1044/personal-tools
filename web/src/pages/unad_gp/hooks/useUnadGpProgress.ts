import { useState, useEffect, useRef, useCallback } from 'react';
import { AnswerKey, UserUnadGpProgress } from '../types/unadGp.types';
import { supabase } from '../../../lib/supabase';

const EMPTY_PROGRESS: UserUnadGpProgress = {
  completedClasses: [],
  checkpointAnswers: {},
  examResults: {},
};

function mergeProgress(
  local: UserUnadGpProgress,
  remote?: Partial<UserUnadGpProgress> | null
): UserUnadGpProgress {
  if (!remote || typeof remote !== 'object') return local;

  const completedClasses = Array.from(
    new Set([...(local.completedClasses || []), ...(remote.completedClasses || [])])
  ).sort((a, b) => a - b);

  const checkpointAnswers: Record<number, AnswerKey> = {
    ...(remote.checkpointAnswers || {}),
    ...(local.checkpointAnswers || {}),
  };

  const examResults: UserUnadGpProgress['examResults'] = { ...(remote.examResults || {}) };
  for (const [examId, localRes] of Object.entries(local.examResults || {})) {
    const remoteRes = examResults[examId];
    if (
      !remoteRes ||
      (localRes.percentage || 0) > (remoteRes.percentage || 0) ||
      ((localRes.percentage || 0) === (remoteRes.percentage || 0) &&
        (localRes.date || '') > (remoteRes.date || ''))
    ) {
      examResults[examId] = localRes;
    }
  }

  return {
    completedClasses,
    checkpointAnswers,
    examResults,
  };
}

export function useUnadGpProgress(userId: string) {
  const storageKey = `unad_gp_progress_${userId}`;
  const hasHydratedRef = useRef(false);

  const [progress, setProgress] = useState<UserUnadGpProgress>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            completedClasses: Array.isArray(parsed.completedClasses) ? parsed.completedClasses : [],
            checkpointAnswers: parsed.checkpointAnswers || {},
            examResults: parsed.examResults || {},
          };
        }
      }
    } catch {}
    return EMPTY_PROGRESS;
  });

  // 1. Hidratar y fusionar progreso desde Supabase user_metadata sin sobrescribir antes de tiempo
  useEffect(() => {
    let isCancelled = false;
    hasHydratedRef.current = false;

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (isCancelled) return;
        const remote = data?.user?.user_metadata?.unad_gp_progress as
          | Partial<UserUnadGpProgress>
          | undefined;
        if (remote) {
          setProgress((prev) => {
            const merged = mergeProgress(prev, remote);
            try {
              localStorage.setItem(storageKey, JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!isCancelled) {
          hasHydratedRef.current = true;
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [storageKey]);

  // 2. Persistir cambios en localStorage y sincronizar con la nube tras hidratar
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {}

    if (!hasHydratedRef.current) return;

    supabase.auth
      .updateUser({
        data: { unad_gp_progress: progress },
      })
      .catch(() => {});
  }, [progress, storageKey]);

  const toggleClassComplete = useCallback((classId: number) => {
    setProgress((prev) => {
      const exists = prev.completedClasses.includes(classId);
      const completedClasses = exists
        ? prev.completedClasses.filter((id) => id !== classId)
        : [...prev.completedClasses, classId].sort((a, b) => a - b);
      return { ...prev, completedClasses };
    });
  }, []);

  const saveCheckpointAnswer = useCallback((classId: number, answer: AnswerKey) => {
    setProgress((prev) => ({
      ...prev,
      checkpointAnswers: { ...prev.checkpointAnswers, [classId]: answer },
    }));
  }, []);

  const saveExamResult = useCallback(
    (examId: string, score: number, total: number, passed: boolean) => {
      const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
      setProgress((prev) => ({
        ...prev,
        examResults: {
          ...prev.examResults,
          [examId]: {
            score,
            total,
            percentage,
            passed,
            date: new Date().toISOString(),
          },
        },
      }));
    },
    []
  );

  return {
    progress,
    toggleClassComplete,
    saveCheckpointAnswer,
    saveExamResult,
  };
}
