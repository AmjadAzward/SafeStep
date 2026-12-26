import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, isSupabaseConfigured } from '../lib/api';
import { translations, type Translations } from '../i18n/translations';
import type { AppLanguage, Area, Household, Profile } from '../types/domain';

interface AppContextValue {
  loading: boolean;
  mode: 'supabase' | 'demo';
  profile: Profile | null;
  household: Household | null;
  areas: Area[];
  officerAreas: Area[];
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: Translations;
  simulatedOffline: boolean;
  setSimulatedOffline: (offline: boolean) => void;
  isEffectivelyOnline: boolean;
  browserOnline: boolean;
  dataVersion: number;
  refreshSession: () => Promise<void>;
  refreshHousehold: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<Profile>;
  signUpResident: (input: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }) => Promise<Profile | null>;
  signOut: () => Promise<void>;
  bumpData: () => void;
}

const LANG_KEY = 'safestep.language.v1';

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  const [areas, setAreas] = useState<Area[]>([]);
  const [officerAreas, setOfficerAreas] = useState<Area[]>([]);
  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [dataVersion, setDataVersion] = useState(0);

  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'si' || saved === 'ta') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, []);

  const bumpData = useCallback(() => {
    setDataVersion((v) => v + 1);
  }, []);

  const loadForProfile = useCallback(async (activeProfile: Profile | null) => {
    const areaList = await api.listAreas();
    setAreas(areaList);

    if (!activeProfile) {
      setHousehold(null);
      setOfficerAreas([]);
      return;
    }

    if (activeProfile.role === 'officer') {
      const assigned = await api.listOfficerAreas(activeProfile.id);
      setOfficerAreas(assigned);
      setHousehold(null);
    } else {
      const hh = await api.getMyHousehold(activeProfile.id);
      setHousehold(hh);
      setOfficerAreas([]);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const active = await api.getSessionProfile();
      setProfile(active);
      await loadForProfile(active);
    } catch {
      setProfile(null);
      setHousehold(null);
      setOfficerAreas([]);
    } finally {
      setLoading(false);
    }
  }, [loadForProfile]);

  const refreshHousehold = useCallback(async () => {
    if (!profile || profile.role !== 'resident') return;
    const hh = await api.getMyHousehold(profile.id);
    setHousehold(hh);
  }, [profile]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = api.subscribeToChanges(() => {
      setDataVersion((v) => v + 1);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (profile?.role === 'resident') {
      void api.getMyHousehold(profile.id).then(setHousehold).catch(() => {});
    }
  }, [dataVersion, profile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const p = await api.signIn(email, password);
      await loadForProfile(p);
      setProfile(p);
      bumpData();
      return p;
    },
    [loadForProfile, bumpData],
  );

  const signUpResident = useCallback(
    async (input: { email: string; password: string; fullName: string; phone?: string }) => {
      const p = await api.signUpResident(input);
      if (!p) return null;
      await loadForProfile(p);
      setProfile(p);
      bumpData();
      return p;
    },
    [loadForProfile, bumpData],
  );

  const signOut = useCallback(async () => {
    await api.signOut();
    setProfile(null);
    setHousehold(null);
    setOfficerAreas([]);
    setSimulatedOffline(false);
    bumpData();
  }, [bumpData]);

  const value = useMemo<AppContextValue>(
    () => ({
      loading,
      mode: isSupabaseConfigured ? 'supabase' : 'demo',
      profile,
      household,
      areas,
      officerAreas,
      language,
      setLanguage,
      t: translations[language],
      simulatedOffline,
      setSimulatedOffline,
      isEffectivelyOnline: browserOnline && !simulatedOffline,
      browserOnline,
      dataVersion,
      refreshSession,
      refreshHousehold,
      signIn,
      signUpResident,
      signOut,
      bumpData,
    }),
    [
      loading,
      profile,
      household,
      areas,
      officerAreas,
      language,
      setLanguage,
      simulatedOffline,
      browserOnline,
      dataVersion,
      refreshSession,
      refreshHousehold,
      signIn,
      signUpResident,
      signOut,
      bumpData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
