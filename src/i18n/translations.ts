import type { AlertLevel, AppLanguage, HazardType } from '../types/domain';

export interface Translations {
  langName: string;
  disclaimer: string;
  appTagline: string;
  signIn: string;
  signUp: string;
  signOut: string;
  email: string;
  password: string;
  fullName: string;
  phoneOptional: string;
  noActiveAlertTitle: string;
  noActiveAlertBody: string;
  alertTitle: (hazard: HazardType, level: AlertLevel) => string;
  actionMessage: (hazard: HazardType, level: AlertLevel, safeLocation: string) => string;
  safeLocationLabel: string;
  replyWithin: (minutes: number) => string;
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
  sendNeedHelpNow: string;
  cancel: string;
  sending: string;
  replySavedLocallyTitle: string;
  replySavedLocallyBody: string;
  retryNow: string;
  sendFailedTitle: string;
  sendFailedBody: string;
  replyUpdatedBanner: string;
  buddySectionTitle: string;
  buddySafetyNotice: string;
  buddyPendingNominationsTitle: string;
  buddyAccept: string;
  buddyDecline: string;
  buddyCheckTitle: string;
  buddyCheckBody: (name: string) => string;
  buddyReportSafe: string;
  buddyReportHelp: string;
  buddyNoRequests: string;
  registrationTitle: string;
  registrationSubtitle: string;
  householdName: string;
  areaLabel: string;
  addressLabel: string;
  preferredLanguage: string;
  supportNeedsTitle: string;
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
  deleteHousehold: string;
  deleteConfirmTitle: string;
  deleteConfirmBody: string;
  keepRecord: string;
  confirmDelete: string;
  hazardFlood: string;
  hazardLandslide: string;
  levelHigh: string;
  levelMedium: string;
  levelLow: string;
  navHome: string;
  navHousehold: string;
  navSmsLog: string;
  navOfficer: string;
  simulateOfflineLabel: string;
  onlineStatus: string;
  offlineStatus: string;
  loading: string;
  recentClosedTitle: string;
}

const en: Translations = {
  langName: 'English',
  disclaimer: 'Simulated alert, not an official warning',
  appTagline: 'Clear actions for households. Live accountability for officers.',
  signIn: 'Sign in',
  signUp: 'Create resident account',
  signOut: 'Sign out',
  email: 'Email address',
  password: 'Password',
  fullName: 'Your full name',
  phoneOptional: 'Phone number (optional)',
  noActiveAlertTitle: 'No open alert for your area',
  noActiveAlertBody: 'When a simulated flood or landslide alert is issued for your area, your action steps and reply buttons will appear here immediately.',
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
  safeLocationLabel: 'Designated safe location',
  replyWithin: (minutes) => `Please reply within ${minutes} minutes`,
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
  sendNeedHelpNow: 'Send "I need help"',
  cancel: 'Cancel',
  sending: 'Sending reply…',
  replySavedLocallyTitle: 'Not sent yet — saved on this device',
  replySavedLocallyBody: 'Your reply is stored locally and will retry automatically when you are back online. It has NOT been recorded yet.',
  retryNow: 'Retry now',
  sendFailedTitle: 'Reply could not be sent',
  sendFailedBody: 'Please check your connection and tap Retry. Your status has not changed on the server.',
  replyUpdatedBanner: 'Your reply has been recorded.',
  buddySectionTitle: 'Neighbour Buddy Check',
  buddySafetyNotice: 'Phone them first. Never enter floodwater or unstable ground to check on a neighbour.',
  buddyPendingNominationsTitle: 'Buddy check invitations',
  buddyAccept: 'Accept buddy role',
  buddyDecline: 'Decline',
  buddyCheckTitle: 'Neighbour has not replied yet',
  buddyCheckBody: (name) => `${name} has not responded within the reply window. Please phone them first and report their status below.`,
  buddyReportSafe: 'Report Safe',
  buddyReportHelp: 'Report Needs Help',
  buddyNoRequests: 'No buddy check requests right now.',
  registrationTitle: 'Your Household Profile',
  registrationSubtitle: 'Keep these details current so officers can prioritise help during an alert.',
  householdName: 'Household name',
  areaLabel: 'Assigned area',
  addressLabel: 'Street / landmark (optional)',
  preferredLanguage: 'Preferred language',
  supportNeedsTitle: 'Household needs (used only for priority ranking)',
  hasElderly: 'Elderly member (65+)',
  hasInfant: 'Infant or young child',
  needsMobilityHelp: 'Needs mobility assistance',
  buddyNominationLabel: 'Neighbour buddy in the same area (optional)',
  buddyNominationNone: 'No buddy nominated',
  buddyNominationHint: 'Your neighbour must accept. If your reply window expires, they will see only your household name.',
  buddyAcceptedBadge: 'Accepted',
  buddyPendingBadge: 'Waiting for acceptance',
  consentText: 'I consent to storing my household details in this SafeStep competition prototype for simulated alerts and follow-up.',
  consentRequiredError: 'Please tick the consent checkbox before saving.',
  saveHousehold: 'Save household details',
  deleteHousehold: 'Delete my household record',
  deleteConfirmTitle: 'Delete household record?',
  deleteConfirmBody: 'This permanently removes your household, responses, and simulated SMS log entries. This cannot be undone.',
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
};

