import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { ChatMessage, HistoryItem } from '../types';

const CHAT_KEY = 'promptpro_chat_history_v1';
const HISTORY_KEY = 'promptpro_saved_history_v1';
const PREFS_KEY = 'promptpro_preferences_v1';
const LOCAL_USERS_KEY = 'promptpro_local_users_v1';
const LOCAL_SESSION_KEY = 'promptpro_local_session_v1';

export interface LocalUserRecord {
  uid: string;
  displayName: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface UserPreferences {
  preferredLanguage: 'English' | 'Tamil' | 'Tanglish';
  lastTool?: string;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/* Chat messages */
export function loadChatMessages(): ChatMessage[] {
  return safeParse<ChatMessage[]>(localStorage.getItem(CHAT_KEY), []);
}

export function saveChatMessages(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-50)));
  } catch {
    // ignore quota errors
  }
}

export function clearChatMessages(): void {
  localStorage.removeItem(CHAT_KEY);
}

/* Preferences */
export function loadPreferences(): UserPreferences {
  return safeParse<UserPreferences>(localStorage.getItem(PREFS_KEY), {
    preferredLanguage: 'English',
  });
}

export function savePreferences(prefs: UserPreferences): void {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

/* Local Auth fallback storage */
export function loadLocalUsers(): LocalUserRecord[] {
  return safeParse<LocalUserRecord[]>(localStorage.getItem(LOCAL_USERS_KEY), []);
}

export function saveLocalUsers(users: LocalUserRecord[]): void {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

export function loadLocalSession(): Omit<LocalUserRecord, 'passwordHash'> | null {
  return safeParse(localStorage.getItem(LOCAL_SESSION_KEY), null);
}

export function saveLocalSession(user: Omit<LocalUserRecord, 'passwordHash'> | null): void {
  if (!user) {
    localStorage.removeItem(LOCAL_SESSION_KEY);
    return;
  }
  localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
}

/* History (Firestore when configured + localStorage always as fast local cache/fallback) */
export async function saveHistoryItem(
  item: Omit<HistoryItem, 'id' | 'createdAt'>,
  userId?: string
): Promise<HistoryItem> {
  const newItem: HistoryItem = {
    ...item,
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: new Date().toISOString(),
    userId,
  };

  // Save locally first so history is instant & works offline
  const existing = safeParse<HistoryItem[]>(localStorage.getItem(HISTORY_KEY), []);
  localStorage.setItem(HISTORY_KEY, JSON.stringify([newItem, ...existing].slice(0, 100)));

  // Mirror to Cloud Firestore when Firebase is configured and user is signed in
  if (isFirebaseConfigured && db && userId) {
    try {
      const ref = await addDoc(collection(db, 'users', userId, 'history'), {
        type: newItem.type,
        toolId: newItem.toolId || null,
        title: newItem.title,
        summary: newItem.summary,
        payload: JSON.stringify(newItem.payload),
        createdAt: newItem.createdAt,
      });
      newItem.id = ref.id;
    } catch {
      // Firestore write optional; local history still saved
    }
  }

  return newItem;
}

export async function loadHistoryItems(userId?: string): Promise<HistoryItem[]> {
  if (isFirebaseConfigured && db && userId) {
    try {
      const q = query(
        collection(db, 'users', userId, 'history'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const remote: HistoryItem[] = snap.docs.map((d) => {
        const data = d.data();
        let parsedPayload: unknown = data.payload;
        if (typeof data.payload === 'string') {
          parsedPayload = safeParse(data.payload, data.payload);
        }
        return {
          id: d.id,
          type: data.type,
          toolId: data.toolId || undefined,
          title: data.title,
          summary: data.summary,
          payload: parsedPayload,
          createdAt: data.createdAt,
          userId,
        };
      });
      if (remote.length > 0) return remote;
    } catch {
      // fallback to localStorage
    }
  }

  return safeParse<HistoryItem[]>(localStorage.getItem(HISTORY_KEY), []);
}

export async function deleteHistoryItem(id: string, userId?: string): Promise<void> {
  const existing = safeParse<HistoryItem[]>(localStorage.getItem(HISTORY_KEY), []);
  localStorage.setItem(
    HISTORY_KEY,
    JSON.stringify(existing.filter((item) => item.id !== id))
  );

  if (isFirebaseConfigured && db && userId) {
    try {
      await deleteDoc(doc(db, 'users', userId, 'history', id));
    } catch {
      // ignore remote error if item was local-only
    }
  }
}

export function clearAllLocalHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}
