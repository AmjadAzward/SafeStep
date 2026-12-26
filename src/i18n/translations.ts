import type { AlertLevel, AppLanguage, HazardType } from '../types/domain';

export interface Translations {
  langName: string;
  disclaimer: string;
  appTagline: string;
  brandSubtitle: string;
  signIn: string;
  signUp: string;
  signUpTab: string;
  signOut: string;
  dismiss: string;
  signedIn: string;
  registered: string;
  verifyEmail: string;
  signOutPrompt: string;
  signedOut: string;
  resetPrompt: string;
  actionFailed: string;
  deletedNotice: string;
  followUpReopened: string;
  dispatchPrompt: string;
  copyFailed: string;
  email: string;
  password: string;
  passwordPlaceholder: string;
  fullName: string;
  phoneOptional: string;

  // Auth page
  authWelcomeTitle: string;
  authWelcomeSubtitle: string;
  authSignupTitle: string;
  authSignupSubtitle: string;
  authSecurityNote: string;
  authPlatformLabel: string;
  authHeroTitle: string;
  authHeroBody: string;
  authPreviewQueueTitle: string;
  authPreviewSynced: string;
  authPreviewNeedHelp: string;
  authPreviewNeedHelpSub: string;
  authPreviewNoResponse: string;
  authPreviewNoResponseSub: string;
  authPreviewSafe: string;
  authPreviewSafeSub: string;
  authPreviewLast: string;
  authFeatureBuddyTitle: string;
  authFeatureBuddyBody: string;
  authFeatureOfflineTitle: string;
  authFeatureOfflineBody: string;
  authQuickAccess: string;
  authShowPassword: string;
  authHidePassword: string;

  // Shell / Sidebar / Header
  workspaceLabel: string;
  preferencesLabel: string;
  officerConsole: string;
  residentPortal: string;
  pageResidentAlerts: string;
  pageCommandDashboard: string;
  pageSmsDispatchLog: string;
  syncedLabel: string;
  offlineTestOn: string;
  connectionLive: string;
  resetData: string;
  dataResetDone: string;

  // Resident Home
  activeAlertHeading: string;
  safetyStatusHeading: string;
  completeProfileTitle: string;
  completeProfileBody: string;
  registerHouseholdBtn: string;
  noActiveAlertTitle: string;
  noActiveAlertBody: string;
  alertTitle: (hazard: HazardType, level: AlertLevel) => string;
  actionMessage: (hazard: HazardType, level: AlertLevel, safeLocation: string) => string;
  actionSteps: (hazard: HazardType, level: AlertLevel, safeLocation: string) => string[];
  recommendedStepsLabel: string;
  safeLocationLabel: string;
  replyWithin: (minutes: number) => string;
  timeLeftShort: (minutes: number) => string;
  timeLeftFull: (minutes: number) => string;
  timeOverdueShort: (minutes: number) => string;
  timeOverdueFull: (minutes: number) => string;
  dueLabel: string;
  elapsedTime: string;
  iAmSafe: string;
  iNeedHelp: string;
  changeReply: string;
  currentStatusLabel: string;
  statusNone: string;
  statusSafe: string;
  statusNeedHelp: string;
  reportedBySelf: string;
  reportedByBuddy: string;
  reportedByOfficer: string;
  helpTypeTitle: string;
  helpTypeSubtitle: string;
  needMedical: string;
  needTransport: string;
  needSupplies: string;
  hintPriority20: string;
  hintEvacuation: string;
  hintEssentials: string;
  sendNeedHelpNow: string;
  cancel: string;
  sending: string;
  replySavedLocallyTitle: string;
  replySavedLocallyBody: string;
  queuedLabel: string;
  attemptLabel: string;
  retryNow: string;
  sendFailedTitle: string;
  sendFailedBody: string;
  replyUpdatedBanner: string;
  editShort: string;
  noExtraNeeds: string;

  // Buddy Check
  buddySectionTitle: string;
  buddySafetyNotice: string;
  buddyPendingNominationsTitle: string;
  buddyInvitedYou: (name: string) => string;
  buddyAccept: string;
  buddyDecline: string;
  buddyAcceptedNotice: string;
  buddyDeclinedNotice: string;
  buddyCheckTitle: string;
  buddyCheckShort: (minutes: number) => string;
  buddyCheckBody: (name: string) => string;
  buddyReportSafe: string;
  buddyReportHelp: string;
  buddyReportRecorded: (name: string) => string;
  buddyNoRequests: string;
  buddySourceBadge: string;
  officerSourceBadge: string;

  // Household Page
  registrationTitle: string;
  registrationSubtitle: string;
  yourHouseholdFallback: string;
  selectAreaFallback: string;
  priorityBonusLabel: string;
  ptsShort: string;
  householdPrivacyNote: string;
  dangerZoneTitle: string;
  dangerZoneBody: string;
  identitySectionTitle: string;
  identitySectionSubtitle: string;
  householdName: string;
  areaLabel: string;
  addressLabel: string;
  preferredLanguage: string;
  supportNeedsTitle: string;
  supportNeedsSubtitle: string;
  hasElderly: string;
  hasInfant: string;
  needsMobilityHelp: string;
  buddyNominationLabel: string;
  buddyNominationNone: string;
  buddyNominationHint: string;
  buddyAcceptedBadge: string;
  buddyPendingBadge: string;
  consentText: string;
  consentRequiredError: string;
  saveHousehold: string;
  householdSavedNotice: string;
  deleteHousehold: string;
  deleteConfirmTitle: string;
  deleteConfirmBody: string;
  keepRecord: string;
  confirmDelete: string;

  // Hazards & Levels
  hazardFlood: string;
  hazardLandslide: string;
  levelHigh: string;
  levelMedium: string;
  levelLow: string;

  // Nav
  navHome: string;
  navHousehold: string;
  navSmsLog: string;
  navOfficer: string;
  simulateOfflineLabel: string;
  onlineStatus: string;
  offlineStatus: string;
  loading: string;
  recentClosedTitle: string;

  // Officer Dashboard
  officerTitle: string;
  liveLabel: string;
  noAssignedAreas: string;
  disclaimerNoteShort: string;
  assistedRegisterBtn: string;
  issueAlertBtn: string;
  issueFirstAlertBtn: string;
  noAlertsTitle: string;
  noAlertsBody: string;
  statusOpen: string;
  statusClosed: string;
  kpiNeedHelp: string;
  kpiNeedHelpSub: (pct: number) => string;
  kpiNoResponse: string;
  kpiNoResponseSub: (pct: number) => string;
  kpiSafe: string;
  kpiSafeSub: (pct: number) => string;
  kpiAccounted: string;
  windowShort: (minutes: number) => string;
  closeAlertBtn: string;
  closedSummaryBadge: string;
  closedSummaryTitle: string;
  closedAtLabel: string;
  medianReplyLabel: string;
  buddyReportsLabel: string;
  neverReachedLabel: string;
  filterAll: string;
  filterSilent: string;
  filterBuddy: string;
  searchHouseholdsPlaceholder: string;
  noMatchesFilter: string;
  clearFilters: string;
  colRank: string;
  colScore: string;
  colHousehold: string;
  colStatus: string;
  colReasons: string;
  colUpdated: string;
  colActions: string;
  followedUpLabel: string;
  actionReply: string;
  actionRecordReply: string;
  actionFollowUp: string;
  actionDone: string;
  loadMoreBtn: (count: number) => string;
  closeModalTitle: string;
  closeModalBody: string;
  keepOpenBtn: string;
  closingLabel: string;
  closeAlertConfirmBtn: string;
  alertIssuedToast: string;
  alertClosedToast: string;
  officerReplySavedToast: string;
  assistedRegSavedToast: string;

  // Create Alert Modal
  createAlertTitle: string;
  createAlertSubtitle: string;
  quickTemplatesLabel: string;
  tplFloodHighTitle: string;
  tplFloodHighDesc: string;
  tplFloodMedTitle: string;
  tplFloodMedDesc: string;
  tplLandslideHighTitle: string;
  tplLandslideHighDesc: string;
  tplAdvisoryTitle: string;
  tplAdvisoryDesc: string;
  hazardTypeLabel: string;
  alertLevelLabel: string;
  safeLocationInputLabel: string;
  replyWindowInputLabel: string;
  dispatchingLabel: string;
  dispatchAlertBtn: string;

  // Officer Reply Modal
  recordReplyTitle: string;
  helpTypeOptionalLabel: string;
  notSpecifiedOption: string;
  officerNoteLabel: string;
  officerNotePlaceholder: string;
  saveReplyBtn: string;
  savingLabel: string;

  // Assisted Registration Modal
  assistedRegTitle: string;
  assistedRegSubtitle: string;
  assistedElderlyShort: string;
  assistedInfantShort: string;
  assistedMobilityShort: string;
  assistedConsentText: string;
  assistedConsentError: string;

  // SMS Log Page
  smsLogTitle: string;
  smsLogSubtitle: string;
  smsSearchPlaceholder: string;
  smsMessageCount: (count: number) => string;
  smsEmptyTitle: string;
  smsEmptyOfficer: string;
  smsEmptyResident: string;
  smsHandsetTitle: string;
  smsAlertHeader: string;
  smsToPrefix: string;
  smsSimulatedTag: string;
  copyBtn: string;
  copiedBtn: string;
  langEnglish: string;
  langSinhala: string;
  langTamil: string;
}

