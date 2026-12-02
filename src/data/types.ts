import type { CharacterAction } from '../state/store';
import type { SecretId, TopicId } from './nodes';

export type Mood = 'happy' | 'excited' | 'thinking' | 'proud' | 'shy';

export interface TimelineCard {
  /** e.g. "09/2023 – 11/2026" */
  period: string;
  /** Role / degree */
  title: string;
  /** Company / school / place */
  org: string;
  bullets?: string[];
}

export interface ContactLink {
  label: string;
  href: string;
  /** lucide-react icon name to render, e.g. "Mail", "Linkedin", "Globe" */
  icon: string;
}

/** Adrian in his own words (first person), shown as a small info panel. */
export interface Note {
  title: string;
  body: string;
  links?: ContactLink[];
}

export interface TagGroup {
  label: string;
  tags: string[];
}

interface LineBase {
  /** What Momo says; typed out with babble. Keep it short (≤ ~140 chars). */
  text: string;
  mood?: Mood;
  /** Optional gesture the character plays when this line starts. */
  gesture?: CharacterAction;
}

export interface GalleryImage {
  src: string;
  caption: string;
}

export type GameId = 'keepy' | 'fix' | 'memory';

export type Line =
  | (LineBase & { kind: 'say' })
  | (LineBase & { kind: 'card'; card: TimelineCard })
  | (LineBase & { kind: 'note'; note: Note })
  | (LineBase & { kind: 'tags'; groups: TagGroup[] })
  | (LineBase & { kind: 'contact'; links: ContactLink[] })
  | (LineBase & { kind: 'gallery'; images: GalleryImage[] })
  | (LineBase & { kind: 'games' });

export interface Topic {
  id: TopicId;
  /** Station name on the chips, the tour bar and the text CV. */
  title: string;
  /** The object in the room that belongs to it, e.g. "Werkzeugkasten". */
  thing: string;
  /** lucide-react icon name for the chip */
  icon: string;
  /** Said immediately when picked, before walking over ("Komm mit!") */
  reaction: string;
  lines: Line[];
}

export interface Secret {
  id: SecretId;
  /** Where it hides, completing "Eins steckt noch irgendwo …". */
  where: string;
  /** Shown in the toast when found. */
  line: string;
}
