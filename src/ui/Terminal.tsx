import { AnimatePresence } from 'framer-motion';
import { Fragment, useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { babble } from '../audio/babble';
import { TERMINAL } from '../data/content';
import { useDialogue } from '../dialogue/dialogueStore';
import { ComicModal } from './ComicModal';

interface Row {
  id: number;
  kind: 'in' | 'out';
  text: string;
}

const PROMPT = 'gast@momos-zimmer:~$';
const LINK = /([\w.+-]+@[\w-]+\.[a-z]{2,}|(?:[\w-]+\.)+(?:de|com)(?:\/[\w/-]*)?)/g;

/** `code` spans and clickable mail/web addresses inside a terminal line. */
function rich(text: string): ReactNode[] {
  return text.split(/(`[^`]+`)/g).map((chunk, i) => {
    if (chunk.startsWith('`') && chunk.endsWith('`')) return <code key={i}>{chunk.slice(1, -1)}</code>;
    const parts = chunk.split(LINK);
    return (
      <Fragment key={i}>
        {parts.map((p, j) => {
          if (j % 2 === 0) return p;
          const href = p.includes('@') ? `mailto:${p}` : `https://${p}`;
          return (
            <a key={j} href={href} target={p.includes('@') ? undefined : '_blank'} rel="noopener noreferrer">
              {p}
            </a>
          );
        })}
      </Fragment>
    );
  });
}

function answer(cmd: string): string[] | 'clear' | 'exit' {
  switch (cmd) {
    case '':
      return [];
    case 'help':
    case 'hilfe':
      return [TERMINAL.help];
    case 'about':
      return TERMINAL.about;
    case 'projekte':
    case 'projects':
      return TERMINAL.projekte;
    case 'kontakt':
    case 'contact':
      return TERMINAL.kontakt;
    case 'kaffee':
    case 'coffee':
      return [TERMINAL.kaffee];
    case 'clear':
      return 'clear';
    case 'exit':
    case 'quit':
      return 'exit';
    default:
      return [TERMINAL.unknown(cmd)];
  }
}

/** Secret #1: a tiny terminal behind the beige computer on the bookshelf. */
export function Terminal() {
  const open = useDialogue((s) => s.terminalOpen);
  const setOpen = useDialogue((s) => s.setTerminalOpen);
  return (
    <AnimatePresence>
      {open && (
        <ComicModal key="terminal" title="Terminal" onClose={() => setOpen(false)} wide>
          <TerminalScreen onExit={() => setOpen(false)} />
        </ComicModal>
      )}
    </AnimatePresence>
  );
}

function TerminalScreen({ onExit }: { onExit: () => void }) {
  const [rows, setRows] = useState<Row[]>([{ id: 0, kind: 'out', text: TERMINAL.welcome }]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    // After the modal focused its close button, move focus into the prompt.
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [rows]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const raw = value.trim();
    const cmd = raw.toLowerCase();
    setValue('');
    setHIndex(-1);
    if (raw) setHistory((h) => [raw, ...h].slice(0, 20));
    babble.tick();
    const out = answer(cmd);
    if (out === 'exit') {
      onExit();
      return;
    }
    if (out === 'clear') {
      setRows([]);
      return;
    }
    const add: Row[] = [{ id: nextId.current++, kind: 'in', text: raw }];
    for (const line of out) add.push({ id: nextId.current++, kind: 'out', text: line });
    setRows((r) => [...r, ...add].slice(-80));
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const i = Math.min(history.length - 1, hIndex + 1);
      setHIndex(i);
      setValue(history[i]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const i = hIndex - 1;
      setHIndex(i);
      setValue(i >= 0 ? history[i] : '');
    }
  };

  return (
    <div className="term" onClick={() => inputRef.current?.focus()}>
      <div ref={scrollRef} className="term-scroll" role="log" aria-live="polite">
        {rows.map((r) =>
          r.kind === 'in' ? (
            <p key={r.id} className="term-line">
              <span className="term-prompt" aria-hidden="true">
                {PROMPT}{' '}
              </span>
              {r.text}
            </p>
          ) : (
            <p key={r.id} className="term-line term-out">
              {rich(r.text)}
            </p>
          ),
        )}
      </div>
      <form className="term-form" onSubmit={submit}>
        <label htmlFor="term-input" className="term-prompt">
          {PROMPT}
        </label>
        <input
          id="term-input"
          ref={inputRef}
          className="term-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={60}
          aria-label="Befehl eingeben"
        />
      </form>
    </div>
  );
}
