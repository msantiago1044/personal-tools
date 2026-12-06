import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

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
vi.stubGlobal('window', {
  localStorage: localStorageMock,
  dispatchEvent: () => true,
  CustomEvent: class CustomEvent {
    type: string;
    constructor(type: string) {
      this.type = type;
    }
  },
});

let mockRemoteRows: any[] = [];
let mockAuthUser: any = null;

vi.mock('../supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => {
          const result: any = Promise.resolve({ data: mockRemoteRows, error: null });
          result.single = () => Promise.resolve({ data: mockRemoteRows[0] || null, error: null });
          result.order = () => Promise.resolve({ data: mockRemoteRows, error: null });
          return result;
        },
      }),
      upsert: () => Promise.resolve({ data: null, error: null }),
    }),
    auth: {
      getUser: () => Promise.resolve({ data: { user: mockAuthUser }, error: null }),
      getSession: () => Promise.resolve({ data: { session: mockAuthUser ? { user: mockAuthUser } : null }, error: null }),
      updateUser: () => Promise.resolve({ data: { user: mockAuthUser }, error: null }),
    },
  },
}));

import {
  getDiasporaDailySchedule,
  getWeeklyParasha,
  isDailyAliyahReadToday,
  markDailyAliyahCompletedToday,
  getParashaProgress,
  getCanonicalParashaId,
  isEnglishText,
  syncParashaWithCloud,
} from '../parashaService';

const originalFetch = globalThis.fetch;

function buildSefariaMockFetch(options: {
  nameEn: string;
  nameHe: string;
  ref: string;
  aliyotRefs?: string[];
  v1SpanishVerse?: string;
  v1English?: boolean;
  v3SpanishVerse?: string;
}) {
  const aliyotRefs = options.aliyotRefs || [
    'Genesis 41:1-14',
    'Genesis 41:15-38',
    'Genesis 41:39-52',
    'Genesis 41:53-42:18',
    'Genesis 42:19-43:15',
    'Genesis 43:16-29',
    'Genesis 43:30-44:17',
  ];

  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes('/api/calendars')) {
      return {
        ok: true,
        json: async () => ({
          calendar_items: [
            {
              title: { en: 'Parashat Hashavua' },
              displayValue: { en: options.nameEn, he: options.nameHe },
              ref: options.ref,
              extraDetails: { aliyot: aliyotRefs },
            },
          ],
        }),
      } as Response;
    }

    if (url.includes('/api/v3/texts/')) {
      return {
        ok: true,
        json: async () => ({
          versions: [
            {
              language: 'he',
              text: ['וַיְהִי מִקֵּץ שְׁנָתַיִם יָמִים'],
            },
            {
              actualLanguage: 'es',
              languageFamilyName: 'spanish',
              versionTitle: 'Tanaj Español, trans. Rav Yehuda Ribco',
              text: [options.v3SpanishVerse || 'Y aconteció al cabo de dos años, y he aquí Faraón soñaba.'],
            },
          ],
        }),
      } as Response;
    }

    if (url.includes('/api/texts/')) {
      const spText = options.v1English
        ? 'At the end of two years, Pharaoh dreamed that he was standing by the Nile.'
        : options.v1SpanishVerse || 'Y aconteció al cabo de dos años, y he aquí Faraón soñaba junto al río.';
      return {
        ok: true,
        json: async () => ({
          he: ['וַיְהִי מִקֵּץ שְׁנָתַיִם יָמִים'],
          text: [spText],
        }),
      } as Response;
    }

    return { ok: false, status: 404, json: async () => ({}) } as Response;
  });
}