const en: Translations = {
  langName: 'English',
  disclaimer: 'Simulated alert, not an official warning',
  appTagline: 'Clear actions for households. Live accountability for officers.',
  brandSubtitle: 'Community Alert & Accountability',
  signIn: 'Sign in',
  signUp: 'Create resident account',
  signUpTab: 'Sign up',
  signOut: 'Sign out',
  dismiss: 'Dismiss',
  signedIn: 'Signed in successfully.',
  registered: 'Account created. You’re signed in.',
  verifyEmail: 'Check your email for a confirmation link before signing in.',
  signOutPrompt: 'Sign out of SafeStep? Unsaved changes will be lost.',
  signedOut: 'You’ve signed out.',
  resetPrompt: 'Replace all demo data in this browser? This removes your changes and any accounts you created.',
  actionFailed: 'Could not complete this action. Please try again.',
  deletedNotice: 'Household record deleted.',
  followUpReopened: 'Follow-up reopened.',
  dispatchPrompt: 'Send this simulated alert to all households in this area?',
  copyFailed: 'Could not copy the message.',
  email: 'Email address',
  password: 'Password',
  passwordPlaceholder: 'Minimum 6 characters',
  fullName: 'Your full name',
  phoneOptional: 'Phone number (optional)',

  authWelcomeTitle: 'Sign in to SafeStep',
  authWelcomeSubtitle: 'Check local alerts or manage household responses.',
  authSignupTitle: 'Create resident account',
  authSignupSubtitle: 'Register once to receive alerts and protect your household.',
  authSecurityNote: 'Sign up as a resident. Officers sign in with an assigned account.',
  authPlatformLabel: 'SafeStep Platform',
  authHeroTitle: 'Know who’s safe. See who needs help.',
  authHeroBody:
    'Practice responding to floods and landslides. Households can check in or request help, and officers can see who still needs a call.',
  authPreviewQueueTitle: 'Live Priority Queue',
  authPreviewSynced: 'Synced',
  authPreviewNeedHelp: 'Need help · Medical · Elderly',
  authPreviewNeedHelpSub: '180 pts',
  authPreviewNoResponse: 'No response · High · Mobility',
  authPreviewNoResponseSub: '100 pts',
  authPreviewSafe: 'Safe · Confirmed',
  authPreviewSafeSub: 'Last',
  authPreviewLast: 'Last',
  authFeatureBuddyTitle: 'Privacy-first Buddy Check',
  authFeatureBuddyBody: 'Neighbours see only the household name once the reply window expires.',
  authFeatureOfflineTitle: 'Offline Saved Reply',
  authFeatureOfflineBody: 'Failed replies stay queued locally and auto-send on reconnect without duplicates.',
  authQuickAccess: 'Try a demo account',
  authShowPassword: 'Show password',
  authHidePassword: 'Hide password',

  workspaceLabel: 'Workspace',
  preferencesLabel: 'Preferences',
  officerConsole: 'Officer Console',
  residentPortal: 'Resident Portal',
  pageResidentAlerts: 'Resident Alerts',
  pageCommandDashboard: 'Command Dashboard',
  pageSmsDispatchLog: 'SMS Dispatch Log',
  syncedLabel: 'Synced',
  offlineTestOn: 'Offline test ON',
  connectionLive: 'Connection live',
  resetData: 'Reset data',
  dataResetDone: 'Data reset',

  activeAlertHeading: 'Active Alert',
  safetyStatusHeading: 'Safety Status',
  completeProfileTitle: 'Complete your household profile',
  completeProfileBody:
    'Register your area, preferred language, and support needs to receive alerts and send one-tap replies.',
  registerHouseholdBtn: 'Register household',
  noActiveAlertTitle: 'No open alert for your area',
  noActiveAlertBody:
    'When a simulated flood or landslide alert is issued for your area, your action steps and reply buttons will appear here immediately.',
  alertTitle: (hazard, level) =>
    `${level === 'high' ? 'High' : level === 'medium' ? 'Medium' : 'Low'} ${hazard === 'flood' ? 'Flood' : 'Landslide'} Alert`,
  actionMessage: (hazard, level, safeLocation) => {
    if (hazard === 'flood') {
      if (level === 'high') {
        return `Move household members to ${safeLocation} immediately using high ground. Do not walk or drive through floodwater. Disconnect main power if safe to do so.`;
      }
      if (level === 'medium') {
        return `Prepare essential medicines, documents, and torches. Be ready to move to ${safeLocation} if water rises further, and keep phones charged.`;
      }
      return `Stay alert for rising water near drains and low roads. Keep emergency contacts handy and note ${safeLocation} as your safe assembly point.`;
    }
    if (level === 'high') {
      return `Leave steep slopes and unstable banks immediately and move to ${safeLocation}. Watch for cracks in walls, leaning trees, or sudden muddy runoff.`;
    }
    if (level === 'medium') {
      return `Move sleeping areas away from hillside walls and prepare to evacuate to ${safeLocation}. Listen for ground cracking or rumbling sounds.`;
    }
    return `Monitor slope drainage and avoid sitting near embankments during heavy rain. Note ${safeLocation} as your safe assembly point.`;
  },
  actionSteps: (hazard, level, safeLocation) => {
    if (hazard === 'flood') {
      if (level === 'high') {
        return [
          `Move household members to ${safeLocation} using high ground.`,
          'Never walk or drive through moving floodwater.',
          'Switch off main power only if it is safe to reach.',
        ];
      }
      if (level === 'medium') {
        return [
          'Pack medicines, key documents, water, and a torch.',
          `Be ready to leave for ${safeLocation} if water rises.`,
          'Keep mobile phones charged.',
        ];
      }
      return [
        'Watch drains and low-lying roads for rising water.',
        `Keep ${safeLocation} noted as your assembly point.`,
      ];
    }
    if (level === 'high') {
      return [
        `Leave steep slopes and embankments for ${safeLocation}.`,
        'Watch for wall cracks, leaning trees, or muddy runoff.',
        'Check on elderly or mobility-impaired members first.',
      ];
    }
    if (level === 'medium') {
      return [
        'Move sleeping and resting areas away from hillside walls.',
        `Prepare essentials to evacuate to ${safeLocation}.`,
        'Listen for cracking or rumbling ground sounds.',
      ];
    }
    return [
      'Keep away from saturated embankments during heavy rain.',
      `Keep ${safeLocation} noted as your assembly point.`,
    ];
  },
  recommendedStepsLabel: 'Recommended steps',
  safeLocationLabel: 'Designated safe location',
  replyWithin: (minutes) => `Please reply within ${minutes} minutes`,
  timeLeftShort: (minutes) => `${minutes}m left`,
  timeLeftFull: (minutes) => `${minutes} min left to reply`,
  timeOverdueShort: (minutes) => `${minutes}m late`,
  timeOverdueFull: (minutes) => `${minutes} min past reply window`,
  dueLabel: 'Due',
  elapsedTime: 'Reply window passed',
  iAmSafe: 'I am safe',
  iNeedHelp: 'I need help',
  changeReply: 'You can update your reply any time while this alert stays open.',
  currentStatusLabel: 'Your current status',
  statusNone: 'No response yet',
  statusSafe: 'Safe',
  statusNeedHelp: 'Need help',
  reportedBySelf: 'Sent by your household',
  reportedByBuddy: 'Reported by your neighbour buddy (your reply overrides this)',
  reportedByOfficer: 'Recorded by an officer (phone or visit)',
  helpTypeTitle: 'What help do you need? (Optional)',
  helpTypeSubtitle: 'Skip this if urgent — your request will send immediately either way.',
  needMedical: 'Medical',
  needTransport: 'Transport',
  needSupplies: 'Supplies',
  hintPriority20: '+20 pts',
  hintEvacuation: 'Evacuation',
  hintEssentials: 'Essentials',
  sendNeedHelpNow: 'Send "I need help"',
  cancel: 'Cancel',
  sending: 'Sending reply…',
  replySavedLocallyTitle: 'Not sent yet — saved on this device',
  replySavedLocallyBody:
    'Your reply is stored locally and will retry automatically when you are back online. It has NOT been recorded yet.',
  queuedLabel: 'Queued',
  attemptLabel: 'Attempt',
  retryNow: 'Retry now',
  sendFailedTitle: 'Reply could not be sent',
  sendFailedBody: 'Could not save this reply on your device. Check your connection and submit your reply again.',
  replyUpdatedBanner: 'Your reply has been recorded.',
  editShort: 'Edit',
  noExtraNeeds: 'No extra support needs recorded.',

  buddySectionTitle: 'Neighbour Buddy Check',
  buddySafetyNotice: 'Phone them first. Never enter floodwater or unstable ground to check on a neighbour.',
  buddyPendingNominationsTitle: 'Buddy check invitations',
  buddyInvitedYou: (name) => `${name} invited you to be their buddy.`,
  buddyAccept: 'Accept',
  buddyDecline: 'Decline',
  buddyAcceptedNotice: 'Buddy check invitation accepted.',
  buddyDeclinedNotice: 'Invitation declined.',
  buddyCheckTitle: 'Neighbour has not replied yet',
  buddyCheckShort: (minutes) => `No reply within ${minutes}m. Phone first, then report:`,
  buddyCheckBody: (name) =>
    `${name} has not responded within the reply window. Please phone them first and report their status below.`,
  buddyReportSafe: 'Safe',
  buddyReportHelp: 'Need help',
  buddyReportRecorded: (name) => `Buddy report recorded for ${name}.`,
  buddyNoRequests: 'No buddy check requests right now.',
  buddySourceBadge: 'Buddy',
  officerSourceBadge: 'Officer',

  registrationTitle: 'Your Household Profile',
  registrationSubtitle: 'Keep these details current so officers can prioritise help during an alert.',
  yourHouseholdFallback: 'Your Household',
  selectAreaFallback: 'Select area',
  priorityBonusLabel: 'Priority Bonus',
  ptsShort: 'pts',
  householdPrivacyNote:
    'Only your household and assigned area officers can read this record. Other residents cannot see your phone, address, or needs.',
  dangerZoneTitle: 'Danger zone',
  dangerZoneBody: 'Deletes your household, alert responses, and simulated SMS logs permanently.',
  identitySectionTitle: 'Identity & Area',
  identitySectionSubtitle: 'Used to deliver alerts for your ward.',
  householdName: 'Household name',
  areaLabel: 'Assigned area',
  addressLabel: 'Street / landmark (optional)',
  preferredLanguage: 'Preferred language',
  supportNeedsTitle: 'Household needs',
  supportNeedsSubtitle: 'Helps officers prioritize vulnerable households fairly.',
  hasElderly: 'Elderly member (65+)',
  hasInfant: 'Infant or young child',
  needsMobilityHelp: 'Needs mobility assistance',
  buddyNominationLabel: 'Neighbour buddy in the same area (optional)',
  buddyNominationNone: 'No buddy nominated',
  buddyNominationHint:
    'Your neighbour must accept. If your reply window expires, they will see only your household name.',
  buddyAcceptedBadge: 'Accepted',
  buddyPendingBadge: 'Waiting for acceptance',
  consentText:
    'I consent to storing my household details in this SafeStep competition prototype for simulated alerts and follow-up.',
  consentRequiredError: 'Please tick the consent checkbox before saving.',
  saveHousehold: 'Save household details',
  householdSavedNotice: 'Household details saved.',
  deleteHousehold: 'Delete my household record',
  deleteConfirmTitle: 'Delete household record?',
  deleteConfirmBody:
    'This permanently removes your household, responses, and simulated SMS log entries. This cannot be undone.',
  keepRecord: 'Keep record',
  confirmDelete: 'Yes, delete permanently',

  hazardFlood: 'Flood',
  hazardLandslide: 'Landslide',
  levelHigh: 'High',
  levelMedium: 'Medium',
  levelLow: 'Low',

  navHome: 'Alerts',
  navHousehold: 'Household',
  navSmsLog: 'SMS Log',
  navOfficer: 'Dashboard',
  simulateOfflineLabel: 'Simulate offline',
  onlineStatus: 'Online',
  offlineStatus: 'Offline',
  loading: 'Loading…',
  recentClosedTitle: 'Recently closed alerts',

  officerTitle: 'Command Dashboard',
  liveLabel: 'Live',
  noAssignedAreas: 'No assigned areas',
  disclaimerNoteShort: 'Simulated alerts, not official warnings',
  assistedRegisterBtn: 'Assisted register',
  issueAlertBtn: 'Issue alert',
  issueFirstAlertBtn: 'Issue first alert',
  noAlertsTitle: 'No alerts issued yet',
  noAlertsBody: 'Use one of the alert templates to dispatch response rows and SMS previews atomically.',
  statusOpen: 'open',
  statusClosed: 'closed',
  kpiNeedHelp: 'Need help',
  kpiNeedHelpSub: (pct) => `${pct}% of area`,
  kpiNoResponse: 'No response',
  kpiNoResponseSub: (pct) => `${pct}% awaiting reply`,
  kpiSafe: 'Safe',
  kpiSafeSub: (pct) => `${pct}% confirmed safe`,
  kpiAccounted: 'Accounted',
  windowShort: (minutes) => `${minutes}m window`,
  closeAlertBtn: 'Close alert & summary',
  closedSummaryBadge: 'Closed · Summary active',
  closedSummaryTitle: 'Closed Alert Response Summary',
  closedAtLabel: 'Closed',
  medianReplyLabel: 'Median reply',
  buddyReportsLabel: 'Buddy reports',
  neverReachedLabel: 'Never reached',
  filterAll: 'All',
  filterSilent: 'Silent',
  filterBuddy: 'Buddy',
  searchHouseholdsPlaceholder: 'Search household, phone or reason…',
  noMatchesFilter: 'No households match this filter',
  clearFilters: 'Clear filters',
  colRank: 'Rank',
  colScore: 'Score',
  colHousehold: 'Household',
  colStatus: 'Status',
  colReasons: 'Priority reasons',
  colUpdated: 'Updated',
  colActions: 'Actions',
  followedUpLabel: 'Followed up',
  actionReply: 'Reply',
  actionRecordReply: 'Record reply',
  actionFollowUp: 'Follow up',
  actionDone: 'Done',
  loadMoreBtn: (count) => `Load more (${count} remaining)`,
  closeModalTitle: 'Close this alert?',
  closeModalBody:
    'Residents will no longer be able to update their replies, and the final Response Summary (accounted %, median reply time, buddy reports, and never reached) will be displayed.',
  keepOpenBtn: 'Keep open',
  closingLabel: 'Closing…',
  closeAlertConfirmBtn: 'Close alert',
  alertIssuedToast: 'Alert issued. The simulated SMS log is ready.',
  alertClosedToast: 'Alert closed. Response summary is now available.',
  officerReplySavedToast: 'Phone/visit reply recorded as Officer entry.',
  assistedRegSavedToast: 'Household registered with recorded consent.',

  createAlertTitle: 'Issue Alert',
  createAlertSubtitle: 'Atomic dispatch: alert + responses + SMS log',
  quickTemplatesLabel: 'Quick templates',
  tplFloodHighTitle: 'High Flood Evac',
  tplFloodHighDesc: 'Immediate move to high ground',
  tplFloodMedTitle: 'Flood Watch',
  tplFloodMedDesc: 'Prepare essentials & stay ready',
  tplLandslideHighTitle: 'Landslide Evac',
  tplLandslideHighDesc: 'Clear steep slopes immediately',
  tplAdvisoryTitle: 'Advisory Notice',
  tplAdvisoryDesc: 'Low-risk drainage monitoring',
  hazardTypeLabel: 'Hazard type',
  alertLevelLabel: 'Alert level',
  safeLocationInputLabel: 'Safe location',
  replyWindowInputLabel: 'Window (min)',
  dispatchingLabel: 'Dispatching…',
  dispatchAlertBtn: 'Dispatch alert',

  recordReplyTitle: 'Record phone / visit reply',
  helpTypeOptionalLabel: 'Help type (optional)',
  notSpecifiedOption: 'Not specified',
  officerNoteLabel: 'Officer note (optional)',
  officerNotePlaceholder: 'e.g. Confirmed by phone at 10:15',
  saveReplyBtn: 'Save reply',
  savingLabel: 'Saving…',

  assistedRegTitle: 'Assisted Registration',
  assistedRegSubtitle: 'For households without a smartphone',
  assistedElderlyShort: 'Elderly',
  assistedInfantShort: 'Infant',
  assistedMobilityShort: 'Mobility',
  assistedConsentText: 'The household gave explicit consent to store their details for simulated alerts.',
  assistedConsentError: 'Please confirm that the household gave consent before registering.',

  smsLogTitle: 'SMS Dispatch Log',
  smsLogSubtitle: 'Simulated message archive preview — no real carrier SMS messages are sent.',
  smsSearchPlaceholder: 'Filter by household or text…',
  smsMessageCount: (count) => `${count} message${count === 1 ? '' : 's'}`,
  smsEmptyTitle: 'No simulated SMS entries found',
  smsEmptyOfficer: 'Messages are logged automatically whenever an alert is dispatched.',
  smsEmptyResident: 'Messages sent to your household will appear here.',
  smsHandsetTitle: 'Simulated Handset Preview',
  smsAlertHeader: 'SafeStep Alert',
  smsToPrefix: 'To',
  smsSimulatedTag: 'Simulated',
  copyBtn: 'Copy',
  copiedBtn: 'Copied',
  langEnglish: 'English',
  langSinhala: 'Sinhala',
  langTamil: 'Tamil',
};

