import { supabase } from './supabase';
import {
  ParashaDailySchedule,
  WeeklyParasha,
  ParashaAliyah,
  ParashaVerse,
  ParashaProgress,
  WeekdayReading,
  WeekdayAliyahType,
} from '../../../packages/shared/src/types';
import { PARASHAT_NOACH_DATA } from '../../../packages/shared/src/data/parashatNoachData';
import { PARASHAT_LECH_LECHA_DATA } from '../../../packages/shared/src/data/parashatLechLechaData';
import { PARASHAT_VAYERA_DATA } from '../../../packages/shared/src/data/parashatVayeraData';
import { getParashaEntryForDate } from './parashotCalendar';
import {
  getWeekdayReadingForParasha,
  annotateParashaWithWeekdayReading as baseAnnotateParashaWithWeekdayReading,
} from '../../../packages/shared/src/data/weekdayTorahReadings';
import {
  transliterateHebrewToSpanish,
  stripCantillation,
  SacredNameOption,
} from './hebrewPhonetics';

export { getWeekdayReadingForParasha, transliterateHebrewToSpanish, stripCantillation };
export type { WeekdayReading, WeekdayAliyahType, SacredNameOption };

// Claves de almacenamiento local
const PARASHA_CACHE_PREFIX = 'parasha_data_cache_v7_';
const PARASHA_PROGRESS_PREFIX = 'parasha_progress_';
const DAILY_READ_KEY = 'parasha_daily_read_record';

/**
 * Nombres y metadatos de las 7 Aliyot tradicionales
 */
export const ALIYOT_META = [
  { aliyahNumber: 1, nameHebrew: 'רִאשׁוֹן', nameSpanish: '1ª Aliyá (Rishón)', code: 'rishon' },
  { aliyahNumber: 2, nameHebrew: 'שֵׁנִי', nameSpanish: '2ª Aliyá (Shení)', code: 'sheni' },
  { aliyahNumber: 3, nameHebrew: 'שְׁלִישִׁי', nameSpanish: '3ª Aliyá (Shlishí)', code: 'shlishi' },
  { aliyahNumber: 4, nameHebrew: 'רְבִיעִי', nameSpanish: '4ª Aliyá (Revií)', code: 'revii' },
  { aliyahNumber: 5, nameHebrew: 'חֲמִישִׁי', nameSpanish: '5ª Aliyá (Jamishí)', code: 'jamishi' },
  { aliyahNumber: 6, nameHebrew: 'שִׁשִּׁי', nameSpanish: '6ª Aliyá (Shishí)', code: 'shishi' },
  { aliyahNumber: 7, nameHebrew: 'שְׁבִיעִי', nameSpanish: '7ª Aliyá (Shevií)', code: 'shevii' },
  { aliyahNumber: 8, nameHebrew: 'מַפְטִיר', nameSpanish: 'Maftir', code: 'maftir' },
];

/**
 * Sanitiza y purifica el texto en español para respetar con reverencia los Nombres Sagrados
 * y términos tradicionales judíos (Torá, Shabat, Mitzvot, Kohanim, etc.).
 */
export function cleanSacredNames(rawText: string): string {
  if (!rawText) return '';

  let text = rawText;

  // 1. Eliminar etiquetas HTML sucias (pies de página, marcas masoréticas de salto {פ} {ס})
  text = text.replace(/<sup[^>]*>.*?<\/sup>/gi, '');
  text = text.replace(/<i\s+class="footnote"[^>]*>.*?<\/i>/gi, '');
  text = text.replace(/<span\s+class="mam-spi-[^"]*"[^>]*>.*?<\/span>/gi, '');
  text = text.replace(/<small>/gi, '').replace(/<\/small>/gi, '');
  text = text.replace(/\{[פס]\}/gi, '');
  text = text.replace(/<[^>]+>/g, ' '); // Eliminar cualquier otra etiqueta HTML

  // 2. Preservación del Nombre Inefable (Tetragrámaton יהוה):
  // Reemplazar traducciones inadecuadas por "YHVH" o "HaShem"
  text = text.replace(/\b(el\s+)?SEÑOR\b/g, 'YHVH');
  text = text.replace(/\bel\s+Señor\b/g, 'HaShem');
  text = text.replace(/\bdel\s+Señor\b/g, 'de HaShem');
  text = text.replace(/\bal\s+Señor\b/g, 'a HaShem');
  text = text.replace(/\bSeñor\b/g, 'HaShem');
  text = text.replace(/Jehov[aá]/gi, 'YHVH');
  text = text.replace(/Yahv[eé]/gi, 'YHVH');
  text = text.replace(/Yahw[eé]h?/gi, 'YHVH');

  // 3. Nombres Divinos y términos sagrados
  // Reemplazar Dios cuando refiere al Creador por Elohim si está junto a HaShem/YHVH
  text = text.replace(/\bYHVH\s+Dios\b/gi, 'YHVH Elohim');
  text = text.replace(/\bHaShem\s+Dios\b/gi, 'HaShem Elohim');
  text = text.replace(/\bDios\b/g, 'Elohim');

  // 4. Preservación de conceptos clave de la Torá
  text = text.replace(/\bla\s+ley\b/gi, 'la Torá');
  text = text.replace(/\blas\s+leyes\b/gi, 'la Torá y sus preceptos');
  text = text.replace(/\bmandamientos\b/gi, 'mitzvot');
  text = text.replace(/\bmandamiento\b/gi, 'mitzvá');
  text = text.replace(/\bdía\s+de\s+reposo\b/gi, 'Shabat');
  text = text.replace(/\bsábado\b/gi, 'Shabat');
  text = text.replace(/\bsacerdotes\b/gi, 'Kohanim');
  text = text.replace(/\bsacerdote\b/gi, 'Kohén');
  text = text.replace(/\blevitas\b/gi, 'Leviim');
  text = text.replace(/\btabernáculo\b/gi, 'Mishkán');
  text = text.replace(/\bholocausto\b/gi, 'ofrenda Olá');
  text = text.replace(/\bholocaustos\b/gi, 'ofrendas Olá');
  text = text.replace(/\barca\b/gi, 'Tevá');

  // 5. Normalizar espacios duplicados
  text = text.replace(/\s{2,}/g, ' ').trim();

  return text;
}

/**
 * Sanitiza y purifica el texto en hebreo eliminando entidades HTML, etiquetas Masoréticas y artefactos bidi.
 */
export function cleanHebrewText(rawText: string): string {
  if (!rawText) return '';
  let text = rawText;

  // 1. Normalizar Paseq Masorético (׀)
  text = text.replace(/&thinsp;<(?:b|small)>׀<\/(?:b|small)>&thinsp;/gi, ' ׀ ');
  text = text.replace(/&thinsp;<(?:b|small)>׀<\/(?:b|small)>/gi, ' ׀ ');
  text = text.replace(/<(?:b|small)>׀<\/(?:b|small)>/gi, ' ׀ ');
  text = text.replace(/&thinsp;/gi, ' ');
  text = text.replace(/&nbsp;/gi, ' ');

  // 2. Qere / Ketiv: preservar la lectura vocalizada Qere
  text = text.replace(/<span\s+class="mam-kq"[^>]*>.*?<span\s+class="mam-kq-q"[^>]*>(\[[^\]]+\])<\/span><\/span>/gi, '$1');
  text = text.replace(/<span\s+class="mam-kq-trivial"[^>]*>(.*?)<\/span>/gi, '$1');

  // 3. Eliminar marcas masoréticas de división {ס} {פ} y etiquetas mam-spi
  text = text.replace(/<span\s+class="mam-spi-[^"]*"[^>]*>.*?<\/span>/gi, '');
  text = text.replace(/<br\s*\/?>/gi, ' ');
  text = text.replace(/\{[פס]\}/gi, '');

  // 4. Eliminar cualquier otra etiqueta HTML residual
  text = text.replace(/<[^>]+>/g, '');

  // 5. Normalizar espacios
  text = text.replace(/\s{2,}/g, ' ').trim();
  return text;
}

/**
 * Sanitiza y purifica el texto fonético transliterado eliminando entidades HTML y artefactos.
 */
