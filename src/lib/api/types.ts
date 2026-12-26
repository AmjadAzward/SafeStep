import type {
  Alert,
  AlertLevel,
  AppLanguage,
  Area,
  BuddyCheckRequest,
  BuddyDirectoryEntry,
  HazardType,
  Household,
  HouseholdResponse,
  NeedType,
  PendingBuddyNomination,
  Profile,
  ResponseStatus,
  ResponseWithHousehold,
  SmsLogEntry,
} from '../../types/domain';

export interface HouseholdInput {
  name: string;
  area_id: string;
  address?: string | null;
  contact_phone?: string | null;
  language: AppLanguage;
  has_elderly: boolean;
  has_infant: boolean;
  needs_mobility_help: boolean;
  buddy_household_id?: string | null;
  consent_at: string;
}

export interface CreateAlertInput {
  area_id: string;
  hazard: HazardType;
  level: AlertLevel;
  safe_location: string;
  reply_minutes: number;
}

export interface SafeStepApi {
  readonly mode: 'supabase' | 'demo';

  // Auth
  getSessionProfile(): Promise<Profile | null>;
  signIn(email: string, password: string): Promise<Profile>;
  signUpResident(input: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }): Promise<Profile | null>;
  signOut(): Promise<void>;

  // Reference data
  listAreas(): Promise<Area[]>;
  listOfficerAreas(officerId: string): Promise<Area[]>;

  // Resident household
  getMyHousehold(userId: string): Promise<Household | null>;
  saveMyHousehold(userId: string, input: HouseholdInput, existingId?: string): Promise<Household>;
  deleteMyHousehold(householdId: string): Promise<void>;

  // Alerts & responses (resident)
  listAlertsForArea(areaId: string): Promise<Alert[]>;
  getMyResponse(alertId: string, householdId: string): Promise<HouseholdResponse | null>;
  submitResidentReply(input: {
    alertId: string;
    householdId: string;
    status: Exclude<ResponseStatus, 'none'>;
    needType: NeedType | null;
  }): Promise<HouseholdResponse>;

  // Buddy check
  listAreaBuddies(areaId: string, excludeHouseholdId?: string): Promise<BuddyDirectoryEntry[]>;
  getPendingBuddyNominations(userId: string): Promise<PendingBuddyNomination[]>;
  respondBuddyNomination(userId: string, targetHouseholdId: string, accept: boolean): Promise<void>;
  getBuddyCheckRequests(userId: string): Promise<BuddyCheckRequest[]>;
  submitBuddyReport(input: {
    userId: string;
    alertId: string;
    targetHouseholdId: string;
    status: Exclude<ResponseStatus, 'none'>;
    needType: NeedType | null;
  }): Promise<HouseholdResponse>;

  // Officer operations
  listAlertsForAreas(areaIds: string[]): Promise<Alert[]>;
  createAlert(officerId: string, input: CreateAlertInput): Promise<Alert>;
  closeAlert(alertId: string): Promise<Alert>;
  listResponsesForAlert(alertId: string): Promise<ResponseWithHousehold[]>;
  recordOfficerReply(input: {
    alertId: string;
    householdId: string;
    status: Exclude<ResponseStatus, 'none'>;
    needType: NeedType | null;
    notes?: string;
  }): Promise<HouseholdResponse>;
  toggleFollowUp(responseId: string, followedUp: boolean): Promise<HouseholdResponse>;
  registerAssistedHousehold(officerId: string, input: HouseholdInput): Promise<Household>;
  listHouseholdsForAreas(areaIds: string[]): Promise<Household[]>;

  // SMS Log
  listSmsLog(options: { areaIds?: string[]; alertId?: string; householdId?: string }): Promise<SmsLogEntry[]>;

  // Realtime subscription
  subscribeToChanges(onChange: () => void): () => void;
}
