import { describe, expect, it } from 'vitest';
import { calculatePriority, computeAlertSummary, rankResponses } from './priority';
import type { Household, HouseholdResponse } from '../types/domain';

function makeHousehold(overrides: Partial<Household> = {}): Household {
  return {
    id: overrides.id ?? 'h1',
    user_id: overrides.user_id ?? 'u1',
    registered_by: null,
    area_id: 'a1',
    name: overrides.name ?? 'Test Household',
    address: null,
    contact_phone: null,
    language: 'en',
    has_elderly: false,
    has_infant: false,
    needs_mobility_help: false,
    buddy_household_id: null,
    buddy_accepted_at: null,
    consent_at: '2026-12-25T00:00:00Z',
    created_at: '2026-12-25T00:00:00Z',
    updated_at: '2026-12-25T00:00:00Z',
    ...overrides,
  };
}

function makeResponse(overrides: Partial<HouseholdResponse> = {}): HouseholdResponse {
  return {
    id: overrides.id ?? 'r1',
    alert_id: 'al1',
    household_id: overrides.household_id ?? 'h1',
    status: 'none',
    reported_by: 'self',
    need_type: null,
    first_replied_at: null,
    followed_up: false,
    notes: null,
    updated_at: '2026-12-25T01:00:00Z',
    ...overrides,
  };
}

describe('calculatePriority', () => {
  it('scores need_help + high + mobility + elderly + infant + medical correctly', () => {
    const result = calculatePriority(
      { status: 'need_help', need_type: 'medical' },
      { needs_mobility_help: true, has_elderly: true, has_infant: true },
      'high',
    );
    // 100 + 30 + 20 + 10 + 10 + 20 = 190
    expect(result.score).toBe(190);
    expect(result.reasons).toEqual([
      'Needs help',
      'High',
      'Mobility help',
      'Elderly',
      'Infant',
      'Medical',
    ]);
  });

  it('scores no response + high + elderly as 90 with clear reasons', () => {
    const result = calculatePriority(
      { status: 'none', need_type: null },
      { needs_mobility_help: false, has_elderly: true, has_infant: false },
      'high',
    );
    // 50 + 30 + 10 = 90
    expect(result.score).toBe(90);
    expect(result.reasons).toEqual(['No response', 'High', 'Elderly']);
  });

  it('does not add medical bonus if status is not need_help', () => {
    const result = calculatePriority(
      { status: 'safe', need_type: 'medical' },
      { needs_mobility_help: false, has_elderly: false, has_infant: false },
      'low',
    );
    expect(result.score).toBe(10);
  });
});

describe('rankResponses', () => {
  it('always places safe households after all non-safe households even with high vulnerabilities', () => {
    const safeHighRisk = {
      household: makeHousehold({
        id: 'h-safe',
        name: 'Safe Vulnerable',
        needs_mobility_help: true,
        has_elderly: true,
        has_infant: true,
      }),
      response: makeResponse({ household_id: 'h-safe', status: 'safe' }),
    };

    const noResponseLowRisk = {
      household: makeHousehold({ id: 'h-none', name: 'Silent Household' }),
      response: makeResponse({ household_id: 'h-none', status: 'none' }),
    };

    const needHelp = {
      household: makeHousehold({ id: 'h-help', name: 'Needs Help' }),
      response: makeResponse({
        household_id: 'h-help',
        status: 'need_help',
        need_type: 'supplies',
      }),
    };

    const ranked = rankResponses([safeHighRisk, noResponseLowRisk, needHelp], 'high');
    expect(ranked.map((r) => r.household.id)).toEqual(['h-help', 'h-none', 'h-safe']);
  });

  it('breaks ties by oldest updated_at first', () => {
    const newer = {
      household: makeHousehold({ id: 'h-new', name: 'Newer Reply' }),
      response: makeResponse({
        household_id: 'h-new',
        status: 'none',
        updated_at: '2026-12-25T01:10:00Z',
      }),
    };

    const older = {
      household: makeHousehold({ id: 'h-old', name: 'Older Reply' }),
      response: makeResponse({
        household_id: 'h-old',
        status: 'none',
        updated_at: '2026-12-25T01:02:00Z',
      }),
    };

    const ranked = rankResponses([newer, older], 'medium');
    expect(ranked.map((r) => r.household.id)).toEqual(['h-old', 'h-new']);
  });
});

describe('computeAlertSummary', () => {
  it('computes accountable percentage, buddy reports, never reached, and median reply time', () => {
    const alert = { created_at: '2026-12-25T01:00:00Z' };
    const responses: HouseholdResponse[] = [
      makeResponse({
        id: 'r1',
        household_id: 'h1',
        status: 'safe',
        reported_by: 'self',
        first_replied_at: '2026-12-25T01:04:00Z', // 4 min
      }),
      makeResponse({
        id: 'r2',
        household_id: 'h2',
        status: 'need_help',
        reported_by: 'buddy',
        need_type: 'medical',
        first_replied_at: '2026-12-25T01:10:00Z', // 10 min
      }),
      makeResponse({
        id: 'r3',
        household_id: 'h3',
        status: 'safe',
        reported_by: 'officer',
        first_replied_at: '2026-12-25T01:16:00Z', // 16 min
      }),
      makeResponse({
        id: 'r4',
        household_id: 'h4',
        status: 'none',
        reported_by: 'self',
        first_replied_at: null,
      }),
    ];

    const summary = computeAlertSummary(alert, responses);
    expect(summary.total).toBe(4);
    expect(summary.accountedCount).toBe(3);
    expect(summary.accountedPercent).toBe(75);
    expect(summary.safeCount).toBe(2);
    expect(summary.needHelpCount).toBe(1);
    expect(summary.noResponseCount).toBe(1);
    expect(summary.buddyReportsCount).toBe(1);
    expect(summary.officerReportsCount).toBe(1);
    expect(summary.neverReachedCount).toBe(1);
    expect(summary.medianReplyMinutes).toBe(10);
  });
});
