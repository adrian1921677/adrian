import { motion } from 'framer-motion';
import { useState } from 'react';
import { babble } from '../audio/babble';
import type { ContactLink, GalleryImage, Line, Note, TagGroup, TimelineCard } from '../data/types';
import { useDialogue } from '../dialogue/dialogueStore';
import { GAMES } from '../games/registry';
import { iconFor } from './icons';
import { Lightbox } from './Lightbox';

/**
 * Extra content under a line (card / skills / contact). It is laid out from the
 * start (invisible) so the bubble never changes size mid-line, and animates in
 * once the text has finished typing.
 */
export function LineExtras({ line, shown }: { line: Line; shown: boolean }) {
  switch (line.kind) {
    case 'card':
      return <Card card={line.card} shown={shown} />;
    case 'note':
      return <NotePanel note={line.note} shown={shown} />;
    case 'tags':
      return <Tags groups={line.groups} shown={shown} />;
    case 'contact':
      return <ContactButtons links={line.links} shown={shown} />;
    case 'gallery':
      return <Gallery images={line.images} shown={shown} />;
    case 'games':
      return <GameButtons shown={shown} />;
    default:
      return null;
  }
}

function Gallery({ images, shown }: { images: GalleryImage[]; shown: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <motion.ul
        className="mt-3 grid grid-cols-2 gap-2.5"
        initial="hidden"
        animate={shown ? 'shown' : 'hidden'}
        variants={reveal}
        transition={{ staggerChildren: 0.08, delayChildren: 0.05 }}
        aria-hidden={!shown}
      >
        {images.map((img, i) => (
          <motion.li key={img.src} variants={reveal}>
            <button
              type="button"
              className="gallery-thumb"
              tabIndex={shown ? 0 : -1}
              onClick={() => {
                babble.tick();
                setOpen(i);
              }}
              aria-label={`Bild vergrößern: ${img.caption}`}
            >
              <img src={img.src} alt="" loading="lazy" draggable={false} />
            </button>
          </motion.li>
        ))}
      </motion.ul>
      {open !== null && <Lightbox images={images} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

function GameButtons({ shown }: { shown: boolean }) {
  const setGames = useDialogue((s) => s.setGames);
  return (
    <motion.ul
      className="mt-3 grid gap-2"
      initial="hidden"
      animate={shown ? 'shown' : 'hidden'}
      variants={reveal}
      transition={{ staggerChildren: 0.07, delayChildren: 0.05 }}
      aria-hidden={!shown}
    >
      {GAMES.map((g) => (
        <motion.li key={g.id} variants={reveal}>
          <button
            type="button"
            className="contact-btn w-full justify-start"
            tabIndex={shown ? 0 : -1}
            onClick={() => {
              babble.tick();
              setGames(g.id);
            }}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              {g.emoji}
            </span>
            <span>{g.title}</span>
          </button>
        </motion.li>
      ))}
    </motion.ul>
  );
}

const reveal = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0 },
};

function Card({ card, shown }: { card: TimelineCard; shown: boolean }) {
  return (
    <motion.div
      className="mt-3 rounded-2xl border-[2.5px] border-ink bg-lilac-50 px-4 py-3"
      initial="hidden"
      animate={shown ? 'shown' : 'hidden'}
      variants={reveal}
      transition={{ type: 'spring', stiffness: 420, damping: 26, staggerChildren: 0.08, delayChildren: 0.12 }}
      aria-hidden={!shown}
    >
      <span className="inline-block rounded-full border-2 border-ink bg-lilac px-2.5 py-px text-[13px] font-semibold leading-5 text-ink">
        {card.period}
      </span>
      <p className="mt-2 text-[17px] font-semibold leading-tight text-ink">{card.title}</p>
      <p className="text-[14px] leading-snug text-ink-muted">{card.org}</p>
      {card.bullets && card.bullets.length > 0 && (
        <ul className="mt-2 space-y-1">
          {card.bullets.map((b) => (
            <motion.li
              key={b}
              variants={reveal}
              className="flex gap-2 text-[15px] font-normal leading-snug text-ink"
            >
              <span aria-hidden="true" className="select-none text-pink">
                ✦
              </span>
              <span>{b}</span>
            </motion.li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}

/** Info panel: Adrian in his own words, optionally with buttons. */
function NotePanel({ note, shown }: { note: Note; shown: boolean }) {
  return (
    <motion.div
      className="note-panel"
      initial="hidden"
      animate={shown ? 'shown' : 'hidden'}
      variants={reveal}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      aria-hidden={!shown}
    >
      <p className="note-title">{note.title}</p>
      <p className="note-body">{note.body}</p>
      <p className="note-sign" aria-hidden="true">
        – Adrian
      </p>
      {note.links && note.links.length > 0 && (
        <div className="mt-3">
          <ContactButtons links={note.links} shown={shown} />
        </div>
      )}
    </motion.div>
  );
}

function Tags({ groups, shown }: { groups: TagGroup[]; shown: boolean }) {
  return (
    <motion.div
      className="mt-3 space-y-2.5"
      initial="hidden"
      animate={shown ? 'shown' : 'hidden'}
      variants={reveal}
      transition={{ staggerChildren: 0.06, delayChildren: 0.05 }}
      aria-hidden={!shown}
    >
      {groups.map((g) => (
        <div key={g.label}>
          <p className="mb-1 text-[13px] font-semibold uppercase tracking-wide text-ink-muted">{g.label}</p>
          <ul className="flex flex-wrap gap-1.5">
            {g.tags.map((t) => (
              <motion.li key={t} variants={reveal} className="tag-chip">
                {t}
              </motion.li>
            ))}
          </ul>
        </div>
      ))}
    </motion.div>
  );
}

function ContactButtons({ links, shown }: { links: ContactLink[]; shown: boolean }) {
  return (
    <motion.ul
      className="mt-3 grid grid-cols-2 gap-2.5"
      initial="hidden"
      animate={shown ? 'shown' : 'hidden'}
      variants={reveal}
      transition={{ staggerChildren: 0.07, delayChildren: 0.05 }}
      aria-hidden={!shown}
    >
      {links.map((l) => {
        const Icon = iconFor(l.icon);
        const external = !l.href.startsWith('mailto:');
        return (
          <motion.li key={l.href} variants={reveal}>
            <a
              href={l.href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              tabIndex={shown ? 0 : -1}
              className="contact-btn"
            >
              <Icon size={18} strokeWidth={2.4} aria-hidden="true" />
              <span>{l.label}</span>
            </a>
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