export function cleanTransliterationText(rawText: string): string {
  if (!rawText) return '';
  let text = rawText;

  text = text.replace(/&thinsp;<(?:b|small)><\/(?:b|small)>&thinsp;/gi, ' ');
  text = text.replace(/&thinsp;/gi, ' ');
  text = text.replace(/&nbsp;/gi, ' ');
  text = text.replace(/<span\s+class="mam-kq"[^>]*>.*?<span\s+class="mam-kq-q"[^>]*>(\[[^\]]+\])<\/span><\/span>/gi, '$1');
  text = text.replace(/<span\s+class="mam-kq-trivial"[^>]*>(.*?)<\/span>/gi, '$1');
  text = text.replace(/<span\s+class="mam-spi-[^"]*"[^>]*>.*?<\/span>/gi, '');
  text = text.replace(/<br\s*\/?>/gi, ' ');
  text = text.replace(/\{[sfp]\}/gi, '');
  text = text.replace(/<[^>]+>/g, '');
  text = text.replace(/\s{2,}/g, ' ').trim();
  return text;
}

/**
 * Sanitiza todos los versículos de una Parashá garantizando hebreo, fonética y español limpios.
 * Si detecta transliteraciones ausentes o con artefactos defectuosos (como "yehovah" o corrupciones de Shuruq),
 * las regenera al vuelo con el nuevo motor de fonética sefardí con YHVH.
 */
export function sanitizeParashaVerses(parasha: WeeklyParasha, sacredName: SacredNameOption = 'YHVH'): WeeklyParasha {
  if (!parasha) return parasha;
  return {
    ...parasha,
    aliyot: (parasha.aliyot || []).map((aliyah) => ({
      ...aliyah,
      verses: (aliyah.verses || []).map((v) => {
        const cleanHeb = cleanHebrewText(v.hebrew);
        let cleanTrans = cleanTransliterationText(v.transliteration || '');

        // Regeneración proactiva si la transliteración contiene errores conocidos o nombres que no sean YHVH
        if (
          !cleanTrans ||
          cleanTrans.includes('yehovah') ||
          cleanTrans.includes('bmim') ||
          cleanTrans.includes('rejb') ||
          cleanTrans.includes('gadvol') ||
          cleanTrans.includes('lvot') ||
          cleanTrans.includes('itvo') ||
          cleanTrans.includes('Adonai') ||
          cleanTrans.includes('Adonái') ||
          cleanTrans.includes('HaShem')
        ) {
          cleanTrans = transliterateHebrewToSpanish(cleanHeb, { sacredName: 'YHVH' });
        }

        // Normalización garantizada de Nombres Sagrados a YHVH en la fonética
        cleanTrans = cleanTrans
          .replace(/\bVa-Adon[aá]i\b/gi, 'Ve-YHVH')
          .replace(/\bVe-HaShem\b/gi, 'Ve-YHVH')
          .replace(/\bBa-Adon[aá]i\b/gi, 'Ba-YHVH')
          .replace(/\bBa-HaShem\b/gi, 'Ba-YHVH')
          .replace(/\bLa-Adon[aá]i\b/gi, 'La-YHVH')
          .replace(/\bLa-HaShem\b/gi, 'La-YHVH')
          .replace(/\bMe-Adon[aá]i\b/gi, 'Me-YHVH')
          .replace(/\bMe-HaShem\b/gi, 'Me-YHVH')
          .replace(/\bKa-Adon[aá]i\b/gi, 'Ka-YHVH')
          .replace(/\bKa-HaShem\b/gi, 'Ka-YHVH')
          .replace(/\bAdon[aá]i\b/gi, 'YHVH')
          .replace(/\bHaShem\b/gi, 'YHVH');

        return {
          ...v,
          hebrew: cleanHeb,
          transliteration: cleanTrans,
          spanish: cleanSacredNames(v.spanish),
        };
      }),
    })),
  };
}

/**
 * Anota la Parashá con lecturas de días de semana y sanitiza todos sus versículos.
 */
export function annotateParashaWithWeekdayReading(parasha: WeeklyParasha): WeeklyParasha {
  const annotated = baseAnnotateParashaWithWeekdayReading(parasha);
  return sanitizeParashaVerses(annotated);
}

/**
 * Transliterador fonético inteligente de Hebreo vocalizado (con Niqqud) a fonética en español sefardí.
 * Preserva y reverencia el Tetragrámaton (YHVH) y todos los Nombres Sagrados.
 */
export function hebrewToPhoneticSpanish(hebrew: string, sacredName: SacredNameOption = 'YHVH'): string {
  return transliterateHebrewToSpanish(hebrew, { sacredName });
}

/**
 * Calcula el horario y la Aliyá que corresponde leer hoy en la Diáspora.
 *
 * Reglas de lectura semanal de la Diáspora con cambio en Minjá y caída del sol:
 * - Sábado desde Minjá (~13:30) hasta Domingo en la caída del sol (~18:00):
 *   Entra la nueva parashá con la 1ª Aliyá (Rishón).
 * - Domingo en la caída del sol (~18:00) hasta Lunes en la caída del sol (~18:00):
 *   2ª Aliyá (Shení).
 * - Lunes en la caída del sol hasta Martes en la caída del sol:
 *   3ª Aliyá (Shlishí).
 * - Martes en la caída del sol hasta Miércoles en la caída del sol:
 *   4ª Aliyá (Revií).
 * - Miércoles en la caída del sol hasta Jueves en la caída del sol:
 *   5ª Aliyá (Jamishí).
 * - Jueves en la caída del sol hasta Viernes en la caída del sol:
 *   6ª Aliyá (Shishí).
 * - Viernes en la caída del sol (entra Shabat) hasta Sábado en Minjá (~13:30):
 *   7ª Aliyá (Shevií / Maftir) y lectura completa de Shabat.
 */
function formatLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getDiasporaDailySchedule(now = new Date()): ParashaDailySchedule {
  const dayOfWeek = now.getDay(); // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
  const hour = now.getHours();
  const minute = now.getMinutes();
  const timeDecimal = hour + minute / 60;

  const SUNSET_HOUR = 18.0; // 18:00 (caída del sol / Shkiá aproximada)
  const MINCHA_HOUR = 13.5; // 13:30 (Minjá de Shabat)

  let targetAliyahNumber = 1;
  let targetAliyahName = '1ª Aliyá (Rishón)';
  let isShabbatMorning = false;
  let isShabbatAfternoon = false;
  let dayName = 'Hoy';
  let daysUntilTargetShabbat = 0;

  switch (dayOfWeek) {
    case 6: // Sábado (Shabat)
      if (timeDecimal < MINCHA_HOUR) {
        // Mañana de Shabat (hasta las 13:30): Culmina la parashá de la semana que cierra
        isShabbatMorning = true;
        dayName = 'Shabat (Shajarit)';
        targetAliyahNumber = 7; // 7ª Aliyá / Completa
        targetAliyahName = '7ª Aliyá (Shevií)';
        daysUntilTargetShabbat = 0; // Sábado de hoy
      } else {
        // Tarde de Shabat (desde Minjá ~13:30): Inicia la nueva parashá con la 1ª Aliyá
        isShabbatAfternoon = true;
        dayName = 'Shabat (Minjá)';
        targetAliyahNumber = 1;
        targetAliyahName = '1ª Aliyá (Rishón)';
        daysUntilTargetShabbat = 7; // Próximo sábado
      }
      break;

    case 0: // Domingo
      if (timeDecimal < SUNSET_HOUR) {
        dayName = 'Domingo';
        targetAliyahNumber = 1;
        targetAliyahName = '1ª Aliyá (Rishón)';
      } else {
        dayName = 'Domingo (noche) / Lunes';
        targetAliyahNumber = 2;
        targetAliyahName = '2ª Aliyá (Shení)';
      }
      daysUntilTargetShabbat = 6;
      break;

    case 1: // Lunes
      if (timeDecimal < SUNSET_HOUR) {
        dayName = 'Lunes';
        targetAliyahNumber = 2;
        targetAliyahName = '2ª Aliyá (Shení)';
      } else {
        dayName = 'Lunes (noche) / Martes';
        targetAliyahNumber = 3;
        targetAliyahName = '3ª Aliyá (Shlishí)';
      }
      daysUntilTargetShabbat = 5;
      break;

    case 2: // Martes
      if (timeDecimal < SUNSET_HOUR) {
        dayName = 'Martes';
        targetAliyahNumber = 3;
        targetAliyahName = '3ª Aliyá (Shlishí)';
      } else {
        dayName = 'Martes (noche) / Miércoles';
        targetAliyahNumber = 4;
        targetAliyahName = '4ª Aliyá (Revií)';
      }
      daysUntilTargetShabbat = 4;
      break;

    case 3: // Miércoles
      if (timeDecimal < SUNSET_HOUR) {
        dayName = 'Miércoles';
        targetAliyahNumber = 4;
        targetAliyahName = '4ª Aliyá (Revií)';
      } else {
        dayName = 'Miércoles (noche) / Jueves';
        targetAliyahNumber = 5;
        targetAliyahName = '5ª Aliyá (Jamishí)';
      }
      daysUntilTargetShabbat = 3;
      break;

    case 4: // Jueves
      if (timeDecimal < SUNSET_HOUR) {
        dayName = 'Jueves';
        targetAliyahNumber = 5;
        targetAliyahName = '5ª Aliyá (Jamishí)';
      } else {
        dayName = 'Jueves (noche) / Viernes';
        targetAliyahNumber = 6;
        targetAliyahName = '6ª Aliyá (Shishí)';
      }
      daysUntilTargetShabbat = 2;
      break;

    case 5: // Viernes
      if (timeDecimal < SUNSET_HOUR) {
        dayName = 'Viernes';
        targetAliyahNumber = 6;
        targetAliyahName = '6ª Aliyá (Shishí)';
      } else {
        dayName = 'Viernes (noche / Shabat)';
        targetAliyahNumber = 7;
        targetAliyahName = '7ª Aliyá (Shevií)';
      }
      daysUntilTargetShabbat = 1;
      break;
  }

  const targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilTargetShabbat);
  const targetDateKey = formatLocalDateKey(targetDate);
  const dateKey = formatLocalDateKey(now);

  // Determinar la parashá activa consultando el calendario perpetuo de la Diáspora
  const calEntry = getParashaEntryForDate(targetDateKey);

  const parashaName = calEntry?.parashaName || (targetDateKey >= '2026-10-25' ? 'Vayerá' : (targetDateKey >= '2026-10-18' ? 'Lej-Lejá' : 'Noaj'));
  const parashaHebrew = calEntry?.parashaHebrew || (targetDateKey >= '2026-10-25' ? 'וַיֵּרָא' : (targetDateKey >= '2026-10-18' ? 'לֶךְ־לְךָ' : 'נֹחַ'));
  const parashaRef = calEntry?.parashaRef || (targetDateKey >= '2026-10-25' ? 'Génesis 18:1–22:24' : (targetDateKey >= '2026-10-18' ? 'Génesis 12:1–17:27' : 'Génesis 6:9–11:32'));
  const parashaId = calEntry?.parashaId || (targetDateKey >= '2026-10-25' ? 'vayera' : (targetDateKey >= '2026-10-18' ? 'lechlecha' : 'noach'));

  return {
    dayOfWeek,
    dayName,
    targetAliyahNumber,
    targetAliyahName,
    isShabbatMorning,
    isShabbatAfternoon,
    parashaName,
    parashaHebrew,
    parashaRef,
    dateKey,
    parashaId,
  };
}

/**
 * Verifica si un texto está en inglés (para evitar mostrar traducciones JPS por error)
 */
export function isEnglishText(text: string): boolean {
  if (!text) return false;
  const spanishMatches =
    text.match(/\b(el|la|los|las|de|del|que|en|con|por|para|sobre|como|dijo|cuando|entonces|aquí|tierra|faraón|señor|y)\b/gi) || [];
  const englishMatches =
    text.match(/\b(the|and|was|were|with|unto|said|his|shall|that|from|their|they|them|which|upon|behold|earth|blameless|begot|covenant)\b/gi) || [];
  if (englishMatches.length === 0) return false;
  return englishMatches.length >= 2 && englishMatches.length > spanishMatches.length;
}

function inferTorahBookFromRef(ref: string): { book: WeeklyParasha['book']; bookSpanish: string } {
  const lower = (ref || '').toLowerCase();
  if (lower.includes('exodus') || lower.includes('éxodo')) {
    return { book: 'Exodus', bookSpanish: 'Shemot (Éxodo)' };
  }
  if (lower.includes('leviticus') || lower.includes('levítico')) {
    return { book: 'Leviticus', bookSpanish: 'Vayikrá (Levítico)' };
  }
  if (lower.includes('numbers') || lower.includes('números')) {
    return { book: 'Numbers', bookSpanish: 'Bamidbar (Números)' };
  }
  if (lower.includes('deuteronomy') || lower.includes('deuteronomio')) {
    return { book: 'Deuteronomy', bookSpanish: 'Devarim (Deuteronomio)' };
  }
  return { book: 'Genesis', bookSpanish: 'Bereshit (Génesis)' };
}

function flattenSefariaText(raw: any): string[] {
  if (Array.isArray(raw)) {
    return raw.flat(Infinity).map((item) => (typeof item === 'string' ? item : String(item ?? '')));
  }
  if (typeof raw === 'string' && raw) {
    return [raw];
  }
  return [];
}

/**
 * Obtiene la Parashá activa de la Diáspora y sus Aliyot.
 * Garantiza 100% texto en Español con Niqqud en hebreo y fonética, nunca en inglés.
 */
