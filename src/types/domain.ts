export type UserRole = 'resident' | 'officer';
export type AppLanguage = 'en' | 'si' | 'ta';
export type HazardType = 'flood' | 'landslide';
export type AlertLevel = 'high' | 'medium' | 'low';
export type AlertStatus = 'open' | 'closed';
export type ResponseStatus = 'none' | 'safe' | 'need_help';
export type ReportSource = 'self' | 'buddy' | 'officer';
export type NeedType = 'medical' | 'transport' | 'supplies';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string | null;
  email?: string;
}

export interface Area {
  id: string;
  name: string;
  district: string;
}

export interface Household {
  id: string;
  user_id: string | null;
  registered_by: string | null;
  area_id: string;
  name: string;
  address: string | null;
  contact_phone: string | null;
  language: AppLanguage;
  has_elderly: boolean;
  has_infant: boolean;
  needs_mobility_help: boolean;
  buddy_household_id: string | null;
  buddy_accepted_at: string | null;
  consent_at: string;
  created_at: string;
  updated_at: string;
}

export interface Alert {
  id: string;
  area_id: string;
  hazard: HazardType;
  level: AlertLevel;
  safe_location: string;
  status: AlertStatus;
  reply_minutes: number;
  created_by: string;
  created_at: string;
  closed_at: string | null;
}

export interface HouseholdResponse {
  id: string;
  alert_id: string;
  household_id: string;
  status: ResponseStatus;
  reported_by: ReportSource;
  need_type: NeedType | null;
  first_replied_at: string | null;
  followed_up: boolean;
  notes: string | null;
  updated_at: string;
}

export interface SmsLogEntry {
  id: string;
  alert_id: string;
  household_id: string;
  household_name?: string;
  area_name?: string;
  message: string;
  created_at: string;
}

export interface BuddyDirectoryEntry {
  id: string;
  name: string;
}

export interface PendingBuddyNomination {
  household_id: string;
  household_name: string;
}

export interface BuddyCheckRequest {
  alert_id: string;
  household_id: string;
  household_name: string;
  hazard: HazardType;
  level: AlertLevel;
  safe_location: string;
  reply_minutes: number;
  alert_created_at: string;
}

export interface ResponseWithHousehold extends HouseholdResponse {
  household: Household;
}

export interface RankedHouseholdItem {
  response: HouseholdResponse;
  household: Household;
  score: number;
  reasons: string[];
}

export interface AlertSummaryStats {
  total: number;
  accountedCount: number;
  accountedPercent: number;
  safeCount: number;
  needHelpCount: number;
  noResponseCount: number;
  buddyReportsCount: number;
  officerReportsCount: number;
  neverReachedCount: number;
  medianReplyMinutes: number | null;
}

export interface PendingReply {
  alertId: string;
  householdId: string;
  status: Exclude<ResponseStatus, 'none'>;
  needType: NeedType | null;
  queuedAt: string;
  attempts: number;
  lastError: string | null;
}
