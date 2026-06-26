/**
 * Streak utilities
 *
 * Streak shape stored in AsyncStorage:
 * {
 *   count: number,          // current consecutive-day streak
 *   longestStreak: number,  // all-time best streak
 *   lastReadDate: string | null  // "YYYY-MM-DD" of last read day
 * }
 *
 * Rules:
 *  - Tapping "Read Today" once per calendar day counts as reading that day.
 *  - If you read two days in a row (consecutive calendar days) the streak grows.
 *  - If you miss a day the streak resets to 1 (today counts as day 1).
 *  - Tapping again on the same day is a no-op (already logged).
 */

/** Returns today's date as "YYYY-MM-DD" in local time. */
export function todayString() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/** Returns yesterday's date string in local time. */
function yesterdayString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Given the current streak object and today's date string,
 * compute the new streak after the user taps "Read Today".
 *
 * Returns { newStreak, alreadyRead } where alreadyRead means
 * the user already logged today and nothing changed.
 */
export function computeNewStreak(streak, todayStr) {
  const { count = 0, longestStreak = 0, lastReadDate = null } = streak || {};

  // Already read today — no change
  if (lastReadDate === todayStr) {
    return { newStreak: streak, alreadyRead: true };
  }

  let newCount;

  // Read yesterday — extend streak
  if (lastReadDate === yesterdayString()) {
    newCount = count + 1;
  } else {
    // Either never read or missed a day — reset to 1
    newCount = 1;
  }

  return {
    newStreak: {
      count: newCount,
      longestStreak: Math.max(longestStreak, newCount),
      lastReadDate: todayStr,
    },
    alreadyRead: false,
  };
}

/** The default / empty streak state. */
export const DEFAULT_STREAK = { count: 0, longestStreak: 0, lastReadDate: null };