describe('Parashá Reading & Multiple Aliyot Tracking', () => {
  beforeEach(() => {
    store = {};
    mockRemoteRows = [];
    mockAuthUser = null;
  });

  afterEach(() => {
    vi.useRealTimers();
    globalThis.fetch = originalFetch;
  });

  it('normalizes toldot and toledot to the same canonical ID toldot', () => {
    expect(getCanonicalParashaId('toldot')).toBe('toldot');
    expect(getCanonicalParashaId('toledot')).toBe('toldot');
    expect(getCanonicalParashaId('Toldot')).toBe('toldot');
    expect(getCanonicalParashaId('vayeilech')).toBe('vayeilech');
    expect(getCanonicalParashaId('lechlecha')).toBe('lechlecha');
    expect(getCanonicalParashaId('Vayeshev')).toBe('vayeshev');
    expect(getCanonicalParashaId('Vayetzei')).toBe('vayetzei');
    expect(getCanonicalParashaId('Vayechi')).toBe('vayechi');
    expect(getCanonicalParashaId('Vayera')).toBe('vayera');
    expect(getCanonicalParashaId('Miketz')).toBe('miketz');
  });

  it('recognizes today reading when marking the scheduled aliyá', async () => {
    const schedule = getDiasporaDailySchedule();
    expect(isDailyAliyahReadToday('test_user')).toBe(false);

    await markDailyAliyahCompletedToday(
      schedule.targetAliyahNumber,
      schedule.parashaId || schedule.parashaName,
      'test_user'
    );

    expect(isDailyAliyahReadToday('test_user')).toBe(true);
  });

  it('recognizes reading saved under toledot as read for toldot', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-10T12:00:00'));

    const schedule = getDiasporaDailySchedule();
    expect(schedule.parashaId).toBe('toldot');

    // Simular que se guardó bajo la clave toledot
    const record = {
      dateKey: schedule.dateKey,
      parashaId: 'toledot',
      completedAliyah: schedule.targetAliyahNumber,
      completedAliyot: [schedule.targetAliyahNumber],
      completedFull: false,
      timestamp: Date.now(),
    };
    store[`parasha_daily_read_record_legacy_user`] = JSON.stringify(record);
    store[`parasha_progress_toledot_legacy_user`] = JSON.stringify({
      parasha_id: 'toledot',
      completed_aliyot: [schedule.targetAliyahNumber],
      last_read_at: new Date().toISOString(),
    });

    expect(isDailyAliyahReadToday('legacy_user')).toBe(true);
  });

  it('accumulates multiple aliyot in one day and keeps isDailyAliyahReadToday true', async () => {
    const schedule = getDiasporaDailySchedule();
    const parashaId = schedule.parashaId || schedule.parashaName;

    // Usuario lee la aliyá de hoy y luego adelanta la siguiente
    await markDailyAliyahCompletedToday(schedule.targetAliyahNumber, parashaId, 'user_multi');
    expect(isDailyAliyahReadToday('user_multi')).toBe(true);

    const nextAliyah = (schedule.targetAliyahNumber % 7) + 1;
    await markDailyAliyahCompletedToday(nextAliyah, parashaId, 'user_multi');

    // Sigue siendo true para hoy porque la de hoy no se desmarca al leer la siguiente
    expect(isDailyAliyahReadToday('user_multi')).toBe(true);

    const prog = getParashaProgress(parashaId, 'user_multi');
    expect(prog.completed_aliyot).toContain(schedule.targetAliyahNumber);
    expect(prog.completed_aliyot).toContain(nextAliyah);
  });

  it('marks isDailyAliyahReadToday true if full parasha is completed', async () => {
    const schedule = getDiasporaDailySchedule();
    const parashaId = schedule.parashaId || schedule.parashaName;

    await markDailyAliyahCompletedToday(0, parashaId, 'user_full');

    expect(isDailyAliyahReadToday('user_full')).toBe(true);
    const prog = getParashaProgress(parashaId, 'user_full');
    expect(prog.full_parasha_completed).toBe(true);
    expect(prog.completed_aliyot).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('does not flag Spanish verses containing "he" (e.g., "he aquí" in Miketz) as English', () => {
    expect(
      isEnglishText('Y aconteció al cabo de dos años completos, y Faraón soñaba, y he aquí que estaba de pie junto al Nilo.')
    ).toBe(false);
    expect(
      isEnglishText('Y he aquí que del río subían siete vacas hermosas de aspecto y gruesas de carne.')
    ).toBe(false);
    expect(
      isEnglishText('At the end of two years, Pharaoh dreamed that he was standing by the Nile, and behold there came up out of the river.')
    ).toBe(true);
  });

  it('loads Miketz (not Noaj) when Sefaria returns Spanish containing "he aquí"', async () => {
    globalThis.fetch = buildSefariaMockFetch({
      nameEn: 'Miketz',
      nameHe: 'מִקֵּץ',
      ref: 'Genesis 41:1-44:17',
      v1SpanishVerse: 'Y aconteció al cabo de dos años, y he aquí Faraón soñaba junto al Nilo.',
    }) as any;

    const parasha = await getWeeklyParasha(new Date('2026-12-06T11:00:00'));
    expect(parasha.id).toBe('miketz');
    expect(parasha.nameSpanish).toBe('Miketz');
    expect(parasha.aliyot.length).toBe(7);
  });

  it('does not hijack Vayeshev, Vayetzei, or Vayechi as Vayera', async () => {
    globalThis.fetch = buildSefariaMockFetch({
      nameEn: 'Vayeshev',
      nameHe: 'וַיֵּשֶׁב',
      ref: 'Genesis 37:1-40:23',
      v1SpanishVerse: 'Y habitó Yaakov en la tierra de las peregrinaciones de su padre.',
    }) as any;
    const vayeshev = await getWeeklyParasha(new Date('2026-12-01T11:00:00'));
    expect(vayeshev.id).toBe('vayeshev');

    globalThis.fetch = buildSefariaMockFetch({
      nameEn: 'Vayetzei',
      nameHe: 'וַיֵּצֵא',
      ref: 'Genesis 28:10-32:3',
      v1SpanishVerse: 'Y salió Yaakov de Beer Sheva y fue hacia Jarán.',
    }) as any;
    const vayetzei = await getWeeklyParasha(new Date('2026-11-18T11:00:00'));
    expect(vayetzei.id).toBe('vayetzei');

    globalThis.fetch = buildSefariaMockFetch({
      nameEn: 'Vayechi',
      nameHe: 'וַיְחִי',
      ref: 'Genesis 47:28-50:26',
      v1SpanishVerse: 'Y vivió Yaakov en la tierra de Egipto diecisiete años.',
    }) as any;
    const vayechi = await getWeeklyParasha(new Date('2026-12-22T11:00:00'));
    expect(vayechi.id).toBe('vayechi');
  });

  it('rejects with an error instead of falling back to Noaj when Sefaria fails for Miketz', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: false,
      status: 500,
      json: async () => ({}),
    })) as any;

    await expect(getWeeklyParasha(new Date('2026-12-06T11:00:00'))).rejects.toThrow(/Miketz/i);
  });

  it('falls back to Sefaria v3 Spanish when v1 returns English text', async () => {
    globalThis.fetch = buildSefariaMockFetch({
      nameEn: 'Miketz',
      nameHe: 'מִקֵּץ',
      ref: 'Genesis 41:1-44:17',
      v1English: true,
      v3SpanishVerse: 'Y aconteció al cabo de dos años completos que Faraón tuvo un sueño.',
    }) as any;

    const parasha = await getWeeklyParasha(new Date('2026-12-06T11:00:00'));
    expect(parasha.id).toBe('miketz');
    expect(parasha.aliyot[0].verses[0].spanish).toContain('Faraón');
  });

  it('uses local calendar dateKey instead of UTC rollover late at night', () => {
    const lateNightLocal = new Date(2026, 11, 6, 23, 30, 0); // Dec 6 2026 23:30 local
    const sched = getDiasporaDailySchedule(lateNightLocal);
    expect(sched.dateKey).toBe('2026-12-06');
  });

  it('does not mark new aliyah after 18:00 as read merely because date_key matches in Supabase', async () => {
    vi.useFakeTimers();
    // Domingo 2026-12-06 a las 19:00 local -> targetAliyahNumber es 2 (2ª Aliyá)
    vi.setSystemTime(new Date(2026, 11, 6, 19, 0, 0));

    const userId = '11111111-1111-4111-8111-111111111111';
    mockAuthUser = { id: userId, user_metadata: {} };
    mockRemoteRows = [
      {
        user_id: userId,
        parasha_id: 'miketz',
        completed_aliyot: [1],
        is_completed: false,
        completed_count: 0,
        last_read_at: new Date(2026, 11, 6, 11, 0, 0).toISOString(),
        date_key: '2026-12-06',
      },
    ];

    const res = await syncParashaWithCloud(userId, 'miketz');
    expect(res.isReadToday).toBe(false);
    expect(isDailyAliyahReadToday(userId)).toBe(false);
  });

  it('does not mark Aliyah 2 as read when only Aliyah 3 was completed', () => {
    vi.useFakeTimers();
    // Lunes 2026-12-07 a las 11:00 local -> targetAliyahNumber es 2
    vi.setSystemTime(new Date(2026, 11, 7, 11, 0, 0));
    const schedule = getDiasporaDailySchedule();
    expect(schedule.targetAliyahNumber).toBe(2);

    const record = {
      dateKey: schedule.dateKey,
      parashaId: schedule.parashaId,
      completedAliyah: 3,
      completedAliyot: [3],
      completedFull: false,
      timestamp: Date.now(),
    };
    store['parasha_daily_read_record_user_ahead'] = JSON.stringify(record);

    expect(isDailyAliyahReadToday('user_ahead')).toBe(false);
  });
});
