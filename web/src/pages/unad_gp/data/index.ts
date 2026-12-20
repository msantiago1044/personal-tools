export { UNAD_COURSES, UNAD_CHEATSHEET, UNAD_STUDY_DECALOGUE } from './unadCoursesMeta';
export { UNAD_EXAMS } from './unadExamsData';

import { HSC_CLASSES } from './hscClassesData';
import { METODOS_CLASSES } from './metodosClassesData';
import { SCM_CLASSES } from './scmClassesData';
import { UnadClass } from '../types/unadGp.types';

export const UNAD_CLASSES: UnadClass[] = [
  ...HSC_CLASSES,
  ...METODOS_CLASSES,
  ...SCM_CLASSES,
];
