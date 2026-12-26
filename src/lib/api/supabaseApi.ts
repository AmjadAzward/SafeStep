import { supabase } from '../supabaseClient';
import type {
  Alert,
  Area,
  BuddyCheckRequest,
  BuddyDirectoryEntry,
  Household,
  HouseholdResponse,
  PendingBuddyNomination,
  Profile,
  ResponseWithHousehold,
  SmsLogEntry,
} from '../../types/domain';
import type { CreateAlertInput, HouseholdInput, SafeStepApi } from './types';

function client() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

export const supabaseApi: SafeStepApi = {
  mode: 'supabase',

  async getSessionProfile(): Promise<Profile | null> {
    const sb = client();
    const { data: sessionData, error: sessionErr } = await sb.auth.getSession();
    if (sessionErr) throw sessionErr;
    const user = sessionData.session?.user;
    if (!user) return null;

    const { data: profile, error } = await sb
      .from('profiles')
      .select('id, role, full_name, phone')
      .eq('id', user.id)
      .single();

    if (error) throw error;
    return { ...(profile as Profile), email: user.email };
  },

  async signIn(email: string, password: string): Promise<Profile> {
    const sb = client();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const { data: profile, error: pErr } = await sb
      .from('profiles')
      .select('id, role, full_name, phone')
      .eq('id', data.user.id)
      .single();
    if (pErr) throw pErr;
    return { ...(profile as Profile), email: data.user.email };
  },

  async signUpResident({ email, password, fullName, phone }): Promise<Profile | null> {
    const sb = client();
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: phone?.trim() || null,
        },
      },
    });
    if (error) throw error;
    if (!data.user) throw new Error('Account could not be created.');

    if (!data.session) return null;

    // Public sign-up always creates a resident profile via DB trigger.
    const { data: profile } = await sb
      .from('profiles')
      .select('id, role, full_name, phone')
      .eq('id', data.user.id)
      .maybeSingle();

    return {
      id: data.user.id,
      role: (profile?.role as Profile['role']) ?? 'resident',
      full_name: profile?.full_name ?? fullName.trim(),
      phone: profile?.phone ?? phone?.trim() ?? null,
      email: data.user.email,
    };
  },

  async signOut(): Promise<void> {
    const { error } = await client().auth.signOut();
    if (error) throw error;
  },

  async listAreas(): Promise<Area[]> {
    const { data, error } = await client().from('areas').select('id, name, district').order('name');
    if (error) throw error;
    return (data ?? []) as Area[];
  },

  async listOfficerAreas(officerId: string): Promise<Area[]> {
    const sb = client();
    const { data, error } = await sb
      .from('officer_areas')
      .select('area_id, areas(id, name, district)')
      .eq('officer_id', officerId);
    if (error) throw error;

    return ((data ?? []) as Array<{ areas: Area | Area[] | null }>)
      .map((row) => (Array.isArray(row.areas) ? row.areas[0] : row.areas))
      .filter((a): a is Area => Boolean(a));
  },

  async getMyHousehold(userId: string): Promise<Household | null> {
    const { data, error } = await client()
      .from('households')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return (data as Household | null) ?? null;
  },

  async saveMyHousehold(userId: string, input: HouseholdInput, existingId?: string): Promise<Household> {
    const sb = client();
    const payload = {
      user_id: userId,
      name: input.name.trim(),
      area_id: input.area_id,
      address: input.address?.trim() || null,
      contact_phone: input.contact_phone?.trim() || null,
      language: input.language,
      has_elderly: input.has_elderly,
      has_infant: input.has_infant,
      needs_mobility_help: input.needs_mobility_help,
      buddy_household_id: input.buddy_household_id || null,
      consent_at: input.consent_at,
    };

    if (existingId) {
      const { data, error } = await sb
        .from('households')
        .update(payload)
        .eq('id', existingId)
        .select('*')
        .single();
      if (error) throw error;
      return data as Household;
    }

    const { data, error } = await sb.from('households').insert(payload).select('*').single();
    if (error) throw error;
    return data as Household;
  },

  async deleteMyHousehold(householdId: string): Promise<void> {
    const { error } = await client().from('households').delete().eq('id', householdId);
    if (error) throw error;
  },

  async listAlertsForArea(areaId: string): Promise<Alert[]> {
    const { data, error } = await client()
      .from('alerts')
      .select('*')
      .eq('area_id', areaId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Alert[];
  },

  async getMyResponse(alertId: string, householdId: string): Promise<HouseholdResponse | null> {
    const { data, error } = await client()
      .from('responses')
      .select('*')
      .eq('alert_id', alertId)
      .eq('household_id', householdId)
      .maybeSingle();
    if (error) throw error;
    return (data as HouseholdResponse | null) ?? null;
  },

  async submitResidentReply({ alertId, householdId, status, needType }): Promise<HouseholdResponse> {
    const { data, error } = await client()
      .from('responses')
      .update({
        status,
        need_type: status === 'need_help' ? needType : null,
        reported_by: 'self',
      })
      .eq('alert_id', alertId)
      .eq('household_id', householdId)
      .select('*')
      .single();
    if (error) throw error;
    return data as HouseholdResponse;
  },

  async listAreaBuddies(areaId: string): Promise<BuddyDirectoryEntry[]> {
    const { data, error } = await client().rpc('list_area_buddies', { p_area_id: areaId });
    if (error) throw error;
    return (data ?? []) as BuddyDirectoryEntry[];
  },

  async getPendingBuddyNominations(): Promise<PendingBuddyNomination[]> {
    const { data, error } = await client().rpc('get_pending_buddy_nominations');
    if (error) throw error;
    return (data ?? []) as PendingBuddyNomination[];
  },

  async respondBuddyNomination(_userId, targetHouseholdId, accept): Promise<void> {
    const { error } = await client().rpc('respond_buddy_nomination', {
      p_target_household_id: targetHouseholdId,
      p_accept: accept,
    });
    if (error) throw error;
  },

  async getBuddyCheckRequests(): Promise<BuddyCheckRequest[]> {
    const { data, error } = await client().rpc('get_buddy_check_requests');
    if (error) throw error;
    return (data ?? []) as BuddyCheckRequest[];
  },

  async submitBuddyReport({ alertId, targetHouseholdId, status, needType }): Promise<HouseholdResponse> {
    const { data, error } = await client().rpc('submit_buddy_report', {
      p_alert_id: alertId,
      p_target_household_id: targetHouseholdId,
      p_status: status,
      p_need_type: status === 'need_help' ? needType : null,
    });
    if (error) throw error;
    return data as HouseholdResponse;
  },

  async listAlertsForAreas(areaIds: string[]): Promise<Alert[]> {
    if (areaIds.length === 0) return [];
    const { data, error } = await client()
      .from('alerts')
      .select('*')
      .in('area_id', areaIds)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Alert[];
  },

  async createAlert(_officerId: string, input: CreateAlertInput): Promise<Alert> {
    const { data, error } = await client().rpc('create_alert', {
      p_area_id: input.area_id,
      p_hazard: input.hazard,
      p_level: input.level,
      p_safe_location: input.safe_location,
      p_reply_minutes: input.reply_minutes,
    });
    if (error) throw error;
    return data as Alert;
  },

  async closeAlert(alertId: string): Promise<Alert> {
    const { data, error } = await client().rpc('close_alert', { p_alert_id: alertId });
    if (error) throw error;
    return data as Alert;
  },

  async listResponsesForAlert(alertId: string): Promise<ResponseWithHousehold[]> {
    const { data, error } = await client()
      .from('responses')
      .select('*, household:households(*)')
      .eq('alert_id', alertId);
    if (error) throw error;
    return ((data ?? []) as Array<HouseholdResponse & { household: Household }>).map((row) => ({
      ...row,
      household: row.household,
    }));
  },

  async recordOfficerReply({ alertId, householdId, status, needType, notes }): Promise<HouseholdResponse> {
    const { data, error } = await client()
      .from('responses')
      .update({
        status,
        need_type: status === 'need_help' ? needType : null,
        reported_by: 'officer',
        notes: notes?.trim() || null,
      })
      .eq('alert_id', alertId)
      .eq('household_id', householdId)
      .select('*')
      .single();
    if (error) throw error;
    return data as HouseholdResponse;
  },

  async toggleFollowUp(responseId: string, followedUp: boolean): Promise<HouseholdResponse> {
    const { data, error } = await client()
      .from('responses')
      .update({ followed_up: followedUp })
      .eq('id', responseId)
      .select('*')
      .single();
    if (error) throw error;
    return data as HouseholdResponse;
  },

  async registerAssistedHousehold(officerId: string, input: HouseholdInput): Promise<Household> {
    const { data, error } = await client()
      .from('households')
      .insert({
        user_id: null,
        registered_by: officerId,
        name: input.name.trim(),
        area_id: input.area_id,
        address: input.address?.trim() || null,
        contact_phone: input.contact_phone?.trim() || null,
        language: input.language,
        has_elderly: input.has_elderly,
        has_infant: input.has_infant,
        needs_mobility_help: input.needs_mobility_help,
        consent_at: input.consent_at,
      })
      .select('*')
      .single();
    if (error) throw error;
    return data as Household;
  },

  async listHouseholdsForAreas(areaIds: string[]): Promise<Household[]> {
    if (areaIds.length === 0) return [];
    const { data, error } = await client()
      .from('households')
      .select('*')
      .in('area_id', areaIds)
      .order('name');
    if (error) throw error;
    return (data ?? []) as Household[];
  },

  async listSmsLog({ alertId, householdId }): Promise<SmsLogEntry[]> {
    let query = client()
      .from('sms_log')
      .select('id, alert_id, household_id, message, created_at, household:households(name, area:areas(name))')
      .order('created_at', { ascending: false })
      .limit(300);

    if (alertId) query = query.eq('alert_id', alertId);
    if (householdId) query = query.eq('household_id', householdId);

    const { data, error } = await query;
    if (error) throw error;

    type SmsJoinRow = {
      id: string;
      alert_id: string;
      household_id: string;
      message: string;
      created_at: string;
      household:
        | { name: string; area: { name: string } | Array<{ name: string }> | null }
        | Array<{ name: string; area: { name: string } | Array<{ name: string }> | null }>
        | null;
    };

    return ((data ?? []) as unknown as SmsJoinRow[]).map((row) => {
      const hh = Array.isArray(row.household) ? row.household[0] : row.household;
      const areaObj = hh?.area ? (Array.isArray(hh.area) ? hh.area[0] : hh.area) : null;
      return {
        id: row.id,
        alert_id: row.alert_id,
        household_id: row.household_id,
        household_name: hh?.name,
        area_name: areaObj?.name,
        message: row.message,
        created_at: row.created_at,
      };
    });
  },

  subscribeToChanges(onChange: () => void): () => void {
    const sb = client();
    const channel = sb
      .channel('safestep-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'responses' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sms_log' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'households' }, onChange)
      .subscribe();

    return () => {
      void sb.removeChannel(channel);
    };
  },
};
