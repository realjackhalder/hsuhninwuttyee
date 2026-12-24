import { useState, useEffect } from "react";

export const DEFAULT_TIME_ZONE = "Asia/Singapore";

// Anniversary starting date: April 14, 2025
export const ANNIVERSARY_START_YEAR = 2025;
export const ANNIVERSARY_START_MONTH = 4; // 1-indexed: April
export const ANNIVERSARY_START_DAY = 14;

export interface VisitorLocation {
  timeZone: string;
  shortTz: string;
  city?: string;
  source: "ip" | "browser";
}

interface TZParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
  second: number; // 0..59
}

function getBrowserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TIME_ZONE;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

export function getShortTimeZoneName(timeZone: string, now = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "short",
    }).formatToParts(now);
    const tzPart = parts.find((p) => p.type === "timeZoneName");
    return tzPart?.value || timeZone;
  } catch {
    return timeZone;
  }
}

/**
 * Computes UTC offset in ms for a given IANA timeZone at timestamp `now`.
 */
function getZoneOffsetMs(timeZone: string, now: Date): number {
  const parts = getPartsInTimeZone(timeZone, now);
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  const roundedNow = Math.floor(now.getTime() / 1000) * 1000;
  return asUtc - roundedNow;
}

/**
 * Converts a local wall-clock date/time in `timeZone` into a UTC epoch timestamp (ms).
 */
function zonedWallClockToUtcMs(
  year: number,
  month1Based: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string
): number {
  const naiveUtc = Date.UTC(year, month1Based - 1, day, hour, minute, second);
  const offset = getZoneOffsetMs(timeZone, new Date(naiveUtc));
  return naiveUtc - offset;
}

export function getPartsInTimeZone(timeZone: string, now = new Date()): TZParts {
  try {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== "literal") map[p.type] = parseInt(p.value, 10);
    }
    return {
      year: map.year,
      month: map.month,
      day: map.day,
      hour: map.hour === 24 ? 0 : map.hour,
      minute: map.minute,
      second: map.second,
    };
  } catch {
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      second: now.getSeconds(),
    };
  }
}

export function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

let cachedLocation: VisitorLocation | null = null;
let pendingLocationPromise: Promise<VisitorLocation> | null = null;

export function getInitialVisitorLocation(): VisitorLocation {
  if (cachedLocation) return cachedLocation;
  const tz = getBrowserTimeZone();
  return {
    timeZone: tz,
    shortTz: getShortTimeZoneName(tz),
    source: "browser",
  };
}

/**
 * Detects the visitor's timezone from their IP address (with graceful browser-timezone fallback).
 */
export async function detectVisitorLocationByIP(): Promise<VisitorLocation> {
  if (cachedLocation) return cachedLocation;
  if (pendingLocationPromise) return pendingLocationPromise;

  pendingLocationPromise = (async () => {
    const browserFallback = getInitialVisitorLocation();

    // Primary lookup: ipapi.co
    try {
      const ctrl = new AbortController();
      const timeout = window.setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch("https://ipapi.co/json/", { signal: ctrl.signal });
      window.clearTimeout(timeout);
      if (res.ok) {
        const data = (await res.json()) as { timezone?: string; city?: string };
        if (data.timezone && isValidTimeZone(data.timezone)) {
          cachedLocation = {
            timeZone: data.timezone,
            shortTz: getShortTimeZoneName(data.timezone),
            city: data.city || undefined,
            source: "ip",
          };
          return cachedLocation;
        }
      }
    } catch {
      // Fall through to secondary lookup
    }

    // Secondary lookup: ipwho.is
    try {
      const ctrl = new AbortController();
      const timeout = window.setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch("https://ipwho.is/", { signal: ctrl.signal });
      window.clearTimeout(timeout);
      if (res.ok) {
        const data = (await res.json()) as {
          success?: boolean;
          city?: string;
          timezone?: { id?: string };
        };
        const tzId = data.timezone?.id;
        if (data.success !== false && tzId && isValidTimeZone(tzId)) {
          cachedLocation = {
            timeZone: tzId,
            shortTz: getShortTimeZoneName(tzId),
            city: data.city || undefined,
            source: "ip",
          };
          return cachedLocation;
        }
      }
    } catch {
      // Fall back to browser timezone silently
    }

    cachedLocation = browserFallback;
    return browserFallback;
  })();

  return pendingLocationPromise;
}

