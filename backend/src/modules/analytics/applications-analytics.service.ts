import { Injectable } from '@nestjs/common';
import { JobApplicationsService } from '../job-applications/job-applications.service';
import {
  JobApplication,
  JobApplicationStage,
} from '../job-applications/entities/job-application.entity';

export type AnalyticsRangeId = '30' | '90' | '180' | '365' | 'all';

const RANGE_DAYS: Record<Exclude<AnalyticsRangeId, 'all'>, number> = {
  '30': 30,
  '90': 90,
  '180': 180,
  '365': 365,
};

const FUNNEL_ORDER: JobApplicationStage[] = [
  'applied',
  'screening',
  'interview',
  'offer',
];

type KpiMetric = { value: number; deltaPct: number | null };

@Injectable()
export class ApplicationsAnalyticsService {
  constructor(private readonly applications: JobApplicationsService) {}

  parseRangeId(raw?: string): AnalyticsRangeId {
    if (raw === '90' || raw === '180' || raw === '365' || raw === 'all') {
      return raw;
    }
    return '30';
  }

  private windowFor(
    rangeId: AnalyticsRangeId,
    end: Date = new Date(),
  ): { from: Date; to: Date; previousFrom: Date; previousTo: Date } {
    const to = end;
    if (rangeId === 'all') {
      const from = new Date(0);
      return { from, to, previousFrom: from, previousTo: from };
    }
    const days = RANGE_DAYS[rangeId];
    const from = new Date(to);
    from.setUTCDate(from.getUTCDate() - days);
    const previousTo = new Date(from);
    const previousFrom = new Date(from);
    previousFrom.setUTCDate(previousFrom.getUTCDate() - days);
    return { from, to, previousFrom, previousTo };
  }

  private rate(numerator: number, denominator: number): number {
    if (denominator <= 0) return 0;
    return Math.round((numerator / denominator) * 1000) / 10;
  }

  private deltaPct(current: number, previous: number): number | null {
    if (previous === 0) return current === 0 ? 0 : null;
    return Math.round(((current - previous) / previous) * 1000) / 10;
  }

  private metricsFor(apps: JobApplication[]) {
    const n = apps.length;
    const responses = apps.filter((a) => a.firstResponseAt != null).length;
    const interviews = apps.filter(
      (a) => a.stage === 'interview' || a.stage === 'offer',
    ).length;
    const offers = apps.filter((a) => a.stage === 'offer').length;
    return {
      applicationsSent: n,
      responseRate: this.rate(responses, n),
      interviewRate: this.rate(interviews, n),
      offerRate: this.rate(offers, n),
      responses,
    };
  }

  private funnel(apps: JobApplication[]) {
    const counts: Record<string, number> = {};
    for (const stage of FUNNEL_ORDER) counts[stage] = 0;
    counts.closed = 0;

    for (const app of apps) {
      // Cumulative funnel: count apps that reached at least this stage
      const idx = FUNNEL_ORDER.indexOf(app.stage as (typeof FUNNEL_ORDER)[number]);
      if (app.stage === 'closed') {
        counts.closed += 1;
        // closed still counted as having applied
        counts.applied += 1;
        continue;
      }
      if (idx >= 0) {
        for (let i = 0; i <= idx; i++) {
          counts[FUNNEL_ORDER[i]] += 1;
        }
      } else {
        counts.applied += 1;
      }
    }

    const stages = [...FUNNEL_ORDER, 'closed' as const];
    return stages.map((stage, i) => {
      const count = counts[stage] ?? 0;
      const prev = i === 0 ? null : (counts[stages[i - 1]] ?? 0);
      const conversionFromPrevious =
        prev === null || prev === 0
          ? null
          : Math.round((count / prev) * 1000) / 10;
      return { stage, count, conversionFromPrevious };
    });
  }

  private cvPerformance(apps: JobApplication[]) {
    const map = new Map<
      string,
      { cvId: string | null; cvLabel: string; applications: number; responses: number }
    >();

    for (const app of apps) {
      const key = app.cvId ?? '__none__';
      const label =
        app.cv?.originalFileName ||
        (app.cvId ? app.cvId.slice(0, 8) : 'Unassigned CV');
      const row = map.get(key) ?? {
        cvId: app.cvId,
        cvLabel: label,
        applications: 0,
        responses: 0,
      };
      row.applications += 1;
      if (app.firstResponseAt) row.responses += 1;
      map.set(key, row);
    }

    const rows = Array.from(map.values()).map((r) => ({
      ...r,
      responseRate: this.rate(r.responses, r.applications),
      isBest: false,
    }));

    let bestIdx = -1;
    let bestRate = -1;
    rows.forEach((r, i) => {
      if (r.applications > 0 && r.responseRate > bestRate) {
        bestRate = r.responseRate;
        bestIdx = i;
      }
    });
    if (bestIdx >= 0) rows[bestIdx].isBest = true;

    return rows.sort((a, b) => b.responseRate - a.responseRate);
  }