// NEEDS REVIEW: All Sinhala translations below must be checked by a fluent Sinhala speaker before real use.
const si: Translations = {
  langName: 'සිංහල',
  disclaimer: 'අනුකරණය කළ අනතුරු ඇඟවීමක්, නිල නිවේදනයක් නොවේ', // NEEDS REVIEW
  appTagline: 'නිවෙස් සඳහා පැහැදිලි පියවර. නිලධාරීන් සඳහා සජීවී තොරතුරු.', // NEEDS REVIEW
  signIn: 'ඇතුළු වන්න', // NEEDS REVIEW
  signUp: 'නිවැසි ගිණුමක් සාදන්න', // NEEDS REVIEW
  signOut: 'පිටවන්න', // NEEDS REVIEW
  email: 'විද්‍යුත් තැපැල් ලිපිනය', // NEEDS REVIEW
  password: 'මුරපදය', // NEEDS REVIEW
  fullName: 'ඔබේ සම්පූර්ණ නම', // NEEDS REVIEW
  phoneOptional: 'දුරකථන අංකය (විකල්ප)', // NEEDS REVIEW
  noActiveAlertTitle: 'ඔබේ ප්‍රදේශයට විවෘත අනතුරු ඇඟවීමක් නොමැත', // NEEDS REVIEW
  noActiveAlertBody: 'ඔබේ ප්‍රදේශය සඳහා ගංවතුර හෝ නායයෑම් අනුකරණ අනතුරු ඇඟවීමක් නිකුත් කළ විට, ගත යුතු පියවර සහ පිළිතුරු බොත්තම් මෙහි දිස්වනු ඇත.', // NEEDS REVIEW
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
  safeLocationLabel: 'නම් කළ ආරක්ෂිත ස්ථානය', // NEEDS REVIEW
  replyWithin: (minutes) => `මිනිත්තු ${minutes}ක් ඇතුළත පිළිතුරු දෙන්න`, // NEEDS REVIEW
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
  sendNeedHelpNow: '"මට උදව් අවශ්‍යයි" යවන්න', // NEEDS REVIEW
  cancel: 'අවලංගු කරන්න', // NEEDS REVIEW
  sending: 'පිළිතුර යවමින්…', // NEEDS REVIEW
  replySavedLocallyTitle: 'තවම යවා නැත — මෙම උපාංගයේ සුරැකිණි', // NEEDS REVIEW
  replySavedLocallyBody: 'ඔබ නැවත සබැඳි වූ විට ස්වයංක්‍රීයව නැවත යවනු ඇත. තවමත් සේවාදායකයේ සටහන් වී නැත.', // NEEDS REVIEW
  retryNow: 'නැවත උත්සාහ කරන්න', // NEEDS REVIEW
  sendFailedTitle: 'පිළිතුර යැවීමට නොහැකි විය', // NEEDS REVIEW
  sendFailedBody: 'කරුණාකර ඔබේ අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න.', // NEEDS REVIEW
  replyUpdatedBanner: 'ඔබේ පිළිතුර සටහන් කරන ලදී.', // NEEDS REVIEW
  buddySectionTitle: 'අසල්වැසි මිතුරු පරීක්ෂාව', // NEEDS REVIEW
  buddySafetyNotice: 'පළමුව දුරකථන ඇමතුමක් ගන්න. අසල්වැසියන් බැලීමට කිසිවිටෙක ගංවතුරට හෝ අනාරක්ෂිත ස්ථානවලට ඇතුළු නොවන්න.', // NEEDS REVIEW
  buddyPendingNominationsTitle: 'මිතුරු ආරාධනා', // NEEDS REVIEW
  buddyAccept: 'පිළිගන්න', // NEEDS REVIEW
  buddyDecline: 'ප්‍රතික්ෂේප කරන්න', // NEEDS REVIEW
  buddyCheckTitle: 'අසල්වැසියා තවම පිළිතුරු දී නැත', // NEEDS REVIEW
  buddyCheckBody: (name) => `${name} නියමිත කාලය තුළ පිළිතුරු දී නැත. පළමුව දුරකථන ඇමතුමක් ගෙන තත්ත්වය වාර්තා කරන්න.`, // NEEDS REVIEW
  buddyReportSafe: 'ආරක්ෂිත බව වාර්තා කරන්න', // NEEDS REVIEW
  buddyReportHelp: 'උදව් අවශ්‍ය බව වාර්තා කරන්න', // NEEDS REVIEW
  buddyNoRequests: 'දැනට මිතුරු පරීක්ෂා ඉල්ලීම් නොමැත.', // NEEDS REVIEW
  registrationTitle: 'ඔබේ නිවසේ තොරතුරු', // NEEDS REVIEW
  registrationSubtitle: 'හදිසි අවස්ථාවක ප්‍රමුඛතාවය දීමට මෙම තොරතුරු යාවත්කාලීනව තබන්න.', // NEEDS REVIEW
  householdName: 'නිවසේ නම', // NEEDS REVIEW
  areaLabel: 'ප්‍රදේශය', // NEEDS REVIEW
  addressLabel: 'ලිපිනය / හඳුනාගැනීමේ ස්ථානය (විකල්ප)', // NEEDS REVIEW
  preferredLanguage: 'කැමති භාෂාව', // NEEDS REVIEW
  supportNeedsTitle: 'නිවසේ අවශ්‍යතා', // NEEDS REVIEW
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
};