export function useVisitorLocation(): VisitorLocation {
  const [location, setLocation] = useState<VisitorLocation>(getInitialVisitorLocation);

  useEffect(() => {
    let active = true;
    detectVisitorLocationByIP().then((resolved) => {
      if (active) setLocation(resolved);
    });
    return () => {
      active = false;
    };
  }, []);

  return location;
}

export function getAnniversaryDays(now = new Date(), timeZone = getInitialVisitorLocation().timeZone): number {
  const parts = getPartsInTimeZone(timeZone, now);
  const startDayUtc = Date.UTC(ANNIVERSARY_START_YEAR, ANNIVERSARY_START_MONTH - 1, ANNIVERSARY_START_DAY);
  const currentDayUtc = Date.UTC(parts.year, parts.month - 1, parts.day);
  const diffDays = Math.round((currentDayUtc - startDayUtc) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
}

export interface AnniversaryTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  nowMs: number;
  timeZone: string;
  timeZoneLabel: string;
  city?: string;
  source: "ip" | "browser";
}

export function getAnniversaryTime(
  now = new Date(),
  loc: VisitorLocation = getInitialVisitorLocation()
): AnniversaryTime {
  const parts = getPartsInTimeZone(loc.timeZone, now);
  const shortTz = getShortTimeZoneName(loc.timeZone, now);
  return {
    days: getAnniversaryDays(now, loc.timeZone),
    hours: parts.hour,
    minutes: parts.minute,
    seconds: parts.second,
    nowMs: now.getTime(),
    timeZone: loc.timeZone,
    timeZoneLabel: loc.city ? `${loc.city} • ${shortTz}` : `${loc.timeZone.replace(/_/g, " ").split("/").pop()} • ${shortTz}`,
    city: loc.city,
    source: loc.source,
  };
}

export interface NextAnniversaryCountdown {
  yearNumber: number;
  ordinal: string;
  dateLabel: string;
  isAnniversaryDay: boolean;
  daysLeft: number;
  hoursLeft: number;
  minutesLeft: number;
  secondsLeft: number;
  progressPercent: number;
}

function getOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const mod10 = n % 10;
  if (mod10 === 1) return `${n}st`;
  if (mod10 === 2) return `${n}nd`;
  if (mod10 === 3) return `${n}rd`;
  return `${n}th`;
}

export function getNextAnniversaryCountdown(
  now = new Date(),
  timeZone = getInitialVisitorLocation().timeZone
): NextAnniversaryCountdown {
  const parts = getPartsInTimeZone(timeZone, now);
  const nowMs = now.getTime();

  if (
    parts.month === ANNIVERSARY_START_MONTH &&
    parts.day === ANNIVERSARY_START_DAY &&
    parts.year > ANNIVERSARY_START_YEAR
  ) {
    const yearNumber = parts.year - ANNIVERSARY_START_YEAR;
    return {
      yearNumber,
      ordinal: getOrdinal(yearNumber),
      dateLabel: `April 14, ${parts.year}`,
      isAnniversaryDay: true,
      daysLeft: 0,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      progressPercent: 100,
    };
  }

  let targetYear = parts.year;
  let targetUtcMs = zonedWallClockToUtcMs(
    targetYear,
    ANNIVERSARY_START_MONTH,
    ANNIVERSARY_START_DAY,
    0,
    0,
    0,
    timeZone
  );
  if (targetUtcMs <= nowMs) {
    targetYear += 1;
    targetUtcMs = zonedWallClockToUtcMs(
      targetYear,
      ANNIVERSARY_START_MONTH,
      ANNIVERSARY_START_DAY,
      0,
      0,
      0,
      timeZone
    );
  }

  const prevUtcMs = zonedWallClockToUtcMs(
    targetYear - 1,
    ANNIVERSARY_START_MONTH,
    ANNIVERSARY_START_DAY,
    0,
    0,
    0,
    timeZone
  );
  const yearNumber = targetYear - ANNIVERSARY_START_YEAR;
  const diffMs = Math.max(0, targetUtcMs - nowMs);
  const totalYearMs = Math.max(1, targetUtcMs - prevUtcMs);
  const elapsedMs = Math.max(0, nowMs - prevUtcMs);

  return {
    yearNumber,
    ordinal: getOrdinal(yearNumber),
    dateLabel: `April 14, ${targetYear}`,
    isAnniversaryDay: false,
    daysLeft: Math.floor(diffMs / (1000 * 60 * 60 * 24)),
    hoursLeft: Math.floor((diffMs / (1000 * 60 * 60)) % 24),
    minutesLeft: Math.floor((diffMs / (1000 * 60)) % 60),
    secondsLeft: Math.floor((diffMs / 1000) % 60),
    progressPercent: Math.min(100, Math.max(0, Math.round((elapsedMs / totalYearMs) * 1000) / 10)),
  };
}

