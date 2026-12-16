const STORAGE_KEY = 'hireme_prototype_state_v1';
const PERSONA_KEY = 'hireme_active_persona_v1';

export function loadFromStorage<T>(fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<T>;
    if (typeof parsed !== 'object' || parsed === null) return fallback;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Gracefully ignore storage quota limits in prototype mode
  }
}

export function clearStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(PERSONA_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function loadPersonaFromStorage<T extends string>(fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(PERSONA_KEY);
    return (raw as T) || fallback;
  } catch {
    return fallback;
  }
}

export function savePersonaToStorage(personaId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PERSONA_KEY, personaId);
  } catch {
    // Ignore
  }
}
