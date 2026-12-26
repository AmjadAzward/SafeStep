import { beforeEach, describe, expect, it } from 'vitest';
import { demoApi, resetDemoDatabase } from './demoApi';

describe('demoApi end-to-end rules & privacy', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetDemoDatabase();
  });

  it('seeds 3 fictional areas, 1 officer, and exactly 200 fictional households', async () => {
    const officer = await demoApi.signIn('officer@safestep.demo', 'SafeStep2026!');
    expect(officer.role).toBe('officer');

    const areas = await demoApi.listOfficerAreas(officer.id);
    expect(areas).toHaveLength(3);

    const households = await demoApi.listHouseholdsForAreas(areas.map((a) => a.id));
    expect(households).toHaveLength(200);
  });

  it('prevents public sign-up from creating an officer', async () => {
    const newResident = await demoApi.signUpResident({
      email: 'newcomer@example.com',
      password: 'Password123!',
      fullName: 'Test Resident',
    });
    expect(newResident?.role).toBe('resident');
  });

  it('prevents residents from creating alerts', async () => {
    const resident = await demoApi.signIn('resident@safestep.demo', 'SafeStep2026!');
    await expect(
      demoApi.createAlert(resident.id, {
        area_id: 'area-kalu',
        hazard: 'flood',
        level: 'high',
        safe_location: 'Test Hall',
        reply_minutes: 15,
      }),
    ).rejects.toThrow(/Not authorized/i);
  });

  it('returns ONLY minimal household name in buddy check requests and allows own reply to override', async () => {
    // 1. Buddy (Silva Family) sees silent Perera Family after reply window elapsed
    const buddy = await demoApi.signIn('buddy@safestep.demo', 'SafeStep2026!');
    const requests = await demoApi.getBuddyCheckRequests(buddy.id);
    expect(requests.length).toBeGreaterThanOrEqual(1);
    const pereraReq = requests.find((r) => r.household_name === 'Perera Family')!;
    expect(pereraReq).toBeDefined();
    // Privacy check: no phone, address, or vulnerability flags exposed
    expect('contact_phone' in pereraReq).toBe(false);
    expect('has_elderly' in pereraReq).toBe(false);
    expect('needs_mobility_help' in pereraReq).toBe(false);

    // 2. Buddy reports need_help
    const buddyReport = await demoApi.submitBuddyReport({
      userId: buddy.id,
      alertId: pereraReq.alert_id,
      targetHouseholdId: pereraReq.household_id,
      status: 'need_help',
      needType: null,
    });
    expect(buddyReport.reported_by).toBe('buddy');
    expect(buddyReport.status).toBe('need_help');

    // 3. Resident (Perera Family) overrides buddy report with their own reply
    await demoApi.signIn('resident@safestep.demo', 'SafeStep2026!');
    const ownReply = await demoApi.submitResidentReply({
      alertId: pereraReq.alert_id,
      householdId: pereraReq.household_id,
      status: 'safe',
      needType: null,
    });
    expect(ownReply.reported_by).toBe('self');
    expect(ownReply.status).toBe('safe');
  });

  it('atomically creates responses and localized sms_log entries on createAlert', async () => {
    const officer = await demoApi.signIn('officer@safestep.demo', 'SafeStep2026!');
    const households = await demoApi.listHouseholdsForAreas(['area-gintota']);
    const alert = await demoApi.createAlert(officer.id, {
      area_id: 'area-gintota',
      hazard: 'flood',
      level: 'medium',
      safe_location: 'Gintota High School',
      reply_minutes: 20,
    });

    const responses = await demoApi.listResponsesForAlert(alert.id);
    const smsEntries = await demoApi.listSmsLog({ alertId: alert.id });

    expect(responses).toHaveLength(households.length);
    expect(smsEntries).toHaveLength(households.length);
    expect(responses.every((r) => r.status === 'none')).toBe(true);
  });
});