export interface ChristmasCountdown {
  isChristmasDay: boolean;
  isChristmasEve: boolean;
  daysLeft: number;
  hoursLeft: number;
  minutesLeft: number;
  secondsLeft: number;
  label: string;
}

export function getChristmasCountdown(
  now = new Date(),
  timeZone = getInitialVisitorLocation().timeZone
): ChristmasCountdown {
  const parts = getPartsInTimeZone(timeZone, now);

  if (parts.month === 12 && parts.day === 25) {
    return {
      isChristmasDay: true,
      isChristmasEve: false,
      daysLeft: 0,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      label: "Merry Christmas, Suzy! 🎅✨",
    };
  }

  let targetYear = parts.year;
  if (parts.month === 12 && parts.day > 25) {
    targetYear += 1;
  }
  const targetUtcMs = zonedWallClockToUtcMs(targetYear, 12, 25, 0, 0, 0, timeZone);
  const diffMs = Math.max(0, targetUtcMs - now.getTime());

  const daysLeft = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hoursLeft = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutesLeft = Math.floor((diffMs / (1000 * 60)) % 60);
  const secondsLeft = Math.floor((diffMs / 1000) % 60);
  const isChristmasEve = parts.month === 12 && parts.day === 24;

  const label = isChristmasEve
    ? `Christmas Eve • ${String(hoursLeft).padStart(2, "0")}h ${String(minutesLeft).padStart(2, "0")}m ${String(secondsLeft).padStart(2, "0")}s to Christmas`
    : `${daysLeft + (hoursLeft > 0 || minutesLeft > 0 ? 1 : 0)} Days Until Christmas`;

  return {
    isChristmasDay: false,
    isChristmasEve,
    daysLeft,
    hoursLeft,
    minutesLeft,
    secondsLeft,
    label,
  };
}

export interface NewYearCountdown {
  targetYear: number;
  isNewYearDay: boolean;
  daysLeft: number;
  hoursLeft: number;
  minutesLeft: number;
  secondsLeft: number;
  label: string;
}

export function getNewYearCountdown(
  now = new Date(),
  timeZone = getInitialVisitorLocation().timeZone
): NewYearCountdown {
  const parts = getPartsInTimeZone(timeZone, now);

  if (parts.month === 1 && parts.day <= 2) {
    return {
      targetYear: parts.year,
      isNewYearDay: true,
      daysLeft: 0,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      label: `Happy New Year ${parts.year}, Suzy! 🎆✨`,
    };
  }

  const targetYear = parts.year + 1;
  const targetUtcMs = zonedWallClockToUtcMs(targetYear, 1, 1, 0, 0, 0, timeZone);
  const diffMs = Math.max(0, targetUtcMs - now.getTime());
  const daysLeft = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hoursLeft = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutesLeft = Math.floor((diffMs / (1000 * 60)) % 60);
  const secondsLeft = Math.floor((diffMs / 1000) % 60);

  return {
    targetYear,
    isNewYearDay: false,
    daysLeft,
    hoursLeft,
    minutesLeft,
    secondsLeft,
    label: `${daysLeft}d ${String(hoursLeft).padStart(2, "0")}h ${String(minutesLeft).padStart(2, "0")}m to ${targetYear} 🎆`,
  };
}