export async function getWeeklyParasha(targetDate?: Date): Promise<WeeklyParasha> {
  const schedule = getDiasporaDailySchedule(targetDate || new Date());
  const now = targetDate || new Date();
  const dayOfWeek = now.getDay();
  const timeDecimal = now.getHours() + now.getMinutes() / 60;
  
  let daysUntilTargetShabbat = 0;
  if (dayOfWeek === 6) {
    daysUntilTargetShabbat = timeDecimal < 13.5 ? 0 : 7;
  } else {
    daysUntilTargetShabbat = 6 - dayOfWeek;
  }
  const targetShabbat = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilTargetShabbat);
  const targetDateKey = formatLocalDateKey(targetShabbat);
  const cacheKey = `${PARASHA_CACHE_PREFIX}${targetDateKey}`;
  const expectedCanonicalId = getCanonicalParashaId(schedule.parashaId || schedule.parashaName);
  let expiredValidCache: WeeklyParasha | null = null;

  // 1. Revisar caché local en localStorage
  if (typeof window !== 'undefined') {
    // Purgar proactivamente cualquier clave de caché de versiones anteriores
    try {
      const staleKeys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('parasha_data_cache_') && !k.startsWith(PARASHA_CACHE_PREFIX)) {
          staleKeys.push(k);
        }
      }
      staleKeys.forEach((k) => localStorage.removeItem(k));
    } catch (e) {}

    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        const sampleSpanish = (parsed.aliyot?.[0]?.verses || [])
          .slice(0, 3)
          .map((v: ParashaVerse) => v.spanish || '')
          .join(' ');
        const cachedCanonicalId = getCanonicalParashaId(parsed.id || parsed.nameSpanish || '');
        // Si el caché tiene texto en inglés, está incompleto, tiene marcas HTML sucias, o no coincide con la parashá activa
        if (
          isEnglishText(sampleSpanish) ||
          !parsed.aliyot ||
          parsed.aliyot.length < 7 ||
          cached.includes('mam-spi') ||
          cached.includes('&thinsp;') ||
          cached.includes('mam-kq') ||
          !cachedCanonicalId ||
          cachedCanonicalId !== expectedCanonicalId
        ) {
          localStorage.removeItem(cacheKey);
        } else if (parsed._cachedAt && Date.now() - parsed._cachedAt < 2 * 24 * 3600 * 1000) {
          return annotateParashaWithWeekdayReading(parsed);
        } else {
          expiredValidCache = parsed;
        }
      } catch (e) {
        localStorage.removeItem(cacheKey);
      }
    }
  }

  // 2. Comprobar datasets de alta fidelidad precompilados en Español y Hebreo con Niqqud
  if (expectedCanonicalId === 'vayera') {
    const data = annotateParashaWithWeekdayReading(PARASHAT_VAYERA_DATA);
    if (typeof window !== 'undefined') {
      localStorage.setItem(cacheKey, JSON.stringify({ ...data, _cachedAt: Date.now() }));
    }
    return data;
  }

  if (expectedCanonicalId === 'lechlecha') {
    const data = annotateParashaWithWeekdayReading(PARASHAT_LECH_LECHA_DATA);
    if (typeof window !== 'undefined') {
      localStorage.setItem(cacheKey, JSON.stringify({ ...data, _cachedAt: Date.now() }));
    }
    return data;
  }

  if (expectedCanonicalId === 'noach') {
    const data = annotateParashaWithWeekdayReading(PARASHAT_NOACH_DATA);
    if (typeof window !== 'undefined') {
      localStorage.setItem(cacheKey, JSON.stringify({ ...data, _cachedAt: Date.now() }));
    }
    return data;
  }

  // 3. Intentar consultar calendario de Sefaria con la fecha objetivo de Shabat (Diáspora)
  try {
    const sefariaUrl = `https://www.sefaria.org/api/calendars?diaspora=1&year=${targetShabbat.getFullYear()}&month=${targetShabbat.getMonth() + 1}&day=${targetShabbat.getDate()}`;
    const calRes = await fetch(sefariaUrl);
    if (calRes.ok) {
      const calData = await calRes.json();
      const pItem = calData.calendar_items?.find(
        (it: any) => it.title?.en === 'Parashat Hashavua' || it.title?.he === 'פרשת השבוע'
      );

      if (pItem) {
        const nameEn = pItem.displayValue?.en || '';
        const nameHe = pItem.displayValue?.he || '';
        const fullRef = pItem.ref || '';
        const sefariaCanonicalId = getCanonicalParashaId(nameEn);

        // Si la parashá devuelta coincide exactamente con nuestros datasets precompilados, usarlos de inmediato
        if (sefariaCanonicalId === 'vayera') {
          const data = annotateParashaWithWeekdayReading(PARASHAT_VAYERA_DATA);
          if (typeof window !== 'undefined') {
            localStorage.setItem(cacheKey, JSON.stringify({ ...data, _cachedAt: Date.now() }));
          }
          return data;
        }

        if (sefariaCanonicalId === 'lechlecha') {
          const data = annotateParashaWithWeekdayReading(PARASHAT_LECH_LECHA_DATA);
          if (typeof window !== 'undefined') {
            localStorage.setItem(cacheKey, JSON.stringify({ ...data, _cachedAt: Date.now() }));
          }
          return data;
        }

        if (sefariaCanonicalId === 'noach') {
          const data = annotateParashaWithWeekdayReading(PARASHAT_NOACH_DATA);
          if (typeof window !== 'undefined') {
            localStorage.setItem(cacheKey, JSON.stringify({ ...data, _cachedAt: Date.now() }));
          }
          return data;
        }

        const rawAliyotRefs: string[] = pItem.extraDetails?.aliyot || [];
        const aliyot: ParashaAliyah[] = [];
        const spanishVersionTitle = 'Tanaj Español, trans. Rav Yehuda Ribco, 2026 [es]';

        for (let idx = 0; idx < Math.min(rawAliyotRefs.length, 7); idx++) {
          const aliyahRef = rawAliyotRefs[idx];
          const meta = ALIYOT_META[idx];

          try {
            let hebrewVerses: string[] = [];
            let spanishVerses: string[] = [];

            const textRes = await fetch(
              `https://www.sefaria.org/api/texts/${encodeURIComponent(aliyahRef)}?context=0&ven=${encodeURIComponent(spanishVersionTitle)}`
            );
            if (textRes.ok) {
              const textData = await textRes.json();
              hebrewVerses = flattenSefariaText(textData.he);
              spanishVerses = flattenSefariaText(textData.text);
            }

            const sampleSp = spanishVerses.slice(0, 3).join(' ');
            const needsV3Fallback =
              !textRes.ok ||
              spanishVerses.length === 0 ||
              spanishVerses.every((s) => !s?.trim()) ||
              isEnglishText(sampleSp);

            if (needsV3Fallback) {
              try {
                const v3Res = await fetch(
                  `https://www.sefaria.org/api/v3/texts/${encodeURIComponent(aliyahRef)}?version=hebrew&version=spanish`
                );
                if (v3Res.ok) {
                  const v3Data = await v3Res.json();
                  const versions: any[] = Array.isArray(v3Data.versions) ? v3Data.versions : [];
                  const heVer = versions.find(
                    (v) => v?.language === 'he' || v?.actualLanguage === 'he'
                  );
                  const spVer = versions.find(
                    (v) =>
                      v?.actualLanguage === 'es' ||
                      (v?.languageFamilyName || '').toLowerCase() === 'spanish' ||
                      (v?.versionTitle || '').toLowerCase().includes('español')
                  );
                  if (heVer?.text) {
                    const v3He = flattenSefariaText(heVer.text);
                    if (v3He.length > 0) hebrewVerses = v3He;
                  }
                  if (spVer?.text) {
                    const v3Sp = flattenSefariaText(spVer.text);
                    if (v3Sp.length > 0 && !isEnglishText(v3Sp.slice(0, 3).join(' '))) {
                      spanishVerses = v3Sp;
                    }
                  }
                }
              } catch (v3Err) {
                console.warn(`Error en respaldo Sefaria v3 para aliyá ${idx + 1}:`, v3Err);
              }
            }

            if (hebrewVerses.length > 0 && spanishVerses.length > 0) {
              const verses: ParashaVerse[] = hebrewVerses.map((heb, vIdx) => {
                const rawSp = spanishVerses[vIdx] || '';
                const sanitized = cleanSacredNames(rawSp);
                return {
                  verseNumber: vIdx + 1,
                  verseKey: `${aliyahRef} #${vIdx + 1}`,
                  hebrew: cleanHebrewText(heb),
                  transliteration: hebrewToPhoneticSpanish(heb),
                  spanish: sanitized,
                };
              });

              aliyot.push({
                aliyahNumber: meta.aliyahNumber,
                nameHebrew: meta.nameHebrew,
                nameSpanish: meta.nameSpanish,
                refRange: aliyahRef,
                verses,
              });
            }
          } catch (err) {
            console.warn(`Error descargando aliyá ${idx + 1}:`, err);
          }
        }

        const firstAliyahSample = (aliyot[0]?.verses || [])
          .slice(0, 3)
          .map((v) => v.spanish || '')
          .join(' ');

        // Si todas las aliyot se descargaron y la primera no está en inglés
        if (aliyot.length >= 7 && !isEnglishText(firstAliyahSample)) {
          const { book, bookSpanish } = inferTorahBookFromRef(fullRef);
          const resolvedId = sefariaCanonicalId || expectedCanonicalId;
          const resolvedNameSpanish =
            sefariaCanonicalId === expectedCanonicalId && schedule.parashaName
              ? schedule.parashaName
              : nameEn;
          const rawResult: WeeklyParasha = {
            id: resolvedId,
            nameHebrew: nameHe || schedule.parashaHebrew,
            nameSpanish: resolvedNameSpanish,
            book,
            bookSpanish,
            ref: fullRef,
            aliyot,
            summary: pItem.description?.en ? cleanSacredNames(pItem.description.en) : undefined,
          };
          const result = annotateParashaWithWeekdayReading(rawResult);

          if (typeof window !== 'undefined') {
            localStorage.setItem(cacheKey, JSON.stringify({ ...result, _cachedAt: Date.now() }));
          }
          return result;
        }
      }
    }
  } catch (err) {
    console.warn('Error conectando a Sefaria para Parashá:', err);
  }

  // 4. Respaldo estricto: únicamente datasets propios coincidentes o caché expirado de la misma Parashá
  if (expectedCanonicalId === 'vayera') {
    const data = annotateParashaWithWeekdayReading(PARASHAT_VAYERA_DATA);
    if (typeof window !== 'undefined') {
      localStorage.setItem(cacheKey, JSON.stringify({ ...data, _cachedAt: Date.now() }));
    }
    return data;
  }

  if (expectedCanonicalId === 'lechlecha') {
    const data = annotateParashaWithWeekdayReading(PARASHAT_LECH_LECHA_DATA);
    if (typeof window !== 'undefined') {
      localStorage.setItem(cacheKey, JSON.stringify({ ...data, _cachedAt: Date.now() }));
    }
    return data;
  }

  if (expectedCanonicalId === 'noach') {
    const data = annotateParashaWithWeekdayReading(PARASHAT_NOACH_DATA);
    if (typeof window !== 'undefined') {
      localStorage.setItem(cacheKey, JSON.stringify({ ...data, _cachedAt: Date.now() }));
    }
    return data;
  }

  if (expiredValidCache) {
    return annotateParashaWithWeekdayReading(expiredValidCache);
  }

  throw new Error(
    `No se pudo descargar Parashat ${schedule.parashaName} desde Sefaria. Verifica tu conexión e intenta nuevamente.`
  );
}

