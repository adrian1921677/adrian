import { create } from 'zustand';

/**
 * Time of day (Europe/Berlin) and the current weather in Wuppertal.
 *
 * Test overrides via URL: ?zeit=tag|abend|nacht and ?schnee=1|0
 */

export type DayPhase = 'day' | 'evening' | 'night';

interface EnvState {
  phase: DayPhase;
  /** It is snowing in Wuppertal right now (and the visitor allows motion). */
  snowing: boolean;
  temperature: number | null;
}

export const useEnv = create<EnvState>()(() => ({
  phase: phaseFor(berlinHour()),
  snowing: false,
  temperature: null,
}));

const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=51.26&longitude=7.15&current=weather_code,temperature_2m&timezone=Europe%2FBerlin';
const WEATHER_KEY = 'adrian-room:weather';
const WEATHER_TTL = 30 * 60_000;
/** WMO codes: snow fall, snow grains, snow showers. */
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);

function param(name: string): string | null {
  try {
    return new URLSearchParams(window.location.search).get(name);
  } catch {
    return null;
  }
}

/** Hour (0–23, fractional) in Berlin, independent of the visitor's time zone. */
export function berlinHour(date = new Date()): number {
  try {
    const parts = new Intl.DateTimeFormat('de-DE', {
      timeZone: 'Europe/Berlin',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(date);
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 12);
    const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    return h + m / 60;
  } catch {
    return date.getHours() + date.getMinutes() / 60;
  }
}

/** Tag 7–17 Uhr, Abend 17–22 Uhr, Nacht 22–7 Uhr. */
export function phaseFor(hour: number): DayPhase {
  const forced = param('zeit');
  if (forced === 'tag') return 'day';
  if (forced === 'abend') return 'evening';
  if (forced === 'nacht') return 'night';
  if (hour >= 7 && hour < 17) return 'day';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

function reducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

interface WeatherCache {
  at: number;
  code: number;
  temperature: number;
}

async function loadWeather(): Promise<WeatherCache | null> {
  try {
    const cached = JSON.parse(window.localStorage.getItem(WEATHER_KEY) ?? 'null') as WeatherCache | null;
    if (cached && Date.now() - cached.at < WEATHER_TTL) return cached;
  } catch {
    /* ignore broken cache */
  }
  try {
    const res = await fetch(WEATHER_URL, { referrerPolicy: 'no-referrer', credentials: 'omit' });
    if (!res.ok) return null;
    const json = (await res.json()) as { current?: { weather_code?: number; temperature_2m?: number } };
    const code = json.current?.weather_code;
    if (typeof code !== 'number') return null;
    const entry: WeatherCache = { at: Date.now(), code, temperature: json.current?.temperature_2m ?? NaN };
    try {
      window.localStorage.setItem(WEATHER_KEY, JSON.stringify(entry));
    } catch {
      /* storage full / private mode */
    }
    return entry;
  } catch {
    return null;
  }
}

let started = false;

/** Start the clock and the weather lookup once per page. */
export function startEnvironment(): void {
  if (started) return;
  started = true;

  const tick = () => {
    const phase = phaseFor(berlinHour());
    if (useEnv.getState().phase !== phase) useEnv.setState({ phase });
    document.documentElement.dataset.daytime = phase;
  };
  tick();
  window.setInterval(tick, 5 * 60_000);

  const forced = param('schnee');
  if (forced !== null) {
    useEnv.setState({ snowing: forced === '1' && !reducedMotion() });
    return;
  }
  const refresh = () =>
    loadWeather().then((w) => {
      if (!w) return;
      const t = Number.isFinite(w.temperature) ? w.temperature : null;
      useEnv.setState({ snowing: SNOW_CODES.has(w.code) && !reducedMotion(), temperature: t });
    });
  void refresh();
  window.setInterval(refresh, WEATHER_TTL);
}
