import { expect, it, vi } from 'vitest';
import { supabaseApi } from './supabaseApi';

vi.mock('../supabaseClient', () => ({
  supabase: {
    auth: {
      signUp: async () => ({ data: { user: { id: 'pending' }, session: null }, error: null }),
    },
  },
}));

it('does not return a signed-in profile when signup needs email verification', async () => {
  const profile = await supabaseApi.signUpResident({
    email: 'resident@example.test',
    password: 'example-password',
    fullName: 'Demo Resident',
  });
  expect(profile).toBeNull();
});
