import type { TrendGranularity } from '../../types/order';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export interface TrendBucketDefinition {
  key: string;
  bucket: string;
  startDate: string;
  endDate: string;
}

export function toUtcDateOnly(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

export function formatUtcDateOnly(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addUtcDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * ONE_DAY_MS);
}

export function startOfUtcWeekMonday(date: Date): Date {
  const day = date.getUTCDay();
  const diff = (day + 6) % 7;
  return addUtcDays(date, -diff);
}

export function getDateRangeGranularity(dayCount: number): TrendGranularity {
  if (dayCount <= 30) return 'daily';
  if (dayCount <= 60) return 'weekly';
  if (dayCount <= 500) return 'monthly';
  return 'yearly';
}

export function getDayCount(rangeStart: Date, rangeEnd: Date): number {
  return (
    Math.floor((rangeEnd.getTime() - rangeStart.getTime()) / ONE_DAY_MS) + 1
  );
}

export function resolveTrendBucketKey(
  date: Date,
  granularity: TrendGranularity,
): string {
  if (granularity === 'daily') {
    return formatUtcDateOnly(date);
  }

  if (granularity === 'weekly') {
    return formatUtcDateOnly(startOfUtcWeekMonday(date));
  }

  if (granularity === 'monthly') {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  return String(date.getUTCFullYear());
}

export function buildTrendBuckets(
  rangeStart: Date,
  rangeEnd: Date,
  granularity: TrendGranularity,
): TrendBucketDefinition[] {
  const buckets: TrendBucketDefinition[] = [];

  if (granularity === 'daily') {
    for (
      let cursor = rangeStart;
      cursor.getTime() <= rangeEnd.getTime();
      cursor = addUtcDays(cursor, 1)
    ) {
      const date = formatUtcDateOnly(cursor);
      buckets.push({
        key: date,
        bucket: date,
        startDate: date,
        endDate: date,
      });
    }

    return buckets;
  }

  if (granularity === 'weekly') {
    for (
      let cursor = startOfUtcWeekMonday(rangeStart);
      cursor.getTime() <= rangeEnd.getTime();
      cursor = addUtcDays(cursor, 7)
    ) {
      const rawStart = cursor;
      const rawEnd = addUtcDays(cursor, 6);
      const effectiveStart =
        rawStart.getTime() < rangeStart.getTime() ? rangeStart : rawStart;
      const effectiveEnd =
        rawEnd.getTime() > rangeEnd.getTime() ? rangeEnd : rawEnd;
      const key = formatUtcDateOnly(rawStart);

      buckets.push({
        key,
        bucket: key,
        startDate: formatUtcDateOnly(effectiveStart),
        endDate: formatUtcDateOnly(effectiveEnd),
      });
    }

    return buckets;
  }

  if (granularity === 'monthly') {
    for (
      let cursor = new Date(
        Date.UTC(rangeStart.getUTCFullYear(), rangeStart.getUTCMonth(), 1),
      );
      cursor.getTime() <= rangeEnd.getTime();
      cursor = new Date(
        Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1),
      )
    ) {
      const monthStart = cursor;
      const monthEnd = new Date(
        Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0),
      );
      const effectiveStart =
        monthStart.getTime() < rangeStart.getTime() ? rangeStart : monthStart;
      const effectiveEnd =
        monthEnd.getTime() > rangeEnd.getTime() ? rangeEnd : monthEnd;
      const key = `${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}`;

      buckets.push({
        key,
        bucket: key,
        startDate: formatUtcDateOnly(effectiveStart),
        endDate: formatUtcDateOnly(effectiveEnd),
      });
    }

    return buckets;
  }

  for (
    let year = rangeStart.getUTCFullYear();
    year <= rangeEnd.getUTCFullYear();
    year += 1
  ) {
    const yearStart = new Date(Date.UTC(year, 0, 1));
    const yearEnd = new Date(Date.UTC(year, 11, 31));
    const effectiveStart =
      yearStart.getTime() < rangeStart.getTime() ? rangeStart : yearStart;
    const effectiveEnd =
      yearEnd.getTime() > rangeEnd.getTime() ? rangeEnd : yearEnd;
    const key = String(year);

    buckets.push({
      key,
      bucket: key,
      startDate: formatUtcDateOnly(effectiveStart),
      endDate: formatUtcDateOnly(effectiveEnd),
    });
  }

  return buckets;
}