// NEEDS REVIEW: All Sinhala translations below must be checked by a fluent Sinhala speaker before real use.
const si: Translations = {
  langName: 'සිංහල',
  disclaimer: 'අනුකරණය කළ අනතුරු ඇඟවීමක්, නිල නිවේදනයක් නොවේ', // NEEDS REVIEW
  appTagline: 'නිවෙස් සඳහා පැහැදිලි පියවර. නිලධාරීන් සඳහා සජීවී තොරතුරු.', // NEEDS REVIEW
  brandSubtitle: 'ප්‍රජා අනතුරු ඇඟවීම් සහ වගකීම', // NEEDS REVIEW
  signIn: 'ඇතුළු වන්න', // NEEDS REVIEW
  signUp: 'නිවැසි ගිණුමක් සාදන්න', // NEEDS REVIEW
  signUpTab: 'ලියාපදිංචි වන්න', // NEEDS REVIEW
  signOut: 'පිටවන්න', // NEEDS REVIEW
  dismiss: 'වසන්න', // NEEDS REVIEW
  signedIn: 'සාර්ථකව ඇතුළු විය.', // NEEDS REVIEW
  registered: 'ගිණුම සාදා ඇත. ඔබ ඇතුළු වී ඇත.', // NEEDS REVIEW
  verifyEmail: 'ඇතුළු වීමට පෙර තහවුරු කිරීමේ සබැඳිය සඳහා ඔබේ ඊමේල් බලන්න.', // NEEDS REVIEW
  signOutPrompt: 'SafeStep වෙතින් පිටවන්නද? සුරැකී නැති වෙනස්කම් අහිමි වේ.', // NEEDS REVIEW
  signedOut: 'ඔබ පිටවී ඇත.', // NEEDS REVIEW
  resetPrompt: 'මෙම බ්\u200dරවුසරයේ ආදර්ශ දත්ත යළි පිහිටුවන්නද? ඔබේ වෙනස්කම් සහ ඔබ සෑදූ ගිණුම් ඉවත් වේ.', // NEEDS REVIEW
  actionFailed: 'මෙම ක්\u200dරියාව සම්පූර්ණ කළ නොහැක. නැවත උත්සාහ කරන්න.', // NEEDS REVIEW
  deletedNotice: 'නිවසේ වාර්තාව මකා දමන ලදී.', // NEEDS REVIEW
  followUpReopened: 'පසු විපරම නැවත විවෘත කරන ලදී.', // NEEDS REVIEW
  dispatchPrompt: 'මෙම ප්\u200dරදේශයේ සියලු නිවෙස්වලට මෙම අනුකරණ අනතුරු ඇඟවීම යවන්නද?', // NEEDS REVIEW
  copyFailed: 'පණිවිඩය පිටපත් කළ නොහැක.', // NEEDS REVIEW
  email: 'විද්‍යුත් තැපැල් ලිපිනය', // NEEDS REVIEW
  password: 'මුරපදය', // NEEDS REVIEW
  passwordPlaceholder: 'අවම වශයෙන් අකුරු 6ක්', // NEEDS REVIEW
  fullName: 'ඔබේ සම්පූර්ණ නම', // NEEDS REVIEW
  phoneOptional: 'දුරකථන අංකය (විකල්ප)', // NEEDS REVIEW

  authWelcomeTitle: 'SafeStep වෙත ඇතුළු වන්න', // NEEDS REVIEW
  authWelcomeSubtitle: 'ඔබේ ප්‍රදේශයේ සජීවී අනතුරු ඇඟවීම් බලන්න හෝ නිවෙස් ප්‍රතිචාර කළමනාකරණය කරන්න.', // NEEDS REVIEW
  authSignupTitle: 'නිවැසි ගිණුමක් සාදන්න', // NEEDS REVIEW
  authSignupSubtitle: 'අනතුරු ඇඟවීම් ලබා ගැනීමට සහ ඔබේ නිවස ආරක්ෂා කිරීමට ලියාපදිංචි වන්න.', // NEEDS REVIEW
  authSecurityNote: 'පොදු ලියාපදිංචිය නිවැසි ගිණුම් පමණක් සාදයි. RLS මගින් ආරක්ෂිතයි.', // NEEDS REVIEW
  authPlatformLabel: 'SafeStep වේදිකාව', // NEEDS REVIEW
  authHeroTitle: 'සෑම අනතුරු ඇඟවීමක්ම තහවුරු කළ ප්‍රතිචාරයක් බවට පත් කරන්න.', // NEEDS REVIEW
  authHeroBody:
    'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් ගංවතුර සහ නායයෑම් පියවර. නිලධාරීන් සඳහා විනිවිද පෙනෙන ප්‍රමුඛතා ලැයිස්තුව.', // NEEDS REVIEW
  authPreviewQueueTitle: 'සජීවී ප්‍රමුඛතා පෝලිම', // NEEDS REVIEW
  authPreviewSynced: 'සමමුහුර්තයි', // NEEDS REVIEW
  authPreviewNeedHelp: 'උදව් අවශ්‍යයි · වෛද්‍ය · වැඩිහිටි', // NEEDS REVIEW
  authPreviewNeedHelpSub: 'ලකුණු 180', // NEEDS REVIEW
  authPreviewNoResponse: 'පිළිතුරු නැත · ඉහළ · සංචලන', // NEEDS REVIEW
  authPreviewNoResponseSub: 'ලකුණු 100', // NEEDS REVIEW
  authPreviewSafe: 'ආරක්ෂිතයි · තහවුරුයි', // NEEDS REVIEW
  authPreviewSafeSub: 'අවසන්', // NEEDS REVIEW
  authPreviewLast: 'අවසන්', // NEEDS REVIEW
  authFeatureBuddyTitle: 'පෞද්ගලිකත්වය සුරකින මිතුරු පරීක්ෂාව', // NEEDS REVIEW
  authFeatureBuddyBody: 'කාලය අවසන් වූ පසු අසල්වැසියන්ට පෙනෙන්නේ නිවසේ නම පමණි.', // NEEDS REVIEW
  authFeatureOfflineTitle: 'නොබැඳි සුරැකි පිළිතුර', // NEEDS REVIEW
  authFeatureOfflineBody: 'අසාර්ථක පිළිතුරු දේශීයව සුරැකී සබැඳි වූ විට ස්වයංක්‍රීයව යවයි.', // NEEDS REVIEW
  authQuickAccess: 'ඉක්මන් ප්‍රවේශ ගිණුම්', // NEEDS REVIEW
  authShowPassword: 'මුරපදය පෙන්වන්න', // NEEDS REVIEW
  authHidePassword: 'මුරපදය සඟවන්න', // NEEDS REVIEW

  workspaceLabel: 'වැඩබිම', // NEEDS REVIEW
  preferencesLabel: 'මනාපයන්', // NEEDS REVIEW
  officerConsole: 'නිලධාරී පුවරුව', // NEEDS REVIEW
  residentPortal: 'නිවැසි ද්වාරය', // NEEDS REVIEW
  pageResidentAlerts: 'නිවැසි අනතුරු ඇඟවීම්', // NEEDS REVIEW
  pageCommandDashboard: 'පාලන පුවරුව', // NEEDS REVIEW
  pageSmsDispatchLog: 'SMS යැවීම් සටහන්', // NEEDS REVIEW
  syncedLabel: 'සමමුහුර්තයි', // NEEDS REVIEW
  offlineTestOn: 'නොබැඳි පරීක්ෂාව සක්‍රීයයි', // NEEDS REVIEW
  connectionLive: 'සම්බන්ධතාවය සජීවීයි', // NEEDS REVIEW
  resetData: 'දත්ත යළි පිහිටුවන්න', // NEEDS REVIEW
  dataResetDone: 'දත්ත යළි පිහිටුවන ලදී', // NEEDS REVIEW

  activeAlertHeading: 'සක්‍රීය අනතුරු ඇඟවීම', // NEEDS REVIEW
  safetyStatusHeading: 'ආරක්ෂක තත්ත්වය', // NEEDS REVIEW
  completeProfileTitle: 'ඔබේ නිවසේ තොරතුරු සම්පූර්ණ කරන්න', // NEEDS REVIEW
  completeProfileBody:
    'අනතුරු ඇඟවීම් ලබා ගැනීමට සහ පිළිතුරු යැවීමට ඔබේ ප්‍රදේශය, භාෂාව සහ අවශ්‍යතා ලියාපදිංචි කරන්න.', // NEEDS REVIEW
  registerHouseholdBtn: 'නිවස ලියාපදිංචි කරන්න', // NEEDS REVIEW
  noActiveAlertTitle: 'ඔබේ ප්‍රදේශයට විවෘත අනතුරු ඇඟවීමක් නොමැත', // NEEDS REVIEW
  noActiveAlertBody:
    'ඔබේ ප්‍රදේශය සඳහා ගංවතුර හෝ නායයෑම් අනුකරණ අනතුරු ඇඟවීමක් නිකුත් කළ විට, ගත යුතු පියවර සහ පිළිතුරු බොත්තම් මෙහි දිස්වනු ඇත.', // NEEDS REVIEW
  alertTitle: (hazard, level) =>
    `${level === 'high' ? 'ඉහළ' : level === 'medium' ? 'මධ්‍යම' : 'අඩු'} ${hazard === 'flood' ? 'ගංවතුර' : 'නායයෑම්'} අනතුරු ඇඟවීම`, // NEEDS REVIEW
  actionMessage: (hazard, level, safeLocation) => {
    // NEEDS REVIEW
    if (hazard === 'flood') {
      if (level === 'high') {
        return `වහාම උස් භූමි හරහා ${safeLocation} වෙත යන්න. ගංවතුර හරහා ඇවිදීමෙන් හෝ වාහන පැදවීමෙන් වළකින්න. ආරක්ෂිත නම් ප්‍රධාන විදුලි සැපයුම විසන්ධි කරන්න.`;
      }
      if (level === 'medium') {
        return `අත්‍යවශ්‍ය ඖෂධ, ලේඛන සහ විදුලි පන්දම් සූදානම් කර ගන්න. ජල මට්ටම ඉහළ ගියහොත් ${safeLocation} වෙත යාමට සූදානම් වන්න.`;
      }
      return `කාණු සහ පහත් මාර්ග අසල ජල මට්ටම ගැන අවධානයෙන් සිටින්න. ඔබේ ආරක්ෂිත ස්ථානය: ${safeLocation}.`;
    }
    if (level === 'high') {
      return `බෑවුම් සහ අස්ථාවර කඳු බෑවුම් වලින් වහාම ඉවත් වී ${safeLocation} වෙත යන්න. බිත්තිවල ඉරිතැලීම් හෝ මඩ ගලා යාම ගැන අවධානයෙන් සිටින්න.`;
    }
    if (level === 'medium') {
      return `කඳු බෑවුම් බිත්ති වලින් ඈත්වී සිටින්න. අවශ්‍ය වුවහොත් ${safeLocation} වෙත යාමට සූදානම් වන්න.`;
    }
    return `අධික වර්ෂාවකදී බෑවුම් වලින් ඈත්වී සිටින්න. ඔබේ ආරක්ෂිත ස්ථානය: ${safeLocation}.`;
  },
  actionSteps: (hazard, level, safeLocation) => {
    // NEEDS REVIEW
    if (hazard === 'flood') {
      if (level === 'high') {
        return [
          `උස් භූමි හරහා ${safeLocation} වෙත යන්න.`,
          'ගංවතුර හරහා ඇවිදීමෙන් හෝ වාහන පැදවීමෙන් වළකින්න.',
          'ආරක්ෂිත නම් පමණක් ප්‍රධාන විදුලිය විසන්ධි කරන්න.',
        ];
      }
      if (level === 'medium') {
        return [
          'ඖෂධ, ලේඛන, ජලය සහ විදුලි පන්දමක් සූදානම් කරන්න.',
          `ජලය වැඩි වුවහොත් ${safeLocation} වෙත යාමට සූදානම් වන්න.`,
          'ජංගම දුරකථන ආරෝපණය කර තබන්න.',
        ];
      }
      return [
        'කාණු සහ පහත් මාර්ගවල ජල මට්ටම නිරීක්ෂණය කරන්න.',
        `${safeLocation} ඔබේ ආරක්ෂිත ස්ථානය ලෙස තබා ගන්න.`,
      ];
    }
    if (level === 'high') {
      return [
        `බෑවුම් වලින් ඉවත් වී ${safeLocation} වෙත යන්න.`,
        'බිත්ති ඉරිතැලීම් හෝ මඩ ගලා යාම ගැන අවධානයෙන් සිටින්න.',
        'වැඩිහිටියන්ට සහ සහාය අවශ්‍ය අයට ප්‍රමුඛතාවය දෙන්න.',
      ];
    }
    if (level === 'medium') {
      return [
        'කඳු බෑවුම් බිත්ති වලින් ඈත්වී විවේක ගන්න.',
        `${safeLocation} වෙත යාමට අත්‍යවශ්‍ය දෑ සූදානම් කරන්න.`,
        'බිම ඉරිතැලීමේ හෝ ගිගුරුම් හඬට සවන් දෙන්න.',
      ];
    }
    return [
      'අධික වර්ෂාවකදී තෙත් බෑවුම් වලින් ඈත්වී සිටින්න.',
      `${safeLocation} ඔබේ ආරක්ෂිත ස්ථානය ලෙස තබා ගන්න.`,
    ];
  },
  recommendedStepsLabel: 'නිර්දේශිත පියවර', // NEEDS REVIEW
  safeLocationLabel: 'නම් කළ ආරක්ෂිත ස්ථානය', // NEEDS REVIEW
  replyWithin: (minutes) => `මිනිත්තු ${minutes}ක් ඇතුළත පිළිතුරු දෙන්න`, // NEEDS REVIEW
  timeLeftShort: (minutes) => `මි ${minutes}`, // NEEDS REVIEW
  timeLeftFull: (minutes) => `පිළිතුරු දීමට මිනිත්තු ${minutes}ක් ඉතිරියි`, // NEEDS REVIEW
  timeOverdueShort: (minutes) => `+මි ${minutes}`, // NEEDS REVIEW
  timeOverdueFull: (minutes) => `පිළිතුරු කාලය මිනිත්තු ${minutes}කින් ඉක්මවා ඇත`, // NEEDS REVIEW
  dueLabel: 'අවසන්', // NEEDS REVIEW
  elapsedTime: 'පිළිතුරු දීමේ කාලය අවසන්', // NEEDS REVIEW
  iAmSafe: 'මම ආරක්ෂිතයි', // NEEDS REVIEW
  iNeedHelp: 'මට උදව් අවශ්‍යයි', // NEEDS REVIEW
  changeReply: 'අනතුරු ඇඟවීම විවෘතව පවතින තුරු ඔබට ඕනෑම වේලාවක පිළිතුර වෙනස් කළ හැකිය.', // NEEDS REVIEW
  currentStatusLabel: 'ඔබේ වත්මන් තත්ත්වය', // NEEDS REVIEW
  statusNone: 'තවම පිළිතුරු දී නැත', // NEEDS REVIEW
  statusSafe: 'ආරක්ෂිතයි', // NEEDS REVIEW
  statusNeedHelp: 'උදව් අවශ්‍යයි', // NEEDS REVIEW
  reportedBySelf: 'ඔබේ නිවස විසින් යවන ලදී', // NEEDS REVIEW
  reportedByBuddy: 'අසල්වැසි මිතුරා විසින් වාර්තා කරන ලදී (ඔබේ පිළිතුර මෙය ප්‍රතිස්ථාපනය කරයි)', // NEEDS REVIEW
  reportedByOfficer: 'නිලධාරියෙකු විසින් සටහන් කරන ලදී (දුරකථන/සංචාරය)', // NEEDS REVIEW
  helpTypeTitle: 'ඔබට අවශ්‍ය උදව් වර්ගය කුමක්ද? (විකල්ප)', // NEEDS REVIEW
  helpTypeSubtitle: 'හදිසි නම් මෙය මඟ හරින්න — පිළිතුර වහාම යවනු ලැබේ.', // NEEDS REVIEW
  needMedical: 'වෛද්‍ය ආධාර', // NEEDS REVIEW
  needTransport: 'ප්‍රවාහනය', // NEEDS REVIEW
  needSupplies: 'අත්‍යවශ්‍ය ද්‍රව්‍ය', // NEEDS REVIEW
  hintPriority20: '+ලකුණු 20', // NEEDS REVIEW
  hintEvacuation: 'ඉවත් කිරීම', // NEEDS REVIEW
  hintEssentials: 'අත්‍යවශ්‍ය', // NEEDS REVIEW
  sendNeedHelpNow: '"මට උදව් අවශ්‍යයි" යවන්න', // NEEDS REVIEW
  cancel: 'අවලංගු කරන්න', // NEEDS REVIEW
  sending: 'පිළිතුර යවමින්…', // NEEDS REVIEW
  replySavedLocallyTitle: 'තවම යවා නැත — මෙම උපාංගයේ සුරැකිණි', // NEEDS REVIEW
  replySavedLocallyBody: 'ඔබ නැවත සබැඳි වූ විට ස්වයංක්‍රීයව නැවත යවනු ඇත. තවමත් සේවාදායකයේ සටහන් වී නැත.', // NEEDS REVIEW
  queuedLabel: 'පෝලිමේ ඇත', // NEEDS REVIEW
  attemptLabel: 'උත්සාහය', // NEEDS REVIEW
  retryNow: 'නැවත උත්සාහ කරන්න', // NEEDS REVIEW
  sendFailedTitle: 'පිළිතුර යැවීමට නොහැකි විය', // NEEDS REVIEW
  sendFailedBody: 'කරුණාකර ඔබේ අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න.', // NEEDS REVIEW
  replyUpdatedBanner: 'ඔබේ පිළිතුර සටහන් කරන ලදී.', // NEEDS REVIEW
  editShort: 'සංස්කරණය', // NEEDS REVIEW
  noExtraNeeds: 'අමතර සහාය අවශ්‍යතා සටහන් කර නැත.', // NEEDS REVIEW

  buddySectionTitle: 'අසල්වැසි මිතුරු පරීක්ෂාව', // NEEDS REVIEW
  buddySafetyNotice:
    'පළමුව දුරකථන ඇමතුමක් ගන්න. අසල්වැසියන් බැලීමට කිසිවිටෙක ගංවතුරට හෝ අනාරක්ෂිත ස්ථානවලට ඇතුළු නොවන්න.', // NEEDS REVIEW
  buddyPendingNominationsTitle: 'මිතුරු ආරාධනා', // NEEDS REVIEW
  buddyInvitedYou: (name) => `${name} ඔබට මිතුරෙකු ලෙස ආරාධනා කර ඇත.`, // NEEDS REVIEW
  buddyAccept: 'පිළිගන්න', // NEEDS REVIEW
  buddyDecline: 'ප්‍රතික්ෂේප කරන්න', // NEEDS REVIEW
  buddyAcceptedNotice: 'මිතුරු පරීක්ෂා ආරාධනාව පිළිගන්නා ලදී.', // NEEDS REVIEW
  buddyDeclinedNotice: 'ආරාධනාව ප්‍රතික්ෂේප කරන ලදී.', // NEEDS REVIEW
  buddyCheckTitle: 'අසල්වැසියා තවම පිළිතුරු දී නැත', // NEEDS REVIEW
  buddyCheckShort: (minutes) => `මිනිත්තු ${minutes}කින් පිළිතුරු නැත. පළමුව අමතා වාර්තා කරන්න:`, // NEEDS REVIEW
  buddyCheckBody: (name) =>
    `${name} නියමිත කාලය තුළ පිළිතුරු දී නැත. පළමුව දුරකථන ඇමතුමක් ගෙන තත්ත්වය වාර්තා කරන්න.`, // NEEDS REVIEW
  buddyReportSafe: 'ආරක්ෂිතයි', // NEEDS REVIEW
  buddyReportHelp: 'උදව් අවශ්‍යයි', // NEEDS REVIEW
  buddyReportRecorded: (name) => `${name} සඳහා මිතුරු වාර්තාව සටහන් කරන ලදී.`, // NEEDS REVIEW
  buddyNoRequests: 'දැනට මිතුරු පරීක්ෂා ඉල්ලීම් නොමැත.', // NEEDS REVIEW
  buddySourceBadge: 'මිතුරු', // NEEDS REVIEW
  officerSourceBadge: 'නිලධාරී', // NEEDS REVIEW

  registrationTitle: 'ඔබේ නිවසේ තොරතුරු', // NEEDS REVIEW
  registrationSubtitle: 'හදිසි අවස්ථාවක ප්‍රමුඛතාවය දීමට මෙම තොරතුරු යාවත්කාලීනව තබන්න.', // NEEDS REVIEW
  yourHouseholdFallback: 'ඔබේ නිවස', // NEEDS REVIEW
  selectAreaFallback: 'ප්‍රදේශය තෝරන්න', // NEEDS REVIEW
  priorityBonusLabel: 'ප්‍රමුඛතා ලකුණු', // NEEDS REVIEW
  ptsShort: 'ලකුණු', // NEEDS REVIEW
  householdPrivacyNote:
    'මෙම තොරතුරු දැකිය හැක්කේ ඔබේ නිවසට සහ පවරා ඇති නිලධාරීන්ට පමණි. අනෙකුත් නිවැසියන්ට ඔබේ දුරකථන අංකය හෝ අවශ්‍යතා නොපෙනේ.', // NEEDS REVIEW
  dangerZoneTitle: 'අනතුරුදායක කලාපය', // NEEDS REVIEW
  dangerZoneBody: 'මෙය ඔබේ නිවසේ තොරතුරු, ප්‍රතිචාර සහ SMS සටහන් ස්ථිරවම මකයි.', // NEEDS REVIEW
  identitySectionTitle: 'හඳුනාගැනීම සහ ප්‍රදේශය', // NEEDS REVIEW
  identitySectionSubtitle: 'ඔබේ කොට්ඨාසයට අනතුරු ඇඟවීම් යැවීමට භාවිතා කරයි.', // NEEDS REVIEW
  householdName: 'නිවසේ නම', // NEEDS REVIEW
  areaLabel: 'ප්‍රදේශය', // NEEDS REVIEW
  addressLabel: 'ලිපිනය / හඳුනාගැනීමේ ස්ථානය (විකල්ප)', // NEEDS REVIEW
  preferredLanguage: 'කැමති භාෂාව', // NEEDS REVIEW
  supportNeedsTitle: 'නිවසේ අවශ්‍යතා', // NEEDS REVIEW
  supportNeedsSubtitle: 'අවදානම් නිවෙස් සඳහා සාධාරණ ප්‍රමුඛතාවයක් දීමට උපකාරී වේ.', // NEEDS REVIEW
  hasElderly: 'වැඩිහිටි සාමාජිකයෙක් (65+)', // NEEDS REVIEW
  hasInfant: 'ළදරුවෙක් හෝ කුඩා දරුවෙක්', // NEEDS REVIEW
  needsMobilityHelp: 'ගමන් බිමන් සඳහා සහාය අවශ්‍යයි', // NEEDS REVIEW
  buddyNominationLabel: 'එම ප්‍රදේශයේම අසල්වැසි මිතුරා (විකල්ප)', // NEEDS REVIEW
  buddyNominationNone: 'මිතුරෙකු නම් කර නැත', // NEEDS REVIEW
  buddyNominationHint: 'අසල්වැසියා මෙය පිළිගත යුතුය. කාලය අවසන් වුවහොත් ඔවුන්ට පෙනෙන්නේ ඔබේ නිවසේ නම පමණි.', // NEEDS REVIEW
  buddyAcceptedBadge: 'පිළිගත්තා', // NEEDS REVIEW
  buddyPendingBadge: 'පිළිගැනීම බලාපොරොත්තුවෙන්', // NEEDS REVIEW
  consentText: 'අනුකරණ අනතුරු ඇඟවීම් සඳහා මෙම SafeStep මූලාකෘතියේ මගේ නිවසේ තොරතුරු ගබඩා කිරීමට මම එකඟ වෙමි.', // NEEDS REVIEW
  consentRequiredError: 'සුරැකීමට පෙර කරුණාකර එකඟතා කොටුව සලකුණු කරන්න.', // NEEDS REVIEW
  saveHousehold: 'තොරතුරු සුරකින්න', // NEEDS REVIEW
  householdSavedNotice: 'නිවසේ තොරතුරු සුරැකිණි.', // NEEDS REVIEW
  deleteHousehold: 'මගේ නිවසේ වාර්තාව මකන්න', // NEEDS REVIEW
  deleteConfirmTitle: 'නිවසේ වාර්තාව මකන්නද?', // NEEDS REVIEW
  deleteConfirmBody: 'මෙය ඔබේ නිවසේ තොරතුරු සහ පිළිතුරු ස්ථිරවම ඉවත් කරයි.', // NEEDS REVIEW
  keepRecord: 'තබා ගන්න', // NEEDS REVIEW
  confirmDelete: 'ඔව්, ස්ථිරවම මකන්න', // NEEDS REVIEW

  hazardFlood: 'ගංවතුර', // NEEDS REVIEW
  hazardLandslide: 'නායයෑම්', // NEEDS REVIEW
  levelHigh: 'ඉහළ', // NEEDS REVIEW
  levelMedium: 'මධ්‍යම', // NEEDS REVIEW
  levelLow: 'අඩු', // NEEDS REVIEW

  navHome: 'අනතුරු ඇඟවීම්', // NEEDS REVIEW
  navHousehold: 'නිවස', // NEEDS REVIEW
  navSmsLog: 'SMS සටහන්', // NEEDS REVIEW
  navOfficer: 'පාලන පුවරුව', // NEEDS REVIEW
  simulateOfflineLabel: 'නොබැඳි අනුකරණය', // NEEDS REVIEW
  onlineStatus: 'සබැඳි', // NEEDS REVIEW
  offlineStatus: 'නොබැඳි', // NEEDS REVIEW
  loading: 'පූරණය වෙමින්…', // NEEDS REVIEW
  recentClosedTitle: 'මෑතකදී වසා දැමූ අනතුරු ඇඟවීම්', // NEEDS REVIEW

  officerTitle: 'පාලන පුවරුව', // NEEDS REVIEW
  liveLabel: 'සජීවී', // NEEDS REVIEW
  noAssignedAreas: 'පවරා ඇති ප්‍රදේශ නොමැත', // NEEDS REVIEW
  disclaimerNoteShort: 'අනුකරණය කළ අනතුරු ඇඟවීම්, නිල නිවේදන නොවේ', // NEEDS REVIEW
  assistedRegisterBtn: 'සහාය ලියාපදිංචිය', // NEEDS REVIEW
  issueAlertBtn: 'අනතුරු ඇඟවීමක් නිකුත් කරන්න', // NEEDS REVIEW
  issueFirstAlertBtn: 'පළමු අනතුරු ඇඟවීම නිකුත් කරන්න', // NEEDS REVIEW
  noAlertsTitle: 'තවම අනතුරු ඇඟවීම් නිකුත් කර නැත', // NEEDS REVIEW
  noAlertsBody: 'ප්‍රතිචාර සහ SMS සටහන් ස්වයංක්‍රීයව සෑදීමට අච්චුවක් භාවිතා කරන්න.', // NEEDS REVIEW
  statusOpen: 'විවෘතයි', // NEEDS REVIEW
  statusClosed: 'වසා ඇත', // NEEDS REVIEW
  kpiNeedHelp: 'උදව් අවශ්‍යයි', // NEEDS REVIEW
  kpiNeedHelpSub: (pct) => `ප්‍රදේශයෙන් ${pct}%`, // NEEDS REVIEW
  kpiNoResponse: 'පිළිතුරු නැත', // NEEDS REVIEW
  kpiNoResponseSub: (pct) => `පිළිතුරු බලාපොරොත්තුවෙන් ${pct}%`, // NEEDS REVIEW
  kpiSafe: 'ආරක්ෂිතයි', // NEEDS REVIEW
  kpiSafeSub: (pct) => `තහවුරු කළ ආරක්ෂිත ${pct}%`, // NEEDS REVIEW
  kpiAccounted: 'ගණනය කළා', // NEEDS REVIEW
  windowShort: (minutes) => `මිනිත්තු ${minutes} කාලය`, // NEEDS REVIEW
  closeAlertBtn: 'වසා සාරාංශය බලන්න', // NEEDS REVIEW
  closedSummaryBadge: 'වසා ඇත · සාරාංශය සක්‍රීයයි', // NEEDS REVIEW
  closedSummaryTitle: 'වසා දැමූ අනතුරු ඇඟවීමේ සාරාංශය', // NEEDS REVIEW
  closedAtLabel: 'වසන ලද්දේ', // NEEDS REVIEW
  medianReplyLabel: 'මධ්‍ය පිළිතුරු කාලය', // NEEDS REVIEW
  buddyReportsLabel: 'මිතුරු වාර්තා', // NEEDS REVIEW
  neverReachedLabel: 'සම්බන්ධ නොවූ නිවෙස්', // NEEDS REVIEW
  filterAll: 'සියල්ල', // NEEDS REVIEW
  filterSilent: 'පිළිතුරු නැත', // NEEDS REVIEW
  filterBuddy: 'මිතුරු', // NEEDS REVIEW
  searchHouseholdsPlaceholder: 'නිවස, දුරකථනය හෝ හේතුව සොයන්න…', // NEEDS REVIEW
  noMatchesFilter: 'මෙම පෙරහනට නිවෙස් ගැළපෙන්නේ නැත', // NEEDS REVIEW
  clearFilters: 'පෙරහන් ඉවත් කරන්න', // NEEDS REVIEW
  colRank: 'ශ්‍රේණිය', // NEEDS REVIEW
  colScore: 'ලකුණු', // NEEDS REVIEW
  colHousehold: 'නිවස', // NEEDS REVIEW
  colStatus: 'තත්ත්වය', // NEEDS REVIEW
  colReasons: 'ප්‍රමුඛතා හේතු', // NEEDS REVIEW
  colUpdated: 'යාවත්කාලීන', // NEEDS REVIEW
  colActions: 'ක්‍රියා', // NEEDS REVIEW
  followedUpLabel: 'පසු විපරම් කළා', // NEEDS REVIEW
  actionReply: 'පිළිතුර', // NEEDS REVIEW
  actionRecordReply: 'පිළිතුර සටහන් කරන්න', // NEEDS REVIEW
  actionFollowUp: 'පසු විපරම', // NEEDS REVIEW
  actionDone: 'සම්පූර්ණයි', // NEEDS REVIEW
  loadMoreBtn: (count) => `තවත් පූරණය කරන්න (${count} ඉතිරියි)`, // NEEDS REVIEW
  closeModalTitle: 'මෙම අනතුරු ඇඟවීම වසන්නද?', // NEEDS REVIEW
  closeModalBody:
    'නිවැසියන්ට තවදුරටත් පිළිතුරු වෙනස් කළ නොහැකි අතර අවසාන ප්‍රතිචාර සාරාංශය පෙන්වනු ඇත.', // NEEDS REVIEW
  keepOpenBtn: 'විවෘතව තබන්න', // NEEDS REVIEW
  closingLabel: 'වසමින්…', // NEEDS REVIEW
  closeAlertConfirmBtn: 'වසන්න', // NEEDS REVIEW
  alertIssuedToast: 'අනතුරු ඇඟවීම නිකුත් කරන ලදී! ප්‍රතිචාර සහ SMS සටහන් සාදන ලදී.', // NEEDS REVIEW
  alertClosedToast: 'අනතුරු ඇඟවීම වසන ලදී. සාරාංශය දැන් ලබා ගත හැකිය.', // NEEDS REVIEW
  officerReplySavedToast: 'දුරකථන/සංචාර පිළිතුර නිලධාරී සටහනක් ලෙස සුරැකිණි.', // NEEDS REVIEW
  assistedRegSavedToast: 'එකඟතාවය සමඟ නිවස ලියාපදිංචි කරන ලදී.', // NEEDS REVIEW

  createAlertTitle: 'අනතුරු ඇඟවීමක් නිකුත් කරන්න', // NEEDS REVIEW
  createAlertSubtitle: 'අනතුරු ඇඟවීම + ප්‍රතිචාර + SMS සටහන් එකවර', // NEEDS REVIEW
  quickTemplatesLabel: 'ඉක්මන් අච්චු', // NEEDS REVIEW
  tplFloodHighTitle: 'ඉහළ ගංවතුර ඉවත් කිරීම', // NEEDS REVIEW
  tplFloodHighDesc: 'වහාම උස් බිමට යන්න', // NEEDS REVIEW
  tplFloodMedTitle: 'ගංවතුර අවධානය', // NEEDS REVIEW
  tplFloodMedDesc: 'අත්‍යවශ්‍ය දෑ සූදානම් කරන්න', // NEEDS REVIEW
  tplLandslideHighTitle: 'නායයෑම් ඉවත් කිරීම', // NEEDS REVIEW
  tplLandslideHighDesc: 'වහාම බෑවුම් වලින් ඉවත් වන්න', // NEEDS REVIEW
  tplAdvisoryTitle: 'අවවාදාත්මක නිවේදනය', // NEEDS REVIEW
  tplAdvisoryDesc: 'අඩු අවදානම් ජල මට්ටම් නිරීක්ෂණය', // NEEDS REVIEW
  hazardTypeLabel: 'අනතුරු වර්ගය', // NEEDS REVIEW
  alertLevelLabel: 'අනතුරු මට්ටම', // NEEDS REVIEW
  safeLocationInputLabel: 'ආරක්ෂිත ස්ථානය', // NEEDS REVIEW
  replyWindowInputLabel: 'කාලය (මි)', // NEEDS REVIEW
  dispatchingLabel: 'යවමින්…', // NEEDS REVIEW
  dispatchAlertBtn: 'අනතුරු ඇඟවීම යවන්න', // NEEDS REVIEW

  recordReplyTitle: 'දුරකථන / සංචාර පිළිතුර සටහන් කරන්න', // NEEDS REVIEW
  helpTypeOptionalLabel: 'උදව් වර්ගය (විකල්ප)', // NEEDS REVIEW
  notSpecifiedOption: 'සඳහන් කර නැත', // NEEDS REVIEW
  officerNoteLabel: 'නිලධාරී සටහන (විකල්ප)', // NEEDS REVIEW
  officerNotePlaceholder: 'උදා. 10:15ට දුරකථනයෙන් තහවුරු කළා', // NEEDS REVIEW
  saveReplyBtn: 'පිළිතුර සුරකින්න', // NEEDS REVIEW
  savingLabel: 'සුරකිමින්…', // NEEDS REVIEW

  assistedRegTitle: 'සහාය ලියාපදිංචිය', // NEEDS REVIEW
  assistedRegSubtitle: 'ස්මාර්ට් දුරකථනයක් නොමැති නිවෙස් සඳහා', // NEEDS REVIEW
  assistedElderlyShort: 'වැඩිහිටි', // NEEDS REVIEW
  assistedInfantShort: 'ළදරු', // NEEDS REVIEW
  assistedMobilityShort: 'සංචලන', // NEEDS REVIEW
  assistedConsentText: 'අනුකරණ අනතුරු ඇඟවීම් සඳහා තොරතුරු ගබඩා කිරීමට නිවස එකඟතාවය ලබා දී ඇත.', // NEEDS REVIEW
  assistedConsentError: 'ලියාපදිංචි කිරීමට පෙර නිවස එකඟ වූ බව තහවුරු කරන්න.', // NEEDS REVIEW

  smsLogTitle: 'SMS යැවීම් සටහන්', // NEEDS REVIEW
  smsLogSubtitle: 'අනුකරණ පණිවිඩ පෙරදසුන — සැබෑ SMS යවනු නොලැබේ.', // NEEDS REVIEW
  smsSearchPlaceholder: 'නිවස හෝ පණිවිඩය සොයන්න…', // NEEDS REVIEW
  smsMessageCount: (count) => `පණිවිඩ ${count}`, // NEEDS REVIEW
  smsEmptyTitle: 'අනුකරණ SMS සටහන් හමු නොවීය', // NEEDS REVIEW
  smsEmptyOfficer: 'අනතුරු ඇඟවීමක් නිකුත් කළ විට පණිවිඩ ස්වයංක්‍රීයව සටහන් වේ.', // NEEDS REVIEW
  smsEmptyResident: 'ඔබේ නිවසට යවන පණිවිඩ මෙහි දිස්වනු ඇත.', // NEEDS REVIEW
  smsHandsetTitle: 'අනුකරණ දුරකථන පෙරදසුන', // NEEDS REVIEW
  smsAlertHeader: 'SafeStep අනතුරු ඇඟවීම', // NEEDS REVIEW
  smsToPrefix: 'වෙත', // NEEDS REVIEW
  smsSimulatedTag: 'අනුකරණය', // NEEDS REVIEW
  copyBtn: 'පිටපත් කරන්න', // NEEDS REVIEW
  copiedBtn: 'පිටපත් කළා', // NEEDS REVIEW
  langEnglish: 'ඉංග්‍රීසි', // NEEDS REVIEW
  langSinhala: 'සිංහල', // NEEDS REVIEW
  langTamil: 'දෙමළ', // NEEDS REVIEW
};

