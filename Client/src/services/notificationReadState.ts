import { readStoredSession } from './authService';

const STORAGE_PREFIX = 'ptit_hrm_read_notifications:';

function getStorageKey(): string {
  const userId = readStoredSession()?.user.employeeCode ?? readStoredSession()?.user.id ?? 'anonymous';
  return `${STORAGE_PREFIX}${userId}`;
}

function readIds(): string[] {
  try {
    const value = localStorage.getItem(getStorageKey());
    const parsed: unknown = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')
      ? parsed
      : [];
  } catch {
    return [];
  }
}

function writeIds(ids: string[]): void {
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify([...new Set(ids)]));
  } catch {
    // Notification reading is a convenience state; API data remains available if storage is blocked.
  }
}

export function applyReadState<T extends { id: string; isRead: boolean }>(items: T[]): T[] {
  const readSet = new Set(readIds());
  return items.map((item) => ({ ...item, isRead: item.isRead || readSet.has(item.id) }));
}

export function markNotificationAsRead(id: string): void {
  writeIds([...readIds(), id]);
}

export function markAllNotificationsAsRead(items: Array<{ id: string }>): void {
  writeIds([...readIds(), ...items.map((item) => item.id)]);
}
