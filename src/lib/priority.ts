import type {
  Alert,
  AlertLevel,
  AlertSummaryStats,
  Household,
  HouseholdResponse,
  RankedHouseholdItem,
} from '../types/domain';

const LEVEL_POINTS: Record<AlertLevel, number> = {
  high: 30,
  medium: 20,
  low: 10,
};

const LEVEL_LABEL: Record<AlertLevel, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

/**
 * Pure priority scoring function per Skills.md spec:
 * - need_help: 100
 * - none: 50
 * - safe: 0 (always listed after all others)
 * - level: high 30, medium 20, low 10
 * - needs_mobility_help: 20
 * - has_elderly: 10
 * - has_infant: 10
 * - need_type === 'medical': 20
 */
export function calculatePriority(
  response: Pick<HouseholdResponse, 'status' | 'need_type'>,
  household: Pick<Household, 'needs_mobility_help' | 'has_elderly' | 'has_infant'>,
  alertLevel: AlertLevel,
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  if (response.status === 'need_help') {
    score += 100;
    reasons.push('Needs help');
  } else if (response.status === 'none') {
    score += 50;
    reasons.push('No response');
  } else {
    reasons.push('Safe');
  }

  score += LEVEL_POINTS[alertLevel];
  reasons.push(LEVEL_LABEL[alertLevel]);

  if (household.needs_mobility_help) {
    score += 20;
    reasons.push('Mobility help');
  }

  if (household.has_elderly) {
    score += 10;
    reasons.push('Elderly');
  }

  if (household.has_infant) {
    score += 10;
    reasons.push('Infant');
  }

  if (response.status === 'need_help' && response.need_type === 'medical') {
    score += 20;
    reasons.push('Medical');
  }

  return { score, reasons };
}

/**
 * Ranks all household responses for an alert.
 * - All `safe` households are listed after all non-`safe` households.
 * - Within each group, higher score comes first.
 * - Ties are broken by oldest `updated_at`.
 */
export function rankResponses(
  responses: Array<{ response: HouseholdResponse; household: Household }>,
  alertLevel: AlertLevel,
): RankedHouseholdItem[] {
  return responses
    .map(({ response, household }) => {
      const { score, reasons } = calculatePriority(response, household, alertLevel);
      return { response, household, score, reasons };
    })
    .sort((a, b) => {
      const aSafe = a.response.status === 'safe' ? 1 : 0;
      const bSafe = b.response.status === 'safe' ? 1 : 0;
      if (aSafe !== bSafe) return aSafe - bSafe;

      if (b.score !== a.score) return b.score - a.score;

      const aTime = Date.parse(a.response.updated_at);
      const bTime = Date.parse(b.response.updated_at);
      if (aTime !== bTime) return aTime - bTime;

      return a.household.name.localeCompare(b.household.name);
    });
}

/**
 * Computes summary metrics for an alert (especially closed alert summary view).
 */
export function computeAlertSummary(
  alert: Pick<Alert, 'created_at'>,
  responses: HouseholdResponse[],
): AlertSummaryStats {
  const total = responses.length;
  let safeCount = 0;
  let needHelpCount = 0;
  let noResponseCount = 0;
  let buddyReportsCount = 0;
  let officerReportsCount = 0;
  let neverReachedCount = 0;
  const replyDurations: number[] = [];

  const alertStartMs = Date.parse(alert.created_at);

  for (const r of responses) {
    if (r.status === 'safe') safeCount += 1;
    else if (r.status === 'need_help') needHelpCount += 1;
    else noResponseCount += 1;

    if (r.reported_by === 'buddy' && r.status !== 'none') buddyReportsCount += 1;
    if (r.reported_by === 'officer' && r.status !== 'none') officerReportsCount += 1;

    if (r.status === 'none' && r.first_replied_at === null) {
      neverReachedCount += 1;
    }

    if (r.first_replied_at) {
      const diffMins = Math.max(0, (Date.parse(r.first_replied_at) - alertStartMs) / 60000);
      if (Number.isFinite(diffMins)) {
        replyDurations.push(diffMins);
      }
    }
  }

  const accountedCount = safeCount + needHelpCount;
  const accountedPercent = total === 0 ? 0 : Math.round((accountedCount / total) * 100);

  let medianReplyMinutes: number | null = null;
  if (replyDurations.length > 0) {
    replyDurations.sort((a, b) => a - b);
    const mid = Math.floor(replyDurations.length / 2);
    if (replyDurations.length % 2 === 1) {
      medianReplyMinutes = Number((replyDurations[mid] ?? 0).toFixed(1));
    } else {
      const low = replyDurations[mid - 1] ?? 0;
      const high = replyDurations[mid] ?? 0;
      medianReplyMinutes = Number(((low + high) / 2).toFixed(1));
    }
  }

  return {
    total,
    accountedCount,
    accountedPercent,
    safeCount,
    needHelpCount,
    noResponseCount,
    buddyReportsCount,
    officerReportsCount,
    neverReachedCount,
    medianReplyMinutes,
  };
}