/**
 * Estadísticas completas de lectura para una Aliyá (incluyendo años pasados y ciclo)
 */
export interface AliyahReadingStats {
  count: number;
  lastReadAt?: string;
  isReadToday: boolean;
  isReadThisYear: boolean;
  wasReadLastYear: boolean;
  lastReadYear?: number;
  yearsHistory: string[];
}

/**
 * Obtiene las estadísticas de lectura de una aliyá específica
 */
export function getAliyahStats(progress: ParashaProgress | undefined, aliyahNumber: number): AliyahReadingStats {
  const currentYear = new Date().getFullYear();
  const lastYear = currentYear - 1;

  if (!progress) {
    return {
      count: 0,
      isReadToday: false,
      isReadThisYear: false,
      wasReadLastYear: false,
      yearsHistory: [],
    };
  }

  // Número de veces leída (si aliyahNumber === 0, lectura completa)
  let count = 0;
  if (aliyahNumber === 0) {
    count = progress.completed_count || (progress.full_parasha_completed ? 1 : 0);
  } else {
    count = progress.aliyot_counts?.[aliyahNumber] || (progress.completed_aliyot?.includes(aliyahNumber) ? 1 : 0);
  }

  const lastReadAt = aliyahNumber === 0
    ? progress.last_read_at
    : progress.aliyot_last_read?.[aliyahNumber] || (count > 0 ? progress.last_read_at : undefined);

  let lastReadYear: number | undefined = undefined;
  if (lastReadAt) {
    try {
      lastReadYear = new Date(lastReadAt).getFullYear();
    } catch {}
  }

  // Años en los que se ha leído esta aliyá
  const yearsHistory = Object.keys(progress.years_history || {}).filter(
    (yr) => aliyahNumber === 0
      ? (progress.years_history?.[yr]?.length || 0) >= 7
      : progress.years_history?.[yr]?.includes(aliyahNumber)
  );

  const isReadThisYear = yearsHistory.includes(String(currentYear)) || lastReadYear === currentYear;
  const wasReadLastYear = yearsHistory.includes(String(lastYear)) || lastReadYear === lastYear;

  // Revisar si fue leída hoy
  const schedule = getDiasporaDailySchedule();
  let isReadToday = false;
  if (lastReadAt) {
    try {
      const parsed = new Date(lastReadAt);
      if (!isNaN(parsed.getTime()) && formatLocalDateKey(parsed) === schedule.dateKey) {
        isReadToday = true;
      }
    } catch {}
  }

  return {
    count,
    lastReadAt,
    isReadToday,
    isReadThisYear,
    wasReadLastYear,
    lastReadYear,
    yearsHistory,
  };
}

/**
 * Normaliza y obtiene el identificador canónico de la Parashá (ej: 'vayera', 'lechlecha', 'noach')
 * para garantizar 100% consistencia entre la base de datos, el celular y la web.
 */
export function getCanonicalParashaId(input?: string): string {
  if (!input) {
    const sched = getDiasporaDailySchedule();
    return getCanonicalParashaId(sched.parashaId || sched.parashaName || 'toldot');
  }
  const clean = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

  if (clean === 'vayera' || clean === 'wayera' || clean === 'parashatvayera') return 'vayera';
  if (clean.includes('vayeilech') || clean.includes('vayelech')) return 'vayeilech';
  if (clean.includes('lechlecha') || clean.includes('lejleja') || clean === 'lech' || clean === 'lej') return 'lechlecha';
  if (clean === 'noach' || clean === 'noah' || clean === 'noaj' || clean === 'parashatnoach') return 'noach';
  if (clean.includes('bereshit')) return 'bereshit';
  if (clean.includes('chayeisara') || clean.includes('jayeisara') || clean.includes('hayesarah')) return 'chayeisara';
  if (clean.includes('toledot') || clean.includes('toldot')) return 'toldot';
  if (clean.includes('vayetzei') || clean.includes('vayece')) return 'vayetzei';
  if (clean.includes('vayishlach') || clean.includes('vayislaj')) return 'vayishlach';
  if (clean.includes('vayeshev')) return 'vayeshev';
  if (clean.includes('miketz') || clean.includes('mikez')) return 'miketz';
  if (clean.includes('vayigash') || clean.includes('vayigas')) return 'vayigash';
  if (clean.includes('vayechi') || clean.includes('vayeji')) return 'vayechi';
  return clean;
}

function isUuid(str?: string): boolean {
  if (!str) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
}

async function getCanonicalAuthUserId(userId?: string): Promise<string | undefined> {
  if (userId && isUuid(userId)) {
    return userId;
  }
  try {
    const { data } = await supabase.auth.getUser();
    if (data?.user?.id && isUuid(data.user.id)) {
      return data.user.id;
    }
  } catch {}
  try {
    const { data } = await supabase.auth.getSession();
    if (data?.session?.user?.id && isUuid(data.session.user.id)) {
      return data.session.user.id;
    }
  } catch {}
  if (typeof window !== 'undefined') {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
          const raw = localStorage.getItem(k);
          if (raw) {
            const parsed = JSON.parse(raw);
            const uid = parsed?.user?.id || parsed?.currentSession?.user?.id;
            if (uid && isUuid(uid)) return uid;
          }
        }
      }
    } catch {}
  }
  return undefined;
}

/**
 * Une múltiples objetos de progreso de una misma Parashá de forma aditiva y sin pérdida,
 * conservando la unión de aliyot leídas, el conteo máximo por aliyá y la fecha más reciente.
 */
