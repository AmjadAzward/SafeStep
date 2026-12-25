import type { NeedType, PendingReply, ResponseStatus } from '../types/domain';

const STORAGE_KEY = 'safestep.pending_replies.v1';

function readAll(): Record<string, PendingReply> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== 'object' || parsed === null) return {};
    return parsed as Record<string, PendingReply>;
  } catch {
    return {};
  }
}

function writeAll(map: Record<string, PendingReply>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Storage quota full or unavailable; caller still shows explicit error banner.
  }
}

export function replyKey(alertId: string, householdId: string): string {
  return `${alertId}:${householdId}`;
}

export function savePendingReply(input: {
  alertId: string;
  householdId: string;
  status: Exclude<ResponseStatus, 'none'>;
  needType: NeedType | null;
  lastError: string | null;
}): PendingReply {
  const map = readAll();
  const key = replyKey(input.alertId, input.householdId);
  const existing = map[key];
  const record: PendingReply = {
    alertId: input.alertId,
    householdId: input.householdId,
    status: input.status,
    needType: input.status === 'need_help' ? input.needType : null,
    queuedAt: new Date().toISOString(),
    attempts: (existing?.attempts ?? 0) + 1,
    lastError: input.lastError,
  };
  // Keyed by alertId:householdId so a household never creates duplicate queued replies.
  map[key] = record;
  writeAll(map);
  return record;
}

export function getPendingReply(alertId: string, householdId: string): PendingReply | null {
  const map = readAll();
  return map[replyKey(alertId, householdId)] ?? null;
}

export function clearPendingReply(alertId: string, householdId: string): void {
  const map = readAll();
  const key = replyKey(alertId, householdId);
  if (key in map) {
    delete map[key];
    writeAll(map);
  }
}

export function listPendingReplies(): PendingReply[] {
  return Object.values(readAll());
}
