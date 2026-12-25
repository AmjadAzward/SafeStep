import { isSupabaseConfigured } from '../supabaseClient';
import { demoApi } from './demoApi';
import { supabaseApi } from './supabaseApi';
import type { SafeStepApi } from './types';

export const api: SafeStepApi = isSupabaseConfigured ? supabaseApi : demoApi;
export { DEMO_ACCOUNTS, resetDemoDatabase } from './demoApi';
export { isSupabaseConfigured } from '../supabaseClient';