function mergeParashaProgressObjects(
  canonicalId: string,
  ...sources: Array<Partial<ParashaProgress> | null | undefined>
): ParashaProgress {
  const currentYearStr = String(new Date().getFullYear());
  const aliyotSet = new Set<number>();
  let fullCompleted = false;
  let maxCompletedCount = 0;
  let latestReadAt: string | undefined = undefined;
  const mergedCounts: Record<number, number> = {};
  const mergedLastRead: Record<number, string> = {};
  const mergedYearsHistory: Record<string, number[]> = {};

  for (const src of sources) {
    if (!src || typeof src !== 'object') continue;
    if (src.parasha_id && getCanonicalParashaId(src.parasha_id) !== canonicalId) {
      continue;
    }

    const isSrcFull = Boolean(src.full_parasha_completed || (src as any).is_completed);
    if (isSrcFull) {
      fullCompleted = true;
      for (let a = 1; a <= 7; a++) aliyotSet.add(a);
    }

    if (Array.isArray(src.completed_aliyot)) {
      for (const a of src.completed_aliyot) {
        const num = Number(a);
        if (num >= 1 && num <= 7) {
          aliyotSet.add(num);
        }
      }
    }

    if (typeof src.completed_count === 'number' && src.completed_count > maxCompletedCount) {
      maxCompletedCount = src.completed_count;
    }

    if (typeof src.last_read_at === 'string' && src.last_read_at) {
      if (!latestReadAt || src.last_read_at > latestReadAt) {
        latestReadAt = src.last_read_at;
      }
    }

    if (src.aliyot_counts && typeof src.aliyot_counts === 'object') {
      for (const [k, v] of Object.entries(src.aliyot_counts)) {
        const alNum = Number(k);
        const countVal = Number(v) || 0;
        if (alNum >= 1 && alNum <= 7 && countVal > 0) {
          aliyotSet.add(alNum);
          mergedCounts[alNum] = Math.max(mergedCounts[alNum] || 0, countVal);
        }
      }
    }

    if (src.aliyot_last_read && typeof src.aliyot_last_read === 'object') {
      for (const [k, v] of Object.entries(src.aliyot_last_read)) {
        const alNum = Number(k);
        if (alNum >= 1 && alNum <= 7 && typeof v === 'string' && v) {
          const existing = mergedLastRead[alNum];
          if (!existing || v > existing) {
            mergedLastRead[alNum] = v;
          }
          if (!latestReadAt || v > latestReadAt) {
            latestReadAt = v;
          }
        }
      }
    }

    if (src.years_history && typeof src.years_history === 'object') {
      for (const [yr, list] of Object.entries(src.years_history)) {
        if (Array.isArray(list)) {
          const prev = mergedYearsHistory[yr] || [];
          const validNums = list.map(Number).filter((n) => n >= 1 && n <= 7);
          mergedYearsHistory[yr] = Array.from(new Set([...prev, ...validNums])).sort((a, b) => a - b);
        }
      }
    }
  }

  const combinedAliyot = Array.from(aliyotSet).sort((a, b) => a - b);
  if (combinedAliyot.length >= 7) {
    fullCompleted = true;
  }
  if (fullCompleted && maxCompletedCount < 1) {
    maxCompletedCount = 1;
  }

  for (const al of combinedAliyot) {
    if (!mergedCounts[al] || mergedCounts[al] < 1) {
      mergedCounts[al] = 1;
    }
    if (!mergedLastRead[al] && latestReadAt) {
      mergedLastRead[al] = latestReadAt;
    }
  }

  if (combinedAliyot.length > 0) {
    const currYrList = mergedYearsHistory[currentYearStr] || [];
    mergedYearsHistory[currentYearStr] = Array.from(new Set([...currYrList, ...combinedAliyot])).sort(
      (a, b) => a - b
    );
  }

  return {
    parasha_id: canonicalId,
    completed_aliyot: combinedAliyot,
    full_parasha_completed: fullCompleted,
    completed_count: maxCompletedCount,
    ...(latestReadAt ? { last_read_at: latestReadAt } : {}),
    aliyot_counts: mergedCounts,
    aliyot_last_read: mergedLastRead,
    years_history: mergedYearsHistory,
  };
}

/**
 * Verifica si la lectura correspondiente a HOY ya ha sido completada
 * por el usuario. Si ya está leída hoy, el widget en ToolHub se oculta.
 * Comprueba tanto la clave diaria local como el progreso acumulado de aliyot.
 */