  private responseTime(apps: JobApplication[]) {
    const withResponse = apps.filter((a) => a.firstResponseAt);
    if (withResponse.length === 0) {
      return { avgDaysToFirstResponse: null as number | null, insightKey: null as string | null };
    }
    const days = withResponse.map((a) => {
      const ms =
        new Date(a.firstResponseAt!).getTime() -
        new Date(a.appliedAt).getTime();
      return Math.max(0, ms / (1000 * 60 * 60 * 24));
    });
    const avg =
      Math.round((days.reduce((s, d) => s + d, 0) / days.length) * 10) / 10;
    const insightKey =
      apps.length >= 5 ? 'analyticsDash.insight.responseSample' : null;
    return { avgDaysToFirstResponse: avg, insightKey };
  }

  private velocity(apps: JobApplication[], to: Date) {
    const sparkline: number[] = [];
    for (let w = 7; w >= 0; w--) {
      const weekEnd = new Date(to);
      weekEnd.setUTCDate(weekEnd.getUTCDate() - w * 7);
      const weekStart = new Date(weekEnd);
      weekStart.setUTCDate(weekStart.getUTCDate() - 7);
      const count = apps.filter((a) => {
        const t = new Date(a.appliedAt).getTime();
        return t >= weekStart.getTime() && t < weekEnd.getTime();
      }).length;
      sparkline.push(count);
    }
    const sum = sparkline.reduce((s, n) => s + n, 0);
    const avgPerWeek = Math.round((sum / sparkline.length) * 10) / 10;
    return { avgPerWeek, sparkline };
  }

  async getSummary(userId: string, rangeRaw?: string) {
    const rangeId = this.parseRangeId(rangeRaw);
    const { from, to, previousFrom, previousTo } = this.windowFor(rangeId);

    const [current, previous] = await Promise.all([
      this.applications.findInRange(userId, from, to),
      rangeId === 'all'
        ? Promise.resolve([] as JobApplication[])
        : this.applications.findInRange(userId, previousFrom, previousTo),
    ]);

    // Velocity needs ~8 weeks — widen fetch for sparkline when range is short
    const velocityFrom = new Date(to);
    velocityFrom.setUTCDate(velocityFrom.getUTCDate() - 56);
    const velocityApps =
      from.getTime() <= velocityFrom.getTime()
        ? current
        : await this.applications.findInRange(userId, velocityFrom, to);

    const cur = this.metricsFor(current);
    const prev = this.metricsFor(previous);

    const kpis: Record<string, KpiMetric> = {
      applicationsSent: {
        value: cur.applicationsSent,
        deltaPct:
          rangeId === 'all'
            ? null
            : this.deltaPct(cur.applicationsSent, prev.applicationsSent),
      },
      responseRate: {
        value: cur.responseRate,
        deltaPct:
          rangeId === 'all'
            ? null
            : this.deltaPct(cur.responseRate, prev.responseRate),
      },
      interviewRate: {
        value: cur.interviewRate,
        deltaPct:
          rangeId === 'all'
            ? null
            : this.deltaPct(cur.interviewRate, prev.interviewRate),
      },
      offerRate: {
        value: cur.offerRate,
        deltaPct:
          rangeId === 'all'
            ? null
            : this.deltaPct(cur.offerRate, prev.offerRate),
      },
    };

    const totalInRange = current.length;

    return {
      range: {
        id: rangeId,
        from: from.toISOString(),
        to: to.toISOString(),
        previousFrom: previousFrom.toISOString(),
        previousTo: previousTo.toISOString(),
      },
      kpis,
      funnel: this.funnel(current),
      cvPerformance: this.cvPerformance(current),
      responseTime: this.responseTime(current),
      velocity: this.velocity(velocityApps, to),
      meta: {
        totalInRange,
        insufficient: totalInRange >= 1 && totalInRange <= 5,
      },
    };
  }

  async exportCsv(userId: string, rangeRaw?: string): Promise<string> {
    const rangeId = this.parseRangeId(rangeRaw);
    const { from, to } = this.windowFor(rangeId);
    const apps = await this.applications.findInRange(userId, from, to);
    const header = [
      'id',
      'title',
      'company',
      'stage',
      'appliedAt',
      'firstResponseAt',
      'offerAt',
      'closedAt',
      'cvId',
      'jobDescriptionId',
      'source',
    ].join(',');
    const escape = (v: string | null | undefined) => {
      const s = v ?? '';
      if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
      return s;
    };
    const rows = apps.map((a) =>
      [
        a.id,
        escape(a.title),
        escape(a.company),
        a.stage,
        a.appliedAt?.toISOString?.() ?? a.appliedAt,
        a.firstResponseAt?.toISOString?.() ?? '',
        a.offerAt?.toISOString?.() ?? '',
        a.closedAt?.toISOString?.() ?? '',
        a.cvId ?? '',
        a.jobDescriptionId ?? '',
        a.source ?? '',
      ].join(','),
    );
    return [header, ...rows].join('\n');
  }
}