// NEEDS REVIEW: All Tamil translations below must be checked by a fluent Tamil speaker before real use.
const ta: Translations = {
  langName: 'தமிழ்',
  disclaimer: 'உருவகப்படுத்தப்பட்ட எச்சரிக்கை, அதிகாரப்பூர்வ அறிவிப்பு அல்ல', // NEEDS REVIEW
  appTagline: 'வீடுகளுக்குத் தெளிவான நடவடிக்கை. அதிகாரிகளுக்கு நேரடித் தகவல்.', // NEEDS REVIEW
  signIn: 'உள்நுழைய', // NEEDS REVIEW
  signUp: 'குடியிருப்பாளர் கணக்கை உருவாக்க', // NEEDS REVIEW
  signOut: 'வெளியேறு', // NEEDS REVIEW
  email: 'மின்னஞ்சல் முகவரி', // NEEDS REVIEW
  password: 'கடவுச்சொல்', // NEEDS REVIEW
  fullName: 'உங்கள் முழுப் பெயர்', // NEEDS REVIEW
  phoneOptional: 'தொலைபேசி எண் (விருப்பமானது)', // NEEDS REVIEW
  noActiveAlertTitle: 'உங்கள் பகுதிக்குத் திறந்த எச்சரிக்கை இல்லை', // NEEDS REVIEW
  noActiveAlertBody: 'உங்கள் பகுதிக்கு வெள்ளம் அல்லது மண்சரிவு எச்சரிக்கை வழங்கப்பட்டால், பாதுகாப்பு நடவடிக்கைகள் மற்றும் பதில் பொத்தான்கள் இங்கே தோன்றும்.', // NEEDS REVIEW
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
  safeLocationLabel: 'குறிப்பிட்ட பாதுகாப்பான இடம்', // NEEDS REVIEW
  replyWithin: (minutes) => `${minutes} நிமிடங்களுக்குள் பதிலளிக்கவும்`, // NEEDS REVIEW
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
  sendNeedHelpNow: '"எனக்கு உதவி தேவை" என அனுப்புக', // NEEDS REVIEW
  cancel: 'ரத்து செய்க', // NEEDS REVIEW
  sending: 'பதில் அனுப்பப்படுகிறது…', // NEEDS REVIEW
  replySavedLocallyTitle: 'இன்னும் அனுப்பப்படவில்லை — இச்சாதனத்தில் சேமிக்கப்பட்டது', // NEEDS REVIEW
  replySavedLocallyBody: 'இணையம் திரும்பியதும் தானாக அனுப்பப்படும். இது இன்னும் சேவையகத்தில் பதிவு செய்யப்படவில்லை.', // NEEDS REVIEW
  retryNow: 'மீண்டும் முயற்சிக்கவும்', // NEEDS REVIEW
  sendFailedTitle: 'பதிலை அனுப்ப முடியவில்லை', // NEEDS REVIEW
  sendFailedBody: 'உங்கள் இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.', // NEEDS REVIEW
  replyUpdatedBanner: 'உங்கள் பதில் பதிவு செய்யப்பட்டது.', // NEEDS REVIEW
  buddySectionTitle: 'அண்டை நண்பர் சரிபார்ப்பு', // NEEDS REVIEW
  buddySafetyNotice: 'முதலில் தொலைபேசியில் அழைக்கவும். ஒருபோதும் வெள்ளத்திலோ ஆபத்தான இடத்திலோ நுழைய வேண்டாம்.', // NEEDS REVIEW
  buddyPendingNominationsTitle: 'நண்பர் அழைப்புகள்', // NEEDS REVIEW
  buddyAccept: 'ஏற்றுக்கொள்க', // NEEDS REVIEW
  buddyDecline: 'நிராகரிக்க', // NEEDS REVIEW
  buddyCheckTitle: 'அண்டை வீட்டார் இன்னும் பதிலளிக்கவில்லை', // NEEDS REVIEW
  buddyCheckBody: (name) => `${name} குறிப்பிட்ட நேரத்தில் பதிலளிக்கவில்லை. முதலில் அழைத்துப் பேசி நிலையை அறிவிக்கவும்.`, // NEEDS REVIEW
  buddyReportSafe: 'பாதுகாப்பு என அறிவி', // NEEDS REVIEW
  buddyReportHelp: 'உதவி தேவை என அறிவி', // NEEDS REVIEW
  buddyNoRequests: 'தற்போது நண்பர் சரிபார்ப்பு கோரிக்கைகள் இல்லை.', // NEEDS REVIEW
  registrationTitle: 'உங்கள் வீட்டு விவரங்கள்', // NEEDS REVIEW
  registrationSubtitle: 'அவசர காலங்களில் முன்னுரிமை அளிக்க இந்த விவரங்களைப் புதுப்பித்த நிலையில் வைத்திருங்கள்.', // NEEDS REVIEW
  householdName: 'வீட்டின் பெயர்', // NEEDS REVIEW
  areaLabel: 'பகுதி', // NEEDS REVIEW
  addressLabel: 'முகவரி / அடையாளம் (விருப்பமானது)', // NEEDS REVIEW
  preferredLanguage: 'விருப்ப மொழி', // NEEDS REVIEW
  supportNeedsTitle: 'வீட்டுத் தேவைகள்', // NEEDS REVIEW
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
};

export const translations: Record<AppLanguage, Translations> = { en, si, ta };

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