export type AutoSeason = "winter" | "spring" | "summer";

/**
 * Picks the visual season automatically from the visitor's local date (month).
 * Nov–Feb -> winter, Mar–May -> spring, Jun–Oct -> summer
 */
export function getSeasonForDate(
  now = new Date(),
  timeZone = getInitialVisitorLocation().timeZone
): AutoSeason {
  const { month } = getPartsInTimeZone(timeZone, now);
  if (month === 11 || month === 12 || month === 1 || month === 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  return "summer";
}

export interface CalendarMoment {
  badge: string;
  season: AutoSeason;
  holidayMessage: string;
}

/**
 * Automatically determines the current calendar occasion & season
 * from the visitor's auto-detected local date.
 */
export function getCalendarMoment(
  now = new Date(),
  timeZone = getInitialVisitorLocation().timeZone
): CalendarMoment {
  const { month, day, year } = getPartsInTimeZone(timeZone, now);
  const days = getAnniversaryDays(now, timeZone);

  if (month === 4 && day === 14) {
    const yrs = Math.max(1, year - ANNIVERSARY_START_YEAR);
    return {
      badge: `💍 HAPPY ${getOrdinal(yrs).toUpperCase()} ANNIVERSARY • DAY ${days}`,
      season: "spring",
      holidayMessage: `Celebrating ${yrs} beautiful ${yrs === 1 ? "year" : "years"} together!`,
    };
  }
  if (month === 2 && day === 14) {
    return {
      badge: `🌹 HAPPY VALENTINE'S DAY • DAY ${days}`,
      season: "spring",
      holidayMessage: "Forever my Valentine, Suzy 🌹",
    };
  }
  if (month === 1 && day <= 2) {
    return {
      badge: `🎆 HAPPY NEW YEAR ${year} • DAY ${days}`,
      season: "winter",
      holidayMessage: `Stepping into ${year} hand in hand with Suzy 🎆`,
    };
  }
  if (month === 12 && day === 24) {
    return {
      badge: `🎄 MERRY CHRISTMAS EVE • DAY ${days}`,
      season: "winter",
      holidayMessage: "Christmas Eve under twinkling lights & winter blooms",
    };
  }
  if (month === 12 && (day === 25 || day === 26)) {
    return {
      badge: `🎅 MERRY CHRISTMAS • DAY ${days}`,
      season: "winter",
      holidayMessage: "Merry Christmas, my dearest Suzy 🎄",
    };
  }
  if (month === 12 && day >= 27) {
    return {
      badge: `🎆 HAPPY NEW YEAR ${year + 1} • DAY ${days}`,
      season: "winter",
      holidayMessage: `Counting down to ${year + 1} together 🎆`,
    };
  }

  const season = getSeasonForDate(now, timeZone);
  if (season === "spring") {
    return {
      badge: `🌸 SPRING BLOOMS • DAY ${days}`,
      season,
      holidayMessage: "Every flower reminds me of you, Suzy 🌸",
    };
  }
  if (season === "summer") {
    return {
      badge: `☀️ GOLDEN SUMMER • DAY ${days}`,
      season,
      holidayMessage: "Bright days and warm memories together ☀️",
    };
  }
  return {
    badge: `🎄 WINTER LOVE • DAY ${days}`,
    season,
    holidayMessage: "Cozy winter nights & flowers for Suzy 🌹",
  };
}

export function useAnniversaryTime(overrideLocation?: VisitorLocation): AnniversaryTime {
  const detectedLocation = useVisitorLocation();
  const loc = overrideLocation ?? detectedLocation;
  const [time, setTime] = useState<AnniversaryTime>(() => getAnniversaryTime(new Date(), loc));

  useEffect(() => {
    const update = () => setTime(getAnniversaryTime(new Date(), loc));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [loc]);

  return time;
}