export function isDailyAliyahReadToday(userId?: string): boolean {
  if (typeof window === 'undefined') return false;

  const schedule = getDiasporaDailySchedule();
  const canonicalId = getCanonicalParashaId(schedule.parashaId || schedule.parashaName);
  const targetNum = schedule.targetAliyahNumber;

  // 1. Comprobar registros de lectura diaria guardados en localStorage
  const candidateKeys = new Set<string>();
  if (userId) candidateKeys.add(`${DAILY_READ_KEY}_${userId}`);
  candidateKeys.add(`${DAILY_READ_KEY}_guest`);
  candidateKeys.add(`${DAILY_READ_KEY}_default`);

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(DAILY_READ_KEY)) {
        candidateKeys.add(k);
      }
    }
  } catch {}

  for (const key of candidateKeys) {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const record = JSON.parse(stored);
        if (record && record.dateKey === schedule.dateKey) {
          // Validar que el registro pertenezca estrictamente a la parashá actual
          const recordParasha = record.parashaId ? getCanonicalParashaId(record.parashaId) : canonicalId;
          if (recordParasha !== canonicalId) {
            continue;
          }
          if (record.completedFull === true) return true;
          if (Array.isArray(record.completedAliyot)) {
            if (targetNum === 0 && record.completedAliyot.length >= 7) return true;
            if (targetNum > 0 && record.completedAliyot.includes(targetNum)) return true;
          } else if (record.completedAliyah === targetNum) {
            return true;
          }
        }
      }
    } catch {}
  }

  // 2. Comprobar si en el progreso guardado de la parashá actual ya figura leída en este ciclo semanal
  const prog = getParashaProgress(canonicalId, userId);
  if (prog && prog.parasha_id === canonicalId) {
    const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
    const nowMs = Date.now();
    const isRecentCycle = (dateStr?: string) => {
      if (!dateStr) return false;
      const ms = new Date(dateStr).getTime();
      return !isNaN(ms) && (nowMs - ms) <= FOURTEEN_DAYS_MS;
    };

    // 2a. Si la parashá completa ya fue completada (o tiene las 7 aliyot leídas)
    if (prog.full_parasha_completed || (Array.isArray(prog.completed_aliyot) && prog.completed_aliyot.length >= 7)) {
      if (isRecentCycle(prog.last_read_at)) {
        return true;
      }
    }

    // 2b. Si hoy es Shabat mañana (targetNum === 0)
    if (targetNum === 0) {
      if (prog.full_parasha_completed && isRecentCycle(prog.last_read_at)) {
        return true;
      }
    }

    // 2c. Si la aliyá objetivo de hoy (1 a 7) ya fue leída durante el ciclo de esta Parashá
    if (targetNum > 0 && Array.isArray(prog.completed_aliyot) && prog.completed_aliyot.includes(targetNum)) {
      const aliyahLastRead = prog.aliyot_last_read?.[targetNum] || prog.last_read_at;
      if (isRecentCycle(aliyahLastRead)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Sincroniza bidireccionalmente el progreso y lectura de Parashá con Supabase.
 * Actualiza y fusiona (merge) inmediatamente para que celular y web (PC/Laptop)
 * compartan exactamente la misma información en tiempo real sin discrepancias.
 */
export async function syncParashaWithCloud(
  userId?: string,
  explicitParashaId?: string
): Promise<{
  isReadToday: boolean;
  progress: ParashaProgress | null;
}> {
  const schedule = getDiasporaDailySchedule();
  const canonicalId = getCanonicalParashaId(
    explicitParashaId || schedule.parashaId || schedule.parashaName
  );
  const defaultRes = {
    isReadToday: isDailyAliyahReadToday(userId),
    progress: getParashaProgress(canonicalId, userId),
  };

  if (typeof window === 'undefined') return defaultRes;

  try {
    const cloudUid = await getCanonicalAuthUserId(userId);
    const { data: authData } = await supabase.auth.getUser();

    // 1. Respaldo rápido en user_metadata (sincronización instantánea entre móvil y web)
    let dailyReadProgFromMeta: Partial<ParashaProgress> | null = null;
    const metaDailyRead = authData?.user?.user_metadata?.parasha_daily_read;
    if (metaDailyRead && typeof metaDailyRead === 'object') {
      const metaParashaId = metaDailyRead.parashaId
        ? getCanonicalParashaId(metaDailyRead.parashaId)
        : canonicalId;
      if (metaParashaId === canonicalId) {
        const readIso = metaDailyRead.timestamp
          ? new Date(metaDailyRead.timestamp).toISOString()
          : `${metaDailyRead.dateKey || schedule.dateKey}T12:00:00.000Z`;
        const completedAl = Number(metaDailyRead.completedAliyah);
        if (metaDailyRead.completedFull || completedAl === 0) {
          dailyReadProgFromMeta = {
            parasha_id: canonicalId,
            completed_aliyot: [1, 2, 3, 4, 5, 6, 7],
            full_parasha_completed: true,
            completed_count: 1,
            last_read_at: readIso,
          };
        } else if (completedAl >= 1 && completedAl <= 7) {
          dailyReadProgFromMeta = {
            parasha_id: canonicalId,
            completed_aliyot: [completedAl],
            last_read_at: readIso,
            aliyot_counts: { [completedAl]: 1 },
            aliyot_last_read: { [completedAl]: readIso },
          };
        }

        if (metaDailyRead.dateKey === schedule.dateKey) {
          const completedAl = Number(metaDailyRead.completedAliyah);
          const metaAliyot = Array.isArray(metaDailyRead.completedAliyot) ? metaDailyRead.completedAliyot : [];
          if (
            metaDailyRead.completedFull ||
            (schedule.targetAliyahNumber === 0 && (completedAl === 0 || metaAliyot.length >= 7)) ||
            (schedule.targetAliyahNumber > 0 &&
              (metaAliyot.includes(schedule.targetAliyahNumber) ||
                (metaAliyot.length === 0 && completedAl === schedule.targetAliyahNumber)))
          ) {
            const storageKey = `${DAILY_READ_KEY}_${userId || 'guest'}`;
            localStorage.setItem(storageKey, JSON.stringify(metaDailyRead));
            localStorage.setItem(`${DAILY_READ_KEY}_guest`, JSON.stringify(metaDailyRead));
            if (cloudUid && cloudUid !== userId) {
              localStorage.setItem(`${DAILY_READ_KEY}_${cloudUid}`, JSON.stringify(metaDailyRead));
            }
          }
        }
      }
    }

    // 1b. Progreso completo de Aliyot sincronizado a través de user_metadata
    const rawMetaProgress = authData?.user?.user_metadata?.[`parasha_progress_${canonicalId}`] ||
      (canonicalId === 'toldot' ? authData?.user?.user_metadata?.['parasha_progress_toledot'] : null);
    let validMetaProgress: Partial<ParashaProgress> | null = null;
    if (rawMetaProgress && typeof rawMetaProgress === 'object') {
      const metaCanonical = rawMetaProgress.parasha_id
        ? getCanonicalParashaId(rawMetaProgress.parasha_id)
        : canonicalId;
      if (metaCanonical === canonicalId) {
        validMetaProgress = rawMetaProgress;
      }
    }

    // 2. Consultar tabla parasha_progress en Supabase si hay usuario autenticado
    let matchingRow: any = null;
    if (cloudUid) {
      const { data: remoteRows, error } = await supabase
        .from('parasha_progress')
        .select('*')
        .eq('user_id', cloudUid);

      if (!error && Array.isArray(remoteRows) && remoteRows.length > 0) {
        matchingRow = remoteRows.find((r: any) => getCanonicalParashaId(r.parasha_id) === canonicalId) || null;
      }
    }

    const rowProgress: Partial<ParashaProgress> | null = matchingRow
      ? {
          parasha_id: canonicalId,
          completed_aliyot: Array.isArray(matchingRow.completed_aliyot) ? matchingRow.completed_aliyot : [],
          full_parasha_completed: Boolean(matchingRow.is_completed),
          completed_count: Number(matchingRow.completed_count) || (matchingRow.is_completed ? 1 : 0),
          last_read_at: matchingRow.last_read_at || undefined,
          aliyot_counts:
            matchingRow.aliyot_counts && typeof matchingRow.aliyot_counts === 'object'
              ? matchingRow.aliyot_counts
              : {},
          aliyot_last_read:
            matchingRow.aliyot_last_read && typeof matchingRow.aliyot_last_read === 'object'
              ? matchingRow.aliyot_last_read
              : {},
          years_history:
            matchingRow.years_history && typeof matchingRow.years_history === 'object'
              ? matchingRow.years_history
              : {},
        }
      : null;

    // 3. Unificar progreso local + user_metadata + tabla parasha_progress sin pérdida
    const localProg = getParashaProgress(canonicalId, cloudUid || userId);
    const mergedProg = mergeParashaProgressObjects(
      canonicalId,
      localProg,
      validMetaProgress,
      rowProgress,
      dailyReadProgFromMeta
    );

    // Guardar progreso combinado en todas las claves locales relevantes del usuario
    const primaryProgressKey = `${PARASHA_PROGRESS_PREFIX}${canonicalId}_${userId || 'guest'}`;
    localStorage.setItem(primaryProgressKey, JSON.stringify(mergedProg));
    localStorage.setItem(`${PARASHA_PROGRESS_PREFIX}${canonicalId}_guest`, JSON.stringify(mergedProg));
    if (cloudUid) {
      localStorage.setItem(`${PARASHA_PROGRESS_PREFIX}${canonicalId}_${cloudUid}`, JSON.stringify(mergedProg));
    }

    // 4. Sincronización bidireccional: si el progreso fusionado supera a la tabla o a user_metadata, subirlo
    if (cloudUid && mergedProg.completed_aliyot.length > 0) {
      const rowAliyotLen = Array.isArray(matchingRow?.completed_aliyot)
        ? matchingRow.completed_aliyot.length
        : 0;
      const metaAliyotLen = Array.isArray(validMetaProgress?.completed_aliyot)
        ? validMetaProgress.completed_aliyot.length
        : 0;
      const rowCountsJson = JSON.stringify(matchingRow?.aliyot_counts || {});
      const metaCountsJson = JSON.stringify(validMetaProgress?.aliyot_counts || {});
      const mergedCountsJson = JSON.stringify(mergedProg.aliyot_counts || {});

      if (!matchingRow || mergedProg.completed_aliyot.length > rowAliyotLen || rowCountsJson !== mergedCountsJson) {
        try {
          const { error: richUpsertErr } = await supabase.from('parasha_progress').upsert(
            {
              user_id: cloudUid,
              parasha_id: canonicalId,
              completed_aliyot: mergedProg.completed_aliyot,
              is_completed: mergedProg.full_parasha_completed,
              completed_count: mergedProg.completed_count,
              aliyot_counts: mergedProg.aliyot_counts,
              aliyot_last_read: mergedProg.aliyot_last_read,
              years_history: mergedProg.years_history,
              last_read_at: mergedProg.last_read_at || new Date().toISOString(),
              date_key: matchingRow?.date_key || schedule.dateKey,
            },
            { onConflict: 'user_id,parasha_id' }
          );
          if (richUpsertErr) {
            await supabase.from('parasha_progress').upsert(
              {
                user_id: cloudUid,
                parasha_id: canonicalId,
                completed_aliyot: mergedProg.completed_aliyot,
                is_completed: mergedProg.full_parasha_completed,
                last_read_at: mergedProg.last_read_at || new Date().toISOString(),
                date_key: matchingRow?.date_key || schedule.dateKey,
              },
              { onConflict: 'user_id,parasha_id' }
            );
          }
        } catch {}
      }

      if (
        authData?.user &&
        (!validMetaProgress ||
          mergedProg.completed_aliyot.length > metaAliyotLen ||
          metaCountsJson !== mergedCountsJson)
      ) {
        try {
          await supabase.auth.updateUser({
            data: {
              [`parasha_progress_${canonicalId}`]: mergedProg,
            },
          });
        } catch {}
      }
    }

    // 5. Evaluar si la aliyá objetivo de hoy ya fue leída en el móvil o en la web
    let readToday = false;
    const targetNum = schedule.targetAliyahNumber;
    const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
    const nowMs = Date.now();
    const isRecentCycle = (dateStr?: string) => {
      if (!dateStr) return false;
      const ms = new Date(dateStr).getTime();
      return !isNaN(ms) && (nowMs - ms) <= FOURTEEN_DAYS_MS;
    };

    if (mergedProg.full_parasha_completed || (Array.isArray(mergedProg.completed_aliyot) && mergedProg.completed_aliyot.length >= 7)) {
      if (isRecentCycle(mergedProg.last_read_at)) {
        readToday = true;
      }
    } else if (targetNum === 0) {
      if (mergedProg.full_parasha_completed && isRecentCycle(mergedProg.last_read_at)) {
        readToday = true;
      }
    } else if (targetNum > 0 && Array.isArray(mergedProg.completed_aliyot) && mergedProg.completed_aliyot.includes(targetNum)) {
      const aliyahTime = mergedProg.aliyot_last_read?.[targetNum] || mergedProg.last_read_at;
      if (isRecentCycle(aliyahTime)) {
        readToday = true;
      }
    }

    if (readToday) {
      const record = {
        dateKey: schedule.dateKey,
        parashaId: canonicalId,
        completedAliyah: schedule.targetAliyahNumber,
        completedAliyot: mergedProg.completed_aliyot,
        completedFull: mergedProg.full_parasha_completed,
        timestamp: Date.now(),
      };
      localStorage.setItem(`${DAILY_READ_KEY}_${userId || 'guest'}`, JSON.stringify(record));
      localStorage.setItem(`${DAILY_READ_KEY}_guest`, JSON.stringify(record));
      if (cloudUid) {
        localStorage.setItem(`${DAILY_READ_KEY}_${cloudUid}`, JSON.stringify(record));
      }
    }

    window.dispatchEvent(new CustomEvent('parasha_progress_updated'));

    return {
      isReadToday: readToday || isDailyAliyahReadToday(cloudUid || userId),
      progress: mergedProg,
    };
  } catch (err) {
    console.warn('[Parashá] Error sincronizando con la nube:', err);
  }

  return {
    isReadToday: isDailyAliyahReadToday(userId),
    progress: getParashaProgress(canonicalId, userId),
  };
}

/**
 * Marca la Aliyá de hoy (o una aliyá seleccionada) como leída.
 * Incrementa el contador acumulativo, registra el timestamp y el año,
 * guarda tanto en local como en la nube de Supabase y user_metadata,
 * y oculta el widget de inicio en todos los dispositivos conectados.
 */
export async function markDailyAliyahCompletedToday(
  aliyahNumber: number,
  parashaId: string,
  userId?: string
): Promise<ParashaProgress> {
  const schedule = getDiasporaDailySchedule();
  const canonicalId = getCanonicalParashaId(parashaId || schedule.parashaId);
  const now = new Date();
  const nowISO = now.toISOString();
  const currentYearStr = String(now.getFullYear());
  const storageKey = `${DAILY_READ_KEY}_${userId || 'guest'}`;

  const progressKey = `${PARASHA_PROGRESS_PREFIX}${canonicalId}_${userId || 'guest'}`;
  const existingProgress = getParashaProgress(canonicalId, userId);
  const progress: ParashaProgress = {
    ...existingProgress,
    parasha_id: canonicalId,
    completed_aliyot: [...(existingProgress.completed_aliyot || [])],
    last_read_at: nowISO,
  };

  const aliyotCounts = { ...(progress.aliyot_counts || {}) };
  const aliyotLastRead = { ...(progress.aliyot_last_read || {}) };
  const yearsHistory = { ...(progress.years_history || {}) };
  const currentYearAliyot = new Set(yearsHistory[currentYearStr] || []);

  if (aliyahNumber === 0) {
    // Parashá completa
    progress.full_parasha_completed = true;
    progress.completed_count = (progress.completed_count || 0) + 1;
    progress.completed_aliyot = [1, 2, 3, 4, 5, 6, 7];
    for (let a = 1; a <= 7; a++) {
      aliyotCounts[a] = (aliyotCounts[a] || 0) + 1;
      aliyotLastRead[a] = nowISO;
      currentYearAliyot.add(a);
    }
  } else {
    // Aliyá específica (1 a 7)
    if (!progress.completed_aliyot.includes(aliyahNumber)) {
      progress.completed_aliyot.push(aliyahNumber);
      progress.completed_aliyot.sort((a, b) => a - b);
    }
    aliyotCounts[aliyahNumber] = (aliyotCounts[aliyahNumber] || 0) + 1;
    aliyotLastRead[aliyahNumber] = nowISO;
    currentYearAliyot.add(aliyahNumber);

    if (progress.completed_aliyot.length >= 7) {
      progress.full_parasha_completed = true;
      progress.completed_count = Math.max(progress.completed_count || 0, 1);
    }
  }

  yearsHistory[currentYearStr] = Array.from(currentYearAliyot).sort((a, b) => a - b);
  progress.aliyot_counts = aliyotCounts;
  progress.aliyot_last_read = aliyotLastRead;
  progress.years_history = yearsHistory;
  progress.last_read_at = nowISO;

  // 1. Guardar récord diario enriquecido con todas las aliyot completadas
  const record = {
    dateKey: schedule.dateKey,
    parashaId: canonicalId,
    completedAliyah: aliyahNumber,
    completedAliyot: progress.completed_aliyot,
    completedFull: progress.full_parasha_completed,
    timestamp: Date.now(),
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(storageKey, JSON.stringify(record));
    localStorage.setItem(`${DAILY_READ_KEY}_guest`, JSON.stringify(record));
    localStorage.setItem(progressKey, JSON.stringify(progress));
    localStorage.setItem(`${PARASHA_PROGRESS_PREFIX}${canonicalId}_guest`, JSON.stringify(progress));
    if (canonicalId === 'toldot') {
      localStorage.setItem(`${PARASHA_PROGRESS_PREFIX}toledot_guest`, JSON.stringify(progress));
      if (userId) {
        localStorage.setItem(`${PARASHA_PROGRESS_PREFIX}toledot_${userId}`, JSON.stringify(progress));
      }
    }
    window.dispatchEvent(new CustomEvent('parasha_progress_updated'));
  }

  // 3. Sincronizar en Supabase (Base de datos y metadata de Auth para disponibilidad inmediata)
  const cloudUid = await getCanonicalAuthUserId(userId);
  if (cloudUid) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${DAILY_READ_KEY}_${cloudUid}`, JSON.stringify(record));
      localStorage.setItem(`${PARASHA_PROGRESS_PREFIX}${canonicalId}_${cloudUid}`, JSON.stringify(progress));
    }

    try {
      const { error: richUpsertErr } = await supabase.from('parasha_progress').upsert(
        {
          user_id: cloudUid,
          parasha_id: canonicalId,
          completed_aliyot: progress.completed_aliyot,
          is_completed: progress.full_parasha_completed,
          completed_count: progress.completed_count,
          aliyot_counts: progress.aliyot_counts,
          aliyot_last_read: progress.aliyot_last_read,
          years_history: progress.years_history,
          last_read_at: progress.last_read_at,
          date_key: schedule.dateKey,
        },
        { onConflict: 'user_id,parasha_id' }
      );

      if (richUpsertErr) {
        await supabase.from('parasha_progress').upsert(
          {
            user_id: cloudUid,
            parasha_id: canonicalId,
            completed_aliyot: progress.completed_aliyot,
            is_completed: progress.full_parasha_completed,
            last_read_at: progress.last_read_at,
            date_key: schedule.dateKey,
          },
          { onConflict: 'user_id,parasha_id' }
        );
      }

      // Respaldo inmediato en user_metadata para replicación en caliente a todos los clientes (móvil y web)
      await supabase.auth.updateUser({
        data: {
          parasha_daily_read: record,
          [`parasha_progress_${canonicalId}`]: progress,
        },
      }).catch(() => {});
    } catch (err) {
      console.warn('Nota: Progreso de Parashá guardado localmente (Supabase:', err, ')');
    }
  }

  // Notificar al sistema para actualizar el widget de inicio en tiempo real
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('parasha_progress_updated'));
  }

  return progress;
}

/**
 * Obtiene el progreso general de la parashá actual combinando todas las claves locales
 * asociadas a esta parashá (usuario, UUID o guest) sin pérdida de datos.
 */
export function getParashaProgress(parashaId: string, userId?: string): ParashaProgress {
  const canonicalId = getCanonicalParashaId(parashaId);

  if (typeof window === 'undefined') {
    return mergeParashaProgressObjects(canonicalId);
  }

  const candidateKeys = new Set<string>([
    `${PARASHA_PROGRESS_PREFIX}${canonicalId}_${userId || 'guest'}`,
    `${PARASHA_PROGRESS_PREFIX}${parashaId}_${userId || 'guest'}`,
    `${PARASHA_PROGRESS_PREFIX}${canonicalId}_guest`,
  ]);

  if (canonicalId === 'toldot') {
    candidateKeys.add(`${PARASHA_PROGRESS_PREFIX}toledot_${userId || 'guest'}`);
    candidateKeys.add(`${PARASHA_PROGRESS_PREFIX}toledot_guest`);
  }

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PARASHA_PROGRESS_PREFIX)) {
        const keySuffix = k.substring(PARASHA_PROGRESS_PREFIX.length);
        const keyParasha = keySuffix.split('_')[0];
        if (keyParasha && getCanonicalParashaId(keyParasha) === canonicalId) {
          candidateKeys.add(k);
        }
      }
    }
  } catch {}

  const foundObjects: Partial<ParashaProgress>[] = [];
  for (const key of candidateKeys) {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          if (parsed.parasha_id && getCanonicalParashaId(parsed.parasha_id) !== canonicalId) {
            continue;
          }
          foundObjects.push(parsed);
        }
      }
    } catch {}
  }

  return mergeParashaProgressObjects(canonicalId, ...foundObjects);
}