// NEEDS REVIEW: All Tamil translations below must be checked by a fluent Tamil speaker before real use.
const ta: Translations = {
  langName: 'தமிழ்',
  disclaimer: 'உருவகப்படுத்தப்பட்ட எச்சரிக்கை, அதிகாரப்பூர்வ அறிவிப்பு அல்ல', // NEEDS REVIEW
  appTagline: 'வீடுகளுக்குத் தெளிவான நடவடிக்கை. அதிகாரிகளுக்கு நேரடித் தகவல்.', // NEEDS REVIEW
  brandSubtitle: 'சமூக எச்சரிக்கை மற்றும் பொறுப்புக்கூறல்', // NEEDS REVIEW
  signIn: 'உள்நுழைய', // NEEDS REVIEW
  signUp: 'குடியிருப்பாளர் கணக்கை உருவாக்க', // NEEDS REVIEW
  signUpTab: 'பதிவு செய்', // NEEDS REVIEW
  signOut: 'வெளியேறு', // NEEDS REVIEW
  dismiss: 'மூடு', // NEEDS REVIEW
  signedIn: 'வெற்றிகரமாக உள்நுழைந்தீர்கள்.', // NEEDS REVIEW
  registered: 'கணக்கு உருவாக்கப்பட்டது. நீங்கள் உள்நுழைந்துள்ளீர்கள்.', // NEEDS REVIEW
  verifyEmail: 'உள்நுழையும் முன் உறுதிப்படுத்தல் இணைப்புக்கு உங்கள் மின்னஞ்சலைப் பார்க்கவும்.', // NEEDS REVIEW
  signOutPrompt: 'SafeStep இலிருந்து வெளியேறவா? சேமிக்காத மாற்றங்கள் இழக்கப்படும்.', // NEEDS REVIEW
  signedOut: 'நீங்கள் வெளியேறிவிட்டீர்கள்.', // NEEDS REVIEW
  resetPrompt: 'இந்த உலாவியில் மாதிரித் தரவை மீட்டமைக்கவா? உங்கள் மாற்றங்களும் நீங்கள் உருவாக்கிய கணக்குகளும் நீக்கப்படும்.', // NEEDS REVIEW
  actionFailed: 'இந்தச் செயலை முடிக்க முடியவில்லை. மீண்டும் முயலவும்.', // NEEDS REVIEW
  deletedNotice: 'வீட்டுப் பதிவு நீக்கப்பட்டது.', // NEEDS REVIEW
  followUpReopened: 'பின்தொடர்வு மீண்டும் திறக்கப்பட்டது.', // NEEDS REVIEW
  dispatchPrompt: 'இந்தப் பகுதியின் அனைத்து வீடுகளுக்கும் இந்த மாதிரி எச்சரிக்கையை அனுப்பவா?', // NEEDS REVIEW
  copyFailed: 'செய்தியை நகலெடுக்க முடியவில்லை.', // NEEDS REVIEW
  email: 'மின்னஞ்சல் முகவரி', // NEEDS REVIEW
  password: 'கடவுச்சொல்', // NEEDS REVIEW
  passwordPlaceholder: 'குறைந்தது 6 எழுத்துகள்', // NEEDS REVIEW
  fullName: 'உங்கள் முழுப் பெயர்', // NEEDS REVIEW
  phoneOptional: 'தொலைபேசி எண் (விருப்பமானது)', // NEEDS REVIEW

  authWelcomeTitle: 'SafeStep இல் உள்நுழைய', // NEEDS REVIEW
  authWelcomeSubtitle: 'உங்கள் பகுதியின் நேரடி எச்சரிக்கைகளைப் பார்க்க அல்லது வீட்டுப் பதில்களை நிர்வகிக்க உள்நுழையவும்.', // NEEDS REVIEW
  authSignupTitle: 'குடியிருப்பாளர் கணக்கை உருவாக்க', // NEEDS REVIEW
  authSignupSubtitle: 'எச்சரிக்கைகளைப் பெறவும் உங்கள் வீட்டைப் பாதுகாக்கவும் ஒருமுறை பதிவு செய்யுங்கள்.', // NEEDS REVIEW
  authSecurityNote: 'பொதுப் பதிவு குடியிருப்பாளர் கணக்குகளை மட்டுமே உருவாக்கும். RLS மூலம் பாதுகாக்கப்படுகிறது.', // NEEDS REVIEW
  authPlatformLabel: 'SafeStep தளம்', // NEEDS REVIEW
  authHeroTitle: 'ஒவ்வொரு எச்சரிக்கையையும் உறுதியான பதிலாக மாற்றுங்கள்.', // NEEDS REVIEW
  authHeroBody:
    'தமிழ், சிங்களம் மற்றும் ஆங்கிலத்தில் தெளிவான வெள்ளம் மற்றும் மண்சரிவு நடவடிக்கைகள். அதிகாரிகளுக்கு வெளிப்படையான முன்னுரிமைப் பட்டியல்.', // NEEDS REVIEW
  authPreviewQueueTitle: 'நேரடி முன்னுரிமை வரிசை', // NEEDS REVIEW
  authPreviewSynced: 'ஒத்திசைந்தது', // NEEDS REVIEW
  authPreviewNeedHelp: 'உதவி தேவை · மருத்துவம் · முதியவர்', // NEEDS REVIEW
  authPreviewNeedHelpSub: '180 புள்ளி', // NEEDS REVIEW
  authPreviewNoResponse: 'பதில் இல்லை · உயர் · நடமாட்டம்', // NEEDS REVIEW
  authPreviewNoResponseSub: '100 புள்ளி', // NEEDS REVIEW
  authPreviewSafe: 'பாதுகாப்பு · உறுதிசெய்யப்பட்டது', // NEEDS REVIEW
  authPreviewSafeSub: 'கடைசி', // NEEDS REVIEW
  authPreviewLast: 'கடைசி', // NEEDS REVIEW
  authFeatureBuddyTitle: 'தனியுரிமை காக்கும் நண்பர் சரிபார்ப்பு', // NEEDS REVIEW
  authFeatureBuddyBody: 'பதில் நேரம் முடிந்தால் அண்டை வீட்டாருக்கு வீட்டின் பெயர் மட்டுமே தெரியும்.', // NEEDS REVIEW
  authFeatureOfflineTitle: 'ஆஃப்லைன் சேமித்த பதில்', // NEEDS REVIEW
  authFeatureOfflineBody: 'தோல்வியடைந்த பதில்கள் சாதனத்தில் சேமிக்கப்பட்டு இணையம் வந்ததும் தானாக அனுப்பப்படும்.', // NEEDS REVIEW
  authQuickAccess: 'விரைவு அணுகல் கணக்குகள்', // NEEDS REVIEW
  authShowPassword: 'கடவுச்சொல்லைக் காட்டு', // NEEDS REVIEW
  authHidePassword: 'கடவுச்சொல்லை மறை', // NEEDS REVIEW

  workspaceLabel: 'பணியிடம்', // NEEDS REVIEW
  preferencesLabel: 'விருப்பங்கள்', // NEEDS REVIEW
  officerConsole: 'அதிகாரி பலகை', // NEEDS REVIEW
  residentPortal: 'குடியிருப்பாளர் தளம்', // NEEDS REVIEW
  pageResidentAlerts: 'குடியிருப்பாளர் எச்சரிக்கைகள்', // NEEDS REVIEW
  pageCommandDashboard: 'கட்டுப்பாட்டு பலகை', // NEEDS REVIEW
  pageSmsDispatchLog: 'SMS அனுப்புதல் பதிவு', // NEEDS REVIEW
  syncedLabel: 'ஒத்திசைந்தது', // NEEDS REVIEW
  offlineTestOn: 'ஆஃப்லைன் சோதனை இயக்கம்', // NEEDS REVIEW
  connectionLive: 'இணைப்பு நேரலையில்', // NEEDS REVIEW
  resetData: 'தரவை மீட்டமை', // NEEDS REVIEW
  dataResetDone: 'மீட்டமைக்கப்பட்டது', // NEEDS REVIEW

  activeAlertHeading: 'செயலில் உள்ள எச்சரிக்கை', // NEEDS REVIEW
  safetyStatusHeading: 'பாதுகாப்பு நிலை', // NEEDS REVIEW
  completeProfileTitle: 'உங்கள் வீட்டு விவரங்களை நிறைவு செய்க', // NEEDS REVIEW
  completeProfileBody:
    'எச்சரிக்கைகளைப் பெறவும் உடனடிப் பதில் அனுப்பவும் உங்கள் பகுதி, மொழி மற்றும் தேவைகளைப் பதிவு செய்யுங்கள்.', // NEEDS REVIEW
  registerHouseholdBtn: 'வீட்டைப் பதிவு செய்', // NEEDS REVIEW
  noActiveAlertTitle: 'உங்கள் பகுதிக்குத் திறந்த எச்சரிக்கை இல்லை', // NEEDS REVIEW
  noActiveAlertBody:
    'உங்கள் பகுதிக்கு வெள்ளம் அல்லது மண்சரிவு எச்சரிக்கை வழங்கப்பட்டால், பாதுகாப்பு நடவடிக்கைகள் மற்றும் பதில் பொத்தான்கள் இங்கே தோன்றும்.', // NEEDS REVIEW
  alertTitle: (hazard, level) =>
    `${level === 'high' ? 'உயர்' : level === 'medium' ? 'நடுத்தர' : 'குறைந்த'} ${hazard === 'flood' ? 'வெள்ளம்' : 'மண்சரிவு'} எச்சரிக்கை`, // NEEDS REVIEW
  actionMessage: (hazard, level, safeLocation) => {
    // NEEDS REVIEW
    if (hazard === 'flood') {
      if (level === 'high') {
        return `உடனடியாக உயர்ந்த நிலம் வழியாக ${safeLocation} பகுதிக்குச் செல்லுங்கள். வெள்ள நீரில் நடக்கவோ வாகனம் ஓட்டவோ வேண்டாம். பாதுகாப்பாக இருந்தால் மின் இணைப்பைத் துண்டிக்கவும்.`;
      }
      if (level === 'medium') {
        return `மருந்துகள், ஆவணங்கள் மற்றும் மின் விளக்குகளைத் தயார் செய்யுங்கள். நீர் உயர்ந்தால் ${safeLocation} பகுதிக்குச் செல்லத் தயாராக இருங்கள்.`;
      }
      return `வடிகால்கள் மற்றும் தாழ்வான சாலைகளில் நீர் மட்டத்தைக் கவனியுங்கள். பாதுகாப்பான இடம்: ${safeLocation}.`;
    }
    if (level === 'high') {
      return `சரிவுகள் மற்றும் உறுதியற்ற மலைப் பகுதிகளில் இருந்து உடனடியாக வெளியேறி ${safeLocation} பகுதிக்குச் செல்லுங்கள்.`;
    }
    if (level === 'medium') {
      return `மலைச்சரிவு சுவர்களில் இருந்து விலகி இருங்கள். தேவைப்பட்டால் ${safeLocation} பகுதிக்குச் செல்லத் தயாராகுங்கள்.`;
    }
    return `கனமழையின் போது சரிவுகளில் இருந்து விலகி இருங்கள். பாதுகாப்பான இடம்: ${safeLocation}.`;
  },
  actionSteps: (hazard, level, safeLocation) => {
    // NEEDS REVIEW
    if (hazard === 'flood') {
      if (level === 'high') {
        return [
          `உயர்ந்த நிலம் வழியாக ${safeLocation} பகுதிக்குச் செல்லுங்கள்.`,
          'வெள்ள நீரில் நடக்கவோ வாகனம் ஓட்டவோ வேண்டாம்.',
          'பாதுகாப்பாக இருந்தால் மட்டும் மின் இணைப்பைத் துண்டிக்கவும்.',
        ];
      }
      if (level === 'medium') {
        return [
          'மருந்துகள், ஆவணங்கள், தண்ணீர் மற்றும் டார்ச்சை தயாரிக்கவும்.',
          `நீர் உயர்ந்தால் ${safeLocation} செல்லத் தயாராக இருங்கள்.`,
          'கைபேசிகளை சார்ஜ் செய்து வைத்திருங்கள்.',
        ];
      }
      return [
        'வடிகால்கள் மற்றும் தாழ்வான சாலைகளின் நீர் மட்டத்தைக் கவனியுங்கள்.',
        `${safeLocation} பாதுகாப்பான இடமாக குறித்துக் கொள்ளுங்கள்.`,
      ];
    }
    if (level === 'high') {
      return [
        `சரிவுகளை விட்டு ${safeLocation} பகுதிக்குச் செல்லுங்கள்.`,
        'சுவர் விரிசல்கள் அல்லது சேறு ஓட்டத்தைக் கவனியுங்கள்.',
        'முதியவர்கள் மற்றும் நடமாட்ட உதவியுள்ளவர்களுக்கு முதலில் உதவுங்கள்.',
      ];
    }
    if (level === 'medium') {
      return [
        'மலைச்சரிவு சுவர்களில் இருந்து விலகி ஓய்வெடுக்கவும்.',
        `${safeLocation} செல்ல அத்தியாவசிய பொருட்களைத் தயார் செய்யவும்.`,
        'நில அதிர்வு அல்லது விரிசல் ஒலியைக் கவனியுங்கள்.',
      ];
    }
    return [
      'கனமழையின் போது ஈரமான சரிவுகளில் இருந்து விலகி இருங்கள்.',
      `${safeLocation} பாதுகாப்பான இடமாக குறித்துக் கொள்ளுங்கள்.`,
    ];
  },
  recommendedStepsLabel: 'பரிந்துரைக்கப்பட்ட நடவடிக்கைகள்', // NEEDS REVIEW
  safeLocationLabel: 'குறிப்பிட்ட பாதுகாப்பான இடம்', // NEEDS REVIEW
  replyWithin: (minutes) => `${minutes} நிமிடங்களுக்குள் பதிலளிக்கவும்`, // NEEDS REVIEW
  timeLeftShort: (minutes) => `${minutes}நி மீதம்`, // NEEDS REVIEW
  timeLeftFull: (minutes) => `பதிலளிக்க ${minutes} நிமிடங்கள் உள்ளன`, // NEEDS REVIEW
  timeOverdueShort: (minutes) => `+${minutes}நி`, // NEEDS REVIEW
  timeOverdueFull: (minutes) => `பதில் நேரம் ${minutes} நிமிடங்கள் கடந்துவிட்டது`, // NEEDS REVIEW
  dueLabel: 'முடிந்தது', // NEEDS REVIEW
  elapsedTime: 'பதிலளிக்கும் நேரம் முடிந்தது', // NEEDS REVIEW
  iAmSafe: 'நான் பாதுகாப்பாக உள்ளேன்', // NEEDS REVIEW
  iNeedHelp: 'எனக்கு உதவி தேவை', // NEEDS REVIEW
  changeReply: 'எச்சரிக்கை திறந்திருக்கும் வரை எப்போது வேண்டுமானாலும் பதிலை மாற்றலாம்.', // NEEDS REVIEW
  currentStatusLabel: 'உங்கள் தற்போதைய நிலை', // NEEDS REVIEW
  statusNone: 'இன்னும் பதில் இல்லை', // NEEDS REVIEW
  statusSafe: 'பாதுகாப்பாக உள்ளேன்', // NEEDS REVIEW
  statusNeedHelp: 'உதவி தேவை', // NEEDS REVIEW
  reportedBySelf: 'உங்கள் வீட்டிலிருந்து அனுப்பப்பட்டது', // NEEDS REVIEW
  reportedByBuddy: 'அண்டை நண்பர் அறிவித்தார் (உங்கள் பதில் இதற்கு முதன்மை பெறும்)', // NEEDS REVIEW
  reportedByOfficer: 'அதிகாரி பதிவு செய்தார் (தொலைபேசி/நேரில்)', // NEEDS REVIEW
  helpTypeTitle: 'எந்த உதவி தேவை? (விருப்பமானது)', // NEEDS REVIEW
  helpTypeSubtitle: 'அவசரமானால் இதைத் தவிர்க்கவும் — உங்கள் கோரிக்கை உடனே அனுப்பப்படும்.', // NEEDS REVIEW
  needMedical: 'மருத்துவ உதவி', // NEEDS REVIEW
  needTransport: 'போக்குவரத்து', // NEEDS REVIEW
  needSupplies: 'அத்தியாவசிய பொருட்கள்', // NEEDS REVIEW
  hintPriority20: '+20 புள்ளி', // NEEDS REVIEW
  hintEvacuation: 'வெளியேற்றம்', // NEEDS REVIEW
  hintEssentials: 'அத்தியாவசியம்', // NEEDS REVIEW
  sendNeedHelpNow: '"எனக்கு உதவி தேவை" என அனுப்புக', // NEEDS REVIEW
  cancel: 'ரத்து செய்க', // NEEDS REVIEW
  sending: 'பதில் அனுப்பப்படுகிறது…', // NEEDS REVIEW
  replySavedLocallyTitle: 'இன்னும் அனுப்பப்படவில்லை — இச்சாதனத்தில் சேமிக்கப்பட்டது', // NEEDS REVIEW
  replySavedLocallyBody: 'இணையம் திரும்பியதும் தானாக அனுப்பப்படும். இது இன்னும் சேவையகத்தில் பதிவு செய்யப்படவில்லை.', // NEEDS REVIEW
  queuedLabel: 'வரிசையில்', // NEEDS REVIEW
  attemptLabel: 'முயற்சி', // NEEDS REVIEW
  retryNow: 'மீண்டும் முயற்சிக்கவும்', // NEEDS REVIEW
  sendFailedTitle: 'பதிலை அனுப்ப முடியவில்லை', // NEEDS REVIEW
  sendFailedBody: 'உங்கள் இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', // NEEDS REVIEW
  replyUpdatedBanner: 'உங்கள் பதில் பதிவு செய்யப்பட்டது.', // NEEDS REVIEW
  editShort: 'திருத்து', // NEEDS REVIEW
  noExtraNeeds: 'கூடுதல் உதவித் தேவைகள் பதிவு செய்யப்படவில்லை.', // NEEDS REVIEW

  buddySectionTitle: 'அண்டை நண்பர் சரிபார்ப்பு', // NEEDS REVIEW
  buddySafetyNotice: 'முதலில் தொலைபேசியில் அழைக்கவும். ஒருபோதும் வெள்ளத்திலோ ஆபத்தான இடத்திலோ நுழைய வேண்டாம்.', // NEEDS REVIEW
  buddyPendingNominationsTitle: 'நண்பர் அழைப்புகள்', // NEEDS REVIEW
  buddyInvitedYou: (name) => `${name} உங்களை நண்பராக அழைத்துள்ளார்.`, // NEEDS REVIEW
  buddyAccept: 'ஏற்றுக்கொள்க', // NEEDS REVIEW
  buddyDecline: 'நிராகரிக்க', // NEEDS REVIEW
  buddyAcceptedNotice: 'நண்பர் சரிபார்ப்பு அழைப்பு ஏற்கப்பட்டது.', // NEEDS REVIEW
  buddyDeclinedNotice: 'அழைப்பு நிராகரிக்கப்பட்டது.', // NEEDS REVIEW
  buddyCheckTitle: 'அண்டை வீட்டார் இன்னும் பதிலளிக்கவில்லை', // NEEDS REVIEW
  buddyCheckShort: (minutes) => `${minutes} நிமிடங்களில் பதில் இல்லை. முதலில் அழைத்து அறிவிக்கவும்:`, // NEEDS REVIEW
  buddyCheckBody: (name) =>
    `${name} குறிப்பிட்ட நேரத்தில் பதிலளிக்கவில்லை. முதலில் அழைத்துப் பேசி நிலையை அறிவிக்கவும்.`, // NEEDS REVIEW
  buddyReportSafe: 'பாதுகாப்பு', // NEEDS REVIEW
  buddyReportHelp: 'உதவி தேவை', // NEEDS REVIEW
  buddyReportRecorded: (name) => `${name} க்கான நண்பர் அறிக்கை பதிவு செய்யப்பட்டது.`, // NEEDS REVIEW
  buddyNoRequests: 'தற்போது நண்பர் சரிபார்ப்பு கோரிக்கைகள் இல்லை.', // NEEDS REVIEW
  buddySourceBadge: 'நண்பர்', // NEEDS REVIEW
  officerSourceBadge: 'அதிகாரி', // NEEDS REVIEW

  registrationTitle: 'உங்கள் வீட்டு விவரங்கள்', // NEEDS REVIEW
  registrationSubtitle: 'அவசர காலங்களில் முன்னுரிமை அளிக்க இந்த விவரங்களைப் புதுப்பித்த நிலையில் வைத்திருங்கள்.', // NEEDS REVIEW
  yourHouseholdFallback: 'உங்கள் வீடு', // NEEDS REVIEW
  selectAreaFallback: 'பகுதியைத் தேர்ந்தெடுக்கவும்', // NEEDS REVIEW
  priorityBonusLabel: 'முன்னுரிமை புள்ளிகள்', // NEEDS REVIEW
  ptsShort: 'புள்ளி', // NEEDS REVIEW
  householdPrivacyNote:
    'இவ்விவரங்களை உங்கள் வீடும் நியமிக்கப்பட்ட அதிகாரிகளும் மட்டுமே பார்க்க முடியும். மற்றவர்கள் உங்கள் தொலைபேசி அல்லது தேவைகளைப் பார்க்க முடியாது.', // NEEDS REVIEW
  dangerZoneTitle: 'ஆபத்துப் பகுதி', // NEEDS REVIEW
  dangerZoneBody: 'உங்கள் வீட்டு விவரங்கள், பதில்கள் மற்றும் SMS பதிவுகளை நிரந்தரமாக நீக்கும்.', // NEEDS REVIEW
  identitySectionTitle: 'அடையாளம் & பகுதி', // NEEDS REVIEW
  identitySectionSubtitle: 'உங்கள் பகுதிக்கு எச்சரிக்கைகளை அனுப்ப பயன்படுகிறது.', // NEEDS REVIEW
  householdName: 'வீட்டின் பெயர்', // NEEDS REVIEW
  areaLabel: 'பகுதி', // NEEDS REVIEW
  addressLabel: 'முகவரி / அடையாளம் (விருப்பமானது)', // NEEDS REVIEW
  preferredLanguage: 'விருப்ப மொழி', // NEEDS REVIEW
  supportNeedsTitle: 'வீட்டுத் தேவைகள்', // NEEDS REVIEW
  supportNeedsSubtitle: 'பாதிக்கப்படக்கூடிய வீடுகளுக்கு நியாயமான முன்னுரிமை அளிக்க உதவுகிறது.', // NEEDS REVIEW
  hasElderly: 'முதியவர் (65+)', // NEEDS REVIEW
  hasInfant: 'கைக்குழந்தை அல்லது சிறிய குழந்தை', // NEEDS REVIEW
  needsMobilityHelp: 'நடமாட்ட உதவி தேவை', // NEEDS REVIEW
  buddyNominationLabel: 'அதே பகுதியில் அண்டை நண்பர் (விருப்பமானது)', // NEEDS REVIEW
  buddyNominationNone: 'நண்பர் தேர்ந்தெடுக்கப்படவில்லை', // NEEDS REVIEW
  buddyNominationHint: 'அவர் ஏற்க வேண்டும். நேரம் முடிந்தால் உங்கள் வீட்டின் பெயர் மட்டுமே அவர்களுக்குத் தெரியும்.', // NEEDS REVIEW
  buddyAcceptedBadge: 'ஏற்றுக்கொண்டார்', // NEEDS REVIEW
  buddyPendingBadge: 'ஒப்புதலுக்காகக் காத்திருக்கிறது', // NEEDS REVIEW
  consentText: 'இந்த SafeStep முன்மாதிரியில் உருவகப்படுத்தப்பட்ட எச்சரிக்கைகளுக்காக எனது வீட்டு விவரங்களைச் சேமிக்க சம்மதிக்கிறேன்.', // NEEDS REVIEW
  consentRequiredError: 'சேமிக்கும் முன் சம்மதப் பெட்டியைத் தேர்ந்தெடுக்கவும்.', // NEEDS REVIEW
  saveHousehold: 'விவரங்களைச் சேமிக்கவும்', // NEEDS REVIEW
  householdSavedNotice: 'வீட்டு விவரங்கள் சேமிக்கப்பட்டன.', // NEEDS REVIEW
  deleteHousehold: 'எனது வீட்டுப் பதிவை நீக்கவும்', // NEEDS REVIEW
  deleteConfirmTitle: 'வீட்டுப் பதிவை நீக்கவா?', // NEEDS REVIEW
  deleteConfirmBody: 'இது உங்கள் வீட்டு விவரங்கள் மற்றும் பதில்களை நிரந்தரமாக நீக்கும்.', // NEEDS REVIEW
  keepRecord: 'வைத்திருக்கவும்', // NEEDS REVIEW
  confirmDelete: 'ஆம், நிரந்தரமாக நீக்கு', // NEEDS REVIEW

  hazardFlood: 'வெள்ளம்', // NEEDS REVIEW
  hazardLandslide: 'மண்சரிவு', // NEEDS REVIEW
  levelHigh: 'உயர்', // NEEDS REVIEW
  levelMedium: 'நடுத்தர', // NEEDS REVIEW
  levelLow: 'குறைந்த', // NEEDS REVIEW

  navHome: 'எச்சரிக்கைகள்', // NEEDS REVIEW
  navHousehold: 'வீடு', // NEEDS REVIEW
  navSmsLog: 'SMS பதிவு', // NEEDS REVIEW
  navOfficer: 'கட்டுப்பாட்டு பலகை', // NEEDS REVIEW
  simulateOfflineLabel: 'ஆஃப்லைன் சோதனை', // NEEDS REVIEW
  onlineStatus: 'ஆன்லைன்', // NEEDS REVIEW
  offlineStatus: 'ஆஃப்லைன்', // NEEDS REVIEW
  loading: 'ஏற்றப்படுகிறது…', // NEEDS REVIEW
  recentClosedTitle: 'சமீபத்தில் மூடப்பட்ட எச்சரிக்கைகள்', // NEEDS REVIEW

  officerTitle: 'கட்டுப்பாட்டு பலகை', // NEEDS REVIEW
  liveLabel: 'நேரலை', // NEEDS REVIEW
  noAssignedAreas: 'ஒதுக்கப்பட்ட பகுதிகள் இல்லை', // NEEDS REVIEW
  disclaimerNoteShort: 'உருவகப்படுத்தப்பட்ட எச்சரிக்கைகள், அதிகாரப்பூர்வ அறிவிப்புகள் அல்ல', // NEEDS REVIEW
  assistedRegisterBtn: 'உதவிப் பதிவு', // NEEDS REVIEW
  issueAlertBtn: 'எச்சரிக்கை வெளியிடு', // NEEDS REVIEW
  issueFirstAlertBtn: 'முதல் எச்சரிக்கையை வெளியிடு', // NEEDS REVIEW
  noAlertsTitle: 'இன்னும் எச்சரிக்கைகள் இல்லை', // NEEDS REVIEW
  noAlertsBody: 'பதில் பதிவுகள் மற்றும் SMS முன்னோட்டங்களை உருவாக்க வார்ப்புருவைப் பயன்படுத்தவும்.', // NEEDS REVIEW
  statusOpen: 'திறந்தது', // NEEDS REVIEW
  statusClosed: 'மூடப்பட்டது', // NEEDS REVIEW
  kpiNeedHelp: 'உதவி தேவை', // NEEDS REVIEW
  kpiNeedHelpSub: (pct) => `பகுதியில் ${pct}%`, // NEEDS REVIEW
  kpiNoResponse: 'பதில் இல்லை', // NEEDS REVIEW
  kpiNoResponseSub: (pct) => `${pct}% பதிலுக்காகக் காத்திருக்கிறது`, // NEEDS REVIEW
  kpiSafe: 'பாதுகாப்பு', // NEEDS REVIEW
  kpiSafeSub: (pct) => `${pct}% பாதுகாப்பாக உறுதி`, // NEEDS REVIEW
  kpiAccounted: 'கணக்கிடப்பட்டது', // NEEDS REVIEW
  windowShort: (minutes) => `${minutes}நி நேரம்`, // NEEDS REVIEW
  closeAlertBtn: 'மூடி சுருக்கம் பார்', // NEEDS REVIEW
  closedSummaryBadge: 'மூடப்பட்டது · சுருக்கம் செயலில்', // NEEDS REVIEW
  closedSummaryTitle: 'மூடப்பட்ட எச்சரிக்கை பதில் சுருக்கம்', // NEEDS REVIEW
  closedAtLabel: 'மூடப்பட்டது', // NEEDS REVIEW
  medianReplyLabel: 'சராசரி பதில் நேரம்', // NEEDS REVIEW
  buddyReportsLabel: 'நண்பர் அறிக்கைகள்', // NEEDS REVIEW
  neverReachedLabel: 'தொடர்பு கிடைக்காதவை', // NEEDS REVIEW
  filterAll: 'அனைத்தும்', // NEEDS REVIEW
  filterSilent: 'பதில் இல்லை', // NEEDS REVIEW
  filterBuddy: 'நண்பர்', // NEEDS REVIEW
  searchHouseholdsPlaceholder: 'வீடு, தொலைபேசி அல்லது காரணம் தேடு…', // NEEDS REVIEW
  noMatchesFilter: 'இந்த வடிப்பானுக்குப் பொருந்தும் வீடுகள் இல்லை', // NEEDS REVIEW
  clearFilters: 'வடிப்பான்களை நீக்கு', // NEEDS REVIEW
  colRank: 'தரவரிசை', // NEEDS REVIEW
  colScore: 'புள்ளி', // NEEDS REVIEW
  colHousehold: 'வீடு', // NEEDS REVIEW
  colStatus: 'நிலை', // NEEDS REVIEW
  colReasons: 'முன்னுரிமை காரணங்கள்', // NEEDS REVIEW
  colUpdated: 'புதுப்பித்தது', // NEEDS REVIEW
  colActions: 'செயல்கள்', // NEEDS REVIEW
  followedUpLabel: 'பின்தொடரப்பட்டது', // NEEDS REVIEW
  actionReply: 'பதில்', // NEEDS REVIEW
  actionRecordReply: 'பதில் பதிவு செய்', // NEEDS REVIEW
  actionFollowUp: 'பின்தொடர்', // NEEDS REVIEW
  actionDone: 'முடிந்தது', // NEEDS REVIEW
  loadMoreBtn: (count) => `மேலும் காட்டு (${count} மீதம்)`, // NEEDS REVIEW
  closeModalTitle: 'இந்த எச்சரிக்கையை மூடவா?', // NEEDS REVIEW
  closeModalBody:
    'குடியிருப்பாளர்கள் இனி பதில்களை மாற்ற முடியாது, மேலும் இறுதிப் பதில் சுருக்கம் காட்டப்படும்.', // NEEDS REVIEW
  keepOpenBtn: 'திறந்து வை', // NEEDS REVIEW
  closingLabel: 'மூடப்படுகிறது…', // NEEDS REVIEW
  closeAlertConfirmBtn: 'எச்சரிக்கையை மூடு', // NEEDS REVIEW
  alertIssuedToast: 'எச்சரிக்கை வெளியிடப்பட்டது! பதில்களும் SMS பதிவுகளும் உருவாக்கப்பட்டன.', // NEEDS REVIEW
  alertClosedToast: 'எச்சரிக்கை மூடப்பட்டது. சுருக்கம் இப்போது கிடைக்கிறது.', // NEEDS REVIEW
  officerReplySavedToast: 'தொலைபேசி/நேரடி பதில் அதிகாரி பதிவாகச் சேமிக்கப்பட்டது.', // NEEDS REVIEW
  assistedRegSavedToast: 'ஒப்புதலுடன் வீடு பதிவு செய்யப்பட்டது.', // NEEDS REVIEW

  createAlertTitle: 'எச்சரிக்கை வெளியிடு', // NEEDS REVIEW
  createAlertSubtitle: 'எச்சரிக்கை + பதில்கள் + SMS பதிவு ஒரே நேரத்தில்', // NEEDS REVIEW
  quickTemplatesLabel: 'விரைவு வார்ப்புருக்கள்', // NEEDS REVIEW
  tplFloodHighTitle: 'உயர் வெள்ள வெளியேற்றம்', // NEEDS REVIEW
  tplFloodHighDesc: 'உடனே உயர்ந்த நிலத்திற்குச் செல்லவும்', // NEEDS REVIEW
  tplFloodMedTitle: 'வெள்ள கண்காணிப்பு', // NEEDS REVIEW
  tplFloodMedDesc: 'அத்தியாவசியப் பொருட்களைத் தயார் செய்', // NEEDS REVIEW
  tplLandslideHighTitle: 'மண்சரிவு வெளியேற்றம்', // NEEDS REVIEW
  tplLandslideHighDesc: 'சரிவுகளிலிருந்து உடனே வெளியேறவும்', // NEEDS REVIEW
  tplAdvisoryTitle: 'அறிவுறுத்தல் அறிவிப்பு', // NEEDS REVIEW
  tplAdvisoryDesc: 'குறைந்த அபாய வடிகால் கண்காணிப்பு', // NEEDS REVIEW
  hazardTypeLabel: 'ஆபத்து வகை', // NEEDS REVIEW
  alertLevelLabel: 'எச்சரிக்கை நிலை', // NEEDS REVIEW
  safeLocationInputLabel: 'பாதுகாப்பான இடம்', // NEEDS REVIEW
  replyWindowInputLabel: 'நேரம் (நி)', // NEEDS REVIEW
  dispatchingLabel: 'அனுப்பப்படுகிறது…', // NEEDS REVIEW
  dispatchAlertBtn: 'எச்சரிக்கையை அனுப்பு', // NEEDS REVIEW

  recordReplyTitle: 'தொலைபேசி / நேரடி பதிலைப் பதிவு செய்', // NEEDS REVIEW
  helpTypeOptionalLabel: 'உதவி வகை (விருப்பமானது)', // NEEDS REVIEW
  notSpecifiedOption: 'குறிப்பிடப்படவில்லை', // NEEDS REVIEW
  officerNoteLabel: 'அதிகாரி குறிப்பு (விருப்பமானது)', // NEEDS REVIEW
  officerNotePlaceholder: 'எ.கா. 10:15க்கு அழைப்பில் உறுதி', // NEEDS REVIEW
  saveReplyBtn: 'பதிலைச் சேமி', // NEEDS REVIEW
  savingLabel: 'சேமிக்கப்படுகிறது…', // NEEDS REVIEW

  assistedRegTitle: 'உதவிப் பதிவு', // NEEDS REVIEW
  assistedRegSubtitle: 'ஸ்மார்ட்போன் இல்லாத வீடுகளுக்கு', // NEEDS REVIEW
  assistedElderlyShort: 'முதியவர்', // NEEDS REVIEW
  assistedInfantShort: 'குழந்தை', // NEEDS REVIEW
  assistedMobilityShort: 'நடமாட்டம்', // NEEDS REVIEW
  assistedConsentText: 'உருவகப்படுத்தப்பட்ட எச்சரிக்கைகளுக்காகத் தரவைச் சேமிக்க வீடு ஒப்புதல் அளித்துள்ளது.', // NEEDS REVIEW
  assistedConsentError: 'பதிவு செய்வதற்கு முன் வீட்டின் ஒப்புதலை உறுதிப்படுத்தவும்.', // NEEDS REVIEW

  smsLogTitle: 'SMS அனுப்புதல் பதிவு', // NEEDS REVIEW
  smsLogSubtitle: 'உருவகப்படுத்தப்பட்ட செய்தி முன்னோட்டம் — உண்மையான SMS அனுப்பப்படவில்லை.', // NEEDS REVIEW
  smsSearchPlaceholder: 'வீடு அல்லது செய்தியைத் தேடு…', // NEEDS REVIEW
  smsMessageCount: (count) => `${count} செய்திகள்`, // NEEDS REVIEW
  smsEmptyTitle: 'உருவகப்படுத்தப்பட்ட SMS பதிவுகள் இல்லை', // NEEDS REVIEW
  smsEmptyOfficer: 'எச்சரிக்கை வெளியிடப்படும்போது செய்திகள் தானாகப் பதிவு செய்யப்படும்.', // NEEDS REVIEW
  smsEmptyResident: 'உங்கள் வீட்டிற்கு அனுப்பப்படும் செய்திகள் இங்கே தோன்றும்.', // NEEDS REVIEW
  smsHandsetTitle: 'உருவகப்படுத்தப்பட்ட கைபேசி முன்னோட்டம்', // NEEDS REVIEW
  smsAlertHeader: 'SafeStep எச்சரிக்கை', // NEEDS REVIEW
  smsToPrefix: 'பெறுநர்', // NEEDS REVIEW
  smsSimulatedTag: 'உருவகப்படுத்தப்பட்டது', // NEEDS REVIEW
  copyBtn: 'நகலெடு', // NEEDS REVIEW
  copiedBtn: 'நகலெடுக்கப்பட்டது', // NEEDS REVIEW
  langEnglish: 'ஆங்கிலம்', // NEEDS REVIEW
  langSinhala: 'சிங்களம்', // NEEDS REVIEW
  langTamil: 'தமிழ்', // NEEDS REVIEW
};

export const translations: Record<AppLanguage, Translations> = { en, si, ta };

export function translatePriorityReason(reason: string, t: Translations): string {
  switch (reason) {
    case 'Needs help':
      return t.statusNeedHelp;
    case 'No response':
      return t.filterSilent;
    case 'Safe':
      return t.statusSafe;
    case 'High':
      return t.levelHigh;
    case 'Medium':
      return t.levelMedium;
    case 'Low':
      return t.levelLow;
    case 'Mobility help':
      return t.assistedMobilityShort;
    case 'Elderly':
      return t.assistedElderlyShort;
    case 'Infant':
      return t.assistedInfantShort;
    case 'Medical':
      return t.needMedical;
    default:
      return reason;
  }
}

export function formatSimulatedSmsMessage(
  lang: AppLanguage,
  hazard: HazardType,
  level: AlertLevel,
  safeLocation: string,
  replyMinutes: number,
): string {
  const t = translations[lang];
  return `SafeStep [${t.disclaimer}]: ${t.alertTitle(hazard, level)}. ${t.safeLocationLabel}: ${safeLocation}. ${t.replyWithin(replyMinutes)}.`;
}
