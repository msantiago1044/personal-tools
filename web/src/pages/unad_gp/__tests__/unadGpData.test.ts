import { describe, it, expect } from 'vitest';
import { UNAD_COURSES, UNAD_CLASSES, UNAD_EXAMS } from '../data';
import { findModuleByHash, getModuleById } from '../../../modules/moduleRegistry';

describe('Especialización GP · UNAD Module Integrity', () => {
  it('defines all 3 I-Periodo courses', () => {
    expect(UNAD_COURSES.map((c) => c.id)).toEqual(['hsc', 'metodos', 'scm']);
  });

  it('contains 27 unique classes: 9 per course and 3 per phase (1–3)', () => {
    expect(UNAD_CLASSES).toHaveLength(27);
    const ids = new Set(UNAD_CLASSES.map((c) => c.id));
    expect(ids.size).toBe(27);

    for (const course of UNAD_COURSES) {
      const courseClasses = UNAD_CLASSES.filter((c) => c.courseId === course.id);
      expect(courseClasses).toHaveLength(9);

      for (const phase of [1, 2, 3] as const) {
        const phaseClasses = courseClasses.filter((c) => c.phase === phase);
        expect(phaseClasses).toHaveLength(3);
      }
    }

    for (const cls of UNAD_CLASSES) {
      expect(cls.conceptCapsule.length).toBeGreaterThan(40);
      expect(cls.keyFacts.length).toBeGreaterThanOrEqual(3);
      expect(cls.appliedCase.title.length).toBeGreaterThan(0);
      expect(cls.examTrap.rule.length).toBeGreaterThan(0);
      const validKeys = cls.checkpoint.options.map((o) => o.key);
      expect(validKeys).toContain(cls.checkpoint.correctKey);
    }
  });

  it('contains 4 timed exams with 15 valid questions each (60 total)', () => {
    expect(UNAD_EXAMS).toHaveLength(4);
    let totalQuestions = 0;

    for (const exam of UNAD_EXAMS) {
      expect(exam.questions).toHaveLength(15);
      expect(exam.questionsCount).toBe(15);
      totalQuestions += exam.questions.length;

      const qIds = new Set(exam.questions.map((q) => q.id));
      expect(qIds.size).toBe(15);

      for (const q of exam.questions) {
        const keys = q.options.map((o) => o.key);
        expect(keys).toContain(q.correctKey);
        expect(q.explanation.length).toBeGreaterThan(10);
      }
    }

    expect(totalQuestions).toBe(60);
  });

  it('registers unad_gp in MODULE_REGISTRY and resolves #/unad-gp', () => {
    const mod = getModuleById('unad_gp');
    expect(mod).not.toBeNull();
    expect(mod?.status).toBe('active');
    expect(findModuleByHash('#/unad-gp')?.id).toBe('unad_gp');
    expect(findModuleByHash('#/especializacion')?.id).toBe('unad_gp');
  });
});
