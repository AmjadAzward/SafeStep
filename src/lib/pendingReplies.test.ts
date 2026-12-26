import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clearPendingReply,
  getPendingReply,
  listPendingReplies,
  savePendingReply,
} from './pendingReplies';

describe('pendingReplies offline queue', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it('does not confirm storage when the browser rejects a write', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => { throw new DOMException('Storage full', 'QuotaExceededError'); },
    });
    expect(savePendingReply({
      alertId: 'a1', householdId: 'h1', status: 'safe', needType: null, lastError: 'Offline',
    })).toBeNull();
    expect(listPendingReplies()).toHaveLength(0);
  });

  it('stores and overwrites a reply per alert+household without duplicating', () => {
    savePendingReply({
      alertId: 'a1',
      householdId: 'h1',
      status: 'safe',
      needType: null,
      lastError: 'Offline',
    });

    savePendingReply({
      alertId: 'a1',
      householdId: 'h1',
      status: 'need_help',
      needType: 'medical',
      lastError: 'Timeout',
    });

    const all = listPendingReplies();
    expect(all).toHaveLength(1);
    const saved = getPendingReply('a1', 'h1');
    expect(saved?.status).toBe('need_help');
    expect(saved?.needType).toBe('medical');
    expect(saved?.attempts).toBe(2);
  });

  it('clears needType when status is safe and removes reply on clear', () => {
    savePendingReply({
      alertId: 'a1',
      householdId: 'h2',
      status: 'safe',
      needType: 'transport',
      lastError: 'Offline',
    });
    expect(getPendingReply('a1', 'h2')?.needType).toBeNull();
    clearPendingReply('a1', 'h2');
    expect(getPendingReply('a1', 'h2')).toBeNull();
  });
});
