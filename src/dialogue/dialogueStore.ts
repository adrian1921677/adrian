import { create } from 'zustand';
import type { TopicId } from '../data/nodes';
import type { GameId, Line } from '../data/types';

/**
 * UI-only dialogue state. Written by the director, read by the overlay.
 * (The shared app/scene state lives in src/state/store.ts.)
 */

export type DialogueMode = 'idle' | 'speaking' | 'waiting' | 'walking' | 'choosing';

export interface DialogueState {
  /** Which welcome button the visitor pressed. */
  startMode: 'tour' | 'explore';
  mode: DialogueMode;
  /** Line currently in the speech bubble. */
  line: Line | null;
  /** Increments for every new bubble (animation key). */
  lineId: number;
  /** Characters (Array.from units) revealed so far. */
  typed: number;
  /** Line fully typed. */
  done: boolean;
  /** Waiting for the visitor to advance (show "weiter" hint). */
  awaiting: boolean;
  /** Station being walked through. */
  inTopic: TopicId | null;
  /** Index of the current tour station, or null outside the tour. */
  tour: number | null;
  cvOpen: boolean;
  setCvOpen: (open: boolean) => void;
  /** Game box: closed, the menu, or a running game. */
  games: 'menu' | GameId | null;
  setGames: (games: 'menu' | GameId | null) => void;
  terminalOpen: boolean;
  setTerminalOpen: (open: boolean) => void;
}

export const useDialogue = create<DialogueState>()((set) => ({
  startMode: 'tour',
  mode: 'idle',
  line: null,
  lineId: 0,
  typed: 0,
  done: false,
  awaiting: false,
  inTopic: null,
  tour: null,
  cvOpen: false,
  setCvOpen: (cvOpen) => set({ cvOpen }),
  games: null,
  setGames: (games) => set({ games }),
  terminalOpen: false,
  setTerminalOpen: (terminalOpen) => set({ terminalOpen }),
}));
