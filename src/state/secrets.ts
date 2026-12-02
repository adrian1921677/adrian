import { create } from 'zustand';
import { SECRETS, SECRETS_ALL_FOUND } from '../data/content';
import { SECRET_IDS } from '../data/nodes';
import type { SecretId } from '../data/nodes';

/**
 * Easter-egg progress. Persisted in localStorage so a returning visitor keeps
 * what they found. The scene reports finds; the UI shows counter + toast.
 */

const KEY = 'adrian-room:secrets';

function read(): SecretId[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as unknown;
    if (!Array.isArray(raw)) return [];
    return SECRET_IDS.filter((id) => raw.includes(id));
  } catch {
    return [];
  }
}

function write(found: SecretId[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(found));
  } catch {
    /* storage unavailable — keep in memory only */
  }
}

export interface Toast {
  id: number;
  /** What the secret says. */
  line: string;
  /** "3 von 5 Geheimnissen gefunden. Eins steckt noch …" */
  progress: string;
}

interface SecretsState {
  found: SecretId[];
  toast: Toast | null;
  /** Count a secret (no-op if already found) and show the toast either way. */
  find: (id: SecretId) => void;
  dismissToast: () => void;
}

/** The counter sentence for `found`. */
export function progressText(found: readonly SecretId[]): string {
  const n = found.length;
  if (n >= SECRET_IDS.length) return SECRETS_ALL_FOUND;
  const next = SECRETS.find((s) => !found.includes(s.id));
  const head = `${n} von ${SECRET_IDS.length} Geheimnissen gefunden.`;
  if (n === 0) return head;
  const missing = SECRET_IDS.length - n;
  return next ? `${head} ${missing === 1 ? 'Eins steckt' : 'Eins steckt zum Beispiel'} noch irgendwo ${next.where}.` : head;
}

export const useSecrets = create<SecretsState>()((set, get) => ({
  found: read(),
  toast: null,
  find: (id) => {
    const prev = get().found;
    const found = prev.includes(id) ? prev : SECRET_IDS.filter((s) => s === id || prev.includes(s));
    if (found !== prev) write(found);
    const secret = SECRETS.find((s) => s.id === id);
    set({
      found,
      toast: { id: (get().toast?.id ?? 0) + 1, line: secret?.line ?? '', progress: progressText(found) },
    });
  },
  dismissToast: () => set({ toast: null }),
}));
