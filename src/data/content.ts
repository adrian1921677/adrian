/**
 * Everything Momo says, plus the texts of the info panels, the terminal and
 * the secrets.
 *
 * Facts come ONLY from Adrian's CV (Stand 12/2026) and from what Adrian wrote
 * himself (MieterPlus, Winterdienst, Hobbies). Momo talks ABOUT Adrian in the
 * third person; `note` panels are Adrian's own words in the first person.
 * Short lines (≤ ~140 chars), at most one emoji per line.
 */
import type { Line, Secret, Topic } from './types';

export const EMAIL = 'adrian@abdullahu.de';
export const LINKEDIN = 'https://www.linkedin.com/in/adrian-abdullahu-136b04238';
export const MIETERPLUS_URL = 'https://mieterplus.abdullahu.de';

/** Start overlay, in Adrian's voice. */
export const WELCOME = {
  title: 'Hi, ich bin Adrian.',
  text: 'Das hier ist mein Lebenslauf, nur eben als Zimmer. Klick dich durch oder lass dich herumführen.',
};

/** Momo's first words, depending on the button the visitor pressed. */
export const INTRO_TOUR: Line[] = [
  {
    kind: 'say',
    text: 'Hey! 👋 Ich bin Momo, Adrians Mitbewohner. Ich führ dich rum – zehn Stationen, ganz kurz.',
    mood: 'happy',
    gesture: 'wave',
  },
];

export const INTRO_EXPLORE: Line[] = [
  { kind: 'say', text: 'Hey! 👋 Ich bin Momo und wohne hier bei Adrian in Wuppertal.', mood: 'happy', gesture: 'wave' },
  {
    kind: 'say',
    text: 'Klick einfach auf Sachen im Zimmer oder unten auf eine Station. Ich lauf dann hin!',
    mood: 'excited',
    gesture: 'jump',
  },
];

export const TOUR_DONE: Line[] = [
  {
    kind: 'say',
    text: 'Das war die Tour! 🎉 Jetzt kennst du Adrian fast so gut wie ich.',
    mood: 'excited',
    gesture: 'celebrate',
  },
  {
    kind: 'say',
    text: 'Psst: Im Zimmer sind fünf Geheimnisse versteckt. Klick ruhig mal auf Kleinkram. 🔍',
    mood: 'shy',
  },
];

export const TOPICS: Topic[] = [
  {
    id: 'about',
    title: 'Über Adrian',
    thing: 'Bett & Fenster',
    icon: 'User',
    reaction: 'Fangen wir vorne an. Komm mit, hier schläft der Chef!',
    lines: [
      {
        kind: 'say',
        text: 'Das ist Adrians Zimmer. Er kommt aus Wuppertal, Jahrgang 2002 – und er hat mich gebaut. 🥹',
        mood: 'happy',
        gesture: 'wave',
      },
      {
        kind: 'say',
        text: 'Adrian ist ausgebildeter IT-Systemelektroniker: drei Jahre Praxis bei der Telekom mit Glasfaser und IT-Systemen.',
        mood: 'proud',
      },
      {
        kind: 'card',
        text: 'Und nach Feierabend baut er eigene Software, von der Idee bis zur fertigen App. Hier sein Steckbrief:',
        mood: 'excited',
        card: {
          period: 'Steckbrief',
          title: 'Adrian Abdullahu',
          org: 'IT-Systemelektroniker · Wuppertal',
          bullets: [
            'Ausbildung bei der Deutschen Telekom AG – erfolgreich abgeschlossen',
            'Strukturierte, zuverlässige Arbeitsweise',
            'Deutsch (Muttersprache) · Englisch (gut) · Führerschein Klasse B',
          ],
        },
      },
    ],
  },
  {
    id: 'journey',
    title: 'Werdegang',
    thing: 'Erinnerungs-Ecke',
    icon: 'Route',
    reaction: 'Ab in die Erinnerungs-Ecke – da steht jede Station rum!',
    lines: [
      {
        kind: 'say',
        text: 'Siehst du das Poster? Adrian nennt es seinen Traceroute. Jede Station ein Hop.',
        mood: 'proud',
        gesture: 'point',
      },
      {
        kind: 'card',
        text: 'Hop 1: der Scheinwerfer! Praktikum in der Bühnentechnik bei Pina Bausch.',
        mood: 'excited',
        card: { period: '01/2018 – 02/2018', title: 'Praktikant Bühnentechnik', org: 'Pina Bausch, Wuppertal' },
      },
      {
        kind: 'card',
        text: 'Der Karton? Logistik! Bei Sodexo war Adrian stellvertretender Teamleiter.',
        mood: 'proud',
        gesture: 'jump',
        card: {
          period: '03/2021 – 02/2022',
          title: 'Stellvertretender Teamleiter',
          org: 'Sodexo',
          bullets: ['Planung und Terminierung von Transporten innerhalb der Bayer AG'],
        },
      },
      {
        kind: 'card',
        text: 'Dann ein Abstecher ins Labor: Praktikum bei Bayer.',
        mood: 'thinking',
        card: {
          period: '09/2022 – 12/2022',
          title: 'Praktikant',
          org: 'Bayer AG, Wuppertal',
          bullets: ['Unterstützung bei technischen Aufgaben in Labor- und Chemikantenprozessen'],
        },
      },
      {
        kind: 'say',
        text: 'Und der Switch, das Rack, die Glasfaser? Das ist die Telekom-Zeit. Dazu mehr am Werkzeugkasten! 🧰',
        mood: 'happy',
        gesture: 'point',
      },
    ],
  },
  {
    id: 'training',
    title: 'Ausbildung',
    thing: 'Werkzeugkasten',
    icon: 'Wrench',
    reaction: 'Zum Werkzeugkasten! Der in Magenta. Rate mal, warum. 😏',
    lines: [
      {
        kind: 'note',
        text: 'Adrian erklärt das am besten selbst:',
        mood: 'proud',
        gesture: 'point',
        note: {
          title: 'Ausbildung',
          body:
            'Ausbildung zum IT-Systemelektroniker bei der Deutschen Telekom in Düsseldorf, 09/2023 bis 11/2026. ' +
            'Dabei habe ich vor allem gelernt, Glasfaseranschlüsse zu installieren, Fasern zu spleißen und Fehler im Netz mit dem OTDR zu finden.',
        },
      },
      {
        kind: 'card',
        text: 'Und ja: erfolgreich abgeschlossen! 🎉',
        mood: 'excited',
        gesture: 'celebrate',
        card: {
          period: '09/2023 – 11/2026',
          title: 'Ausbildung zum IT-Systemelektroniker',
          org: 'Deutsche Telekom AG, Düsseldorf',
          bullets: [
            'Installation und Inbetriebnahme von Glasfaseranschlüssen (FTTH) beim Kunden',
            'Fehleranalyse und Entstörung im Kupfer- und Glasfasernetz',
            'Spleißen von Glasfasern und Prüfmessungen mit dem OTDR',
            'Dokumentation der Arbeiten und Einweisung der Kunden vor Ort',
          ],
        },
      },
      {
        kind: 'say',
        text: 'Das gelbe Ding auf dem Deckel ist ein OTDR. Es schickt Licht durch die Faser und zeigt, wo es hakt.',
        mood: 'thinking',
        gesture: 'think',
      },
    ],
  },
  {
    id: 'education',
    title: 'Schule',
    thing: 'Bücherregal',
    icon: 'GraduationCap',
    reaction: 'Ab ins Bücherregal – Adrians Wissensspeicher!',
    lines: [
      { kind: 'say', text: 'Dieses Regal ist quasi Adrians Gehirn. Nur ordentlicher. Meistens.', mood: 'happy' },
      {
        kind: 'card',
        text: 'Erst der Realschulabschluss in Wuppertal …',
        mood: 'happy',
        card: { period: '08/2019 – 06/2020', title: 'Realschulabschluss', org: 'Berufskolleg am Haspel, Wuppertal' },
      },
      {
        kind: 'card',
        text: '… dann die Berufsschule parallel zur Ausbildung. Mit einer guten Note!',
        mood: 'proud',
        gesture: 'jump',
        card: {
          period: '08/2023 – 07/2026',
          title: 'Berufsschulabschluss IT-System-Elektroniker',
          org: 'Heinrich-Hertz-Berufskolleg, Düsseldorf',
          bullets: ['Abschlussnote: gut (Durchschnitt 2,5)'],
        },
      },
      {
        kind: 'say',
        text: 'Programmieren hat er sich selbst beigebracht. Projekt für Projekt, mit sehr vielen Browser-Tabs. 📚',
        mood: 'thinking',
        gesture: 'think',
      },
    ],
  },
  {
    id: 'mieterplus',
    title: 'MieterPlus',
    thing: 'Handy auf dem Schreibtisch',
    icon: 'Smartphone',
    reaction: 'Siehst du das Handy auf dem Schreibtisch? Da läuft was Eigenes drauf!',
    lines: [
      {
        kind: 'note',
        text: 'Das ist MieterPlus – Adrians eigene App. Seine Worte:',
        mood: 'excited',
        gesture: 'point',
        note: {
          title: 'MieterPlus',
          body:
            'Angefangen hat es mit einer Frage: Warum laufen Mängel, Mieten und Verträge bei Vermietern immer noch über Zettel und WhatsApp? ' +
            'Daraus ist MieterPlus geworden. Die Web-App und die Handy-App habe ich selbst gebaut, und im App Store und bei Google Play ist sie schon.',
          links: [{ label: 'MieterPlus ansehen', href: MIETERPLUS_URL, icon: 'Globe' }],
        },
      },
      {
        kind: 'say',
        text: 'Gebaut mit React, React Native und Supabase. Oberfläche, Datenbank, Veröffentlichung: alles selbst.',
        mood: 'proud',
      },
    ],
  },
  {
    id: 'work',
    title: 'Diese Website',
    thing: 'Schreibtisch & Monitor',
    icon: 'Monitor',
    reaction: 'Ab zum Schreibtisch – hier entsteht nach Feierabend alles Mögliche!',
    lines: [
      {
        kind: 'say',
        text: 'Am Schreibtisch baut Adrian seine Projekte. Zum Beispiel: dieses Zimmer hier. Und mich!',
        mood: 'happy',
      },
      {
        kind: 'card',
        text: 'Eigenprojekt Nummer zwei: seine persönliche Website. Also die, auf der du gerade bist. 🥹',
        mood: 'proud',
        gesture: 'celebrate',
        card: {
          period: 'Eigenprojekt',
          title: 'Persönliche Website',
          org: 'adrian.abdullahu.de · selbst gestaltet, programmiert und veröffentlicht',
          bullets: [
            'Zimmer und Momo in Blender gebaut, per Python-Skript',
            '496 Einzelteile, für den Browser zu 40 Meshes zusammengefasst',
            'Meine Stimme? Keine Audiodatei, sondern live im Browser erzeugt',
          ],
        },
      },
      {
        kind: 'gallery',
        text: 'Willst du hinter die Kulissen? Ein paar Blicke direkt aus Blender:',
        mood: 'excited',
        images: [
          { src: '/making-of/clay.jpg', caption: 'Clay-Render: nur Form, noch keine Farbe' },
          { src: '/making-of/wire.jpg', caption: 'Wireframe: jede Kante im Zimmer' },
          { src: '/making-of/parts.jpg', caption: 'Ich, in Einzelteilen. Keine Sorge, tut nicht weh.' },
          { src: '/making-of/final.jpg', caption: 'Fertig gerendert: hallo!' },
        ],
      },
    ],
  },
  {
    id: 'winter',
    title: 'Winterdienst',
    thing: 'Schneeschieber',
    icon: 'Snowflake',
    reaction: 'Der Schneeschieber! Der steht hier nicht zur Deko. ❄️',
    lines: [
      {
        kind: 'note',
        text: 'Den benutzt Adrian wirklich. Hör mal:',
        mood: 'proud',
        gesture: 'point',
        note: {
          title: 'Winterdienst',
          body:
            'Wenn es in Wuppertal glatt wird, sind wir schon draußen. Mit dem Winterdienst und der Gartenpflege meiner Familie ' +
            'habe ich gelernt, was „zuverlässig“ um fünf Uhr morgens bedeutet.',
        },
      },
    ],
  },
  {
    id: 'skills',
    title: 'Kenntnisse',
    thing: 'Pinnwand',
    icon: 'Sparkles',
    reaction: 'Ab zur Pinnwand mit den Trophäen!',
    lines: [
      { kind: 'say', text: 'An der Pinnwand hängt alles, was Adrian draufhat.', mood: 'happy', gesture: 'point' },
      {
        kind: 'tags',
        text: 'Tagsüber im Netz, abends im Code:',
        mood: 'proud',
        groups: [
          {
            label: 'Fachlich',
            tags: ['FTTH-Installation', 'Spleißen', 'OTDR-Messung', 'Entstörung', 'IT-Systeme und Netzwerke'],
          },
          { label: 'Software', tags: ['React', 'Next.js', 'React Native', 'Expo', 'Supabase', 'Git / GitHub'] },
        ],
      },
      {
        kind: 'say',
        text: 'Dazu: Deutsch und Englisch, Führerschein Klasse B. Und ein sehr stabiler Kaffeedurst. ☕',
        mood: 'excited',
        gesture: 'jump',
      },
    ],
  },
  {
    id: 'hobbies',
    title: 'Freizeit',
    thing: 'Sitzsack',
    icon: 'Gamepad2',
    reaction: 'Freizeit? Ab zum Sitzsack – das ist quasi Adrians zweites Büro!',
    lines: [
      {
        kind: 'say',
        text: 'Controller, Handheld, Sitzsack. Wenn Adrian nicht arbeitet, wird hier gezockt. Und zwar viel. 🎮',
        mood: 'excited',
      },
      {
        kind: 'say',
        text: 'Der Fußball wird wirklich benutzt – Adrian spielt viel. Und Volleyball! Ich übe noch mit den Ohren.',
        mood: 'happy',
        gesture: 'jump',
      },
      {
        kind: 'say',
        text: 'Und Technik ist für ihn nicht nur Job. Er beschäftigt sich auch privat ständig damit.',
        mood: 'thinking',
        gesture: 'think',
      },
      {
        kind: 'games',
        text: 'Apropos zocken: Ich hab ein paar Minispiele versteckt. Traust du dich?',
        mood: 'excited',
        gesture: 'celebrate',
      },
    ],
  },
  {
    id: 'contact',
    title: 'Kontakt',
    thing: 'Briefkasten',
    icon: 'Mail',
    reaction: 'Zum Briefkasten! Hier kommt Post für Adrian an. 💌',
    lines: [
      {
        kind: 'note',
        text: 'Adrian hat dir was hinterlassen:',
        mood: 'happy',
        gesture: 'point',
        note: {
          title: 'Kontakt',
          body: 'Lust auf ein Projekt oder einfach Fragen? Schreib mir.',
          links: [
            { label: 'Nachricht schreiben', href: `mailto:${EMAIL}`, icon: 'Mail' },
            { label: 'LinkedIn', href: LINKEDIN, icon: 'Linkedin' },
          ],
        },
      },
      {
        kind: 'say',
        text: 'Er antwortet meistens schneller als ein npm install. Außer es ist Freitagnachmittag.',
        mood: 'happy',
        gesture: 'wave',
      },
    ],
  },
];

/** Said after a station in explore mode, before the chips come back. */
export const FOLLOW_UPS: string[] = [
  'Und? Wohin als Nächstes?',
  'Noch mehr? Ich hab Zeit. Ich wohne ja hier.',
  'Klick ruhig weiter – ich werd nicht müde!',
  'Nächster Hop? Du entscheidest!',
];

/** Replaces the follow-up once every station has been visited. */
export const ALL_DONE: Line[] = [
  {
    kind: 'say',
    text: 'Wow, du hast ALLES gesehen! Jetzt kennst du Adrian fast so gut wie ich. 🎉',
    mood: 'excited',
    gesture: 'celebrate',
  },
  { kind: 'say', text: 'Schreib ihm doch einfach mal! Der Briefkasten ist immer offen.', mood: 'happy' },
];

/** Said when the visitor leaves the tour or a station early. */
export const SWITCH_LINES: string[] = [
  'Klar! Schau dich ruhig selbst um.',
  'Kein Problem – klick einfach, was dich interessiert.',
];

/** Shown briefly when the visitor clicks Momo. */
export const POKE_LINES: string[] = [
  'Hihi, das kitzelt!',
  'Boing! 😆',
  'Hey, ich bin doch kein Button! …okay, ein bisschen schon.',
  'Nochmal? Na gut, einmal noch!',
  'Ich bin weicher, als ich aussehe, oder?',
  'Pieks zurück!',
];

/** Fifth poke. */
export const POKE_SPECIAL = 'Fünfmal gepiekst! Hiermit bist du offiziell Momo-Kitzel-Profi. 🏆';

/** Said once if the visitor idles in front of the stations. */
export const IDLE_HINTS: string[] = [
  'Psst… du kannst auch direkt auf Sachen im Zimmer klicken. Den Werkzeugkasten zum Beispiel!',
  'Tipp: Klick mal auf den Schneeschieber. Oder auf mich!',
];

// ---- Secrets (Easter eggs) ----

export const SECRETS: Secret[] = [
  { id: 'terminal', where: 'im Regal', line: 'Ein Terminal! Tipp help, wenn du dich traust.' },
  { id: 'duck', where: 'am Fenster', line: 'Quietsch! 🦆 Die Gummiente hört sich jeden Bug geduldig an.' },
  { id: 'mug', where: 'auf dem Schreibtisch', line: 'Kaffee Nummer vier. Und es ist noch nicht mal Mittag. ☕' },
  {
    id: 'spool',
    where: 'in der Erinnerungs-Ecke',
    line: 'Glasfaser! Darin flitzt Licht mit rund 200.000 Kilometern pro Sekunde.',
  },
  { id: 'globe', where: 'auf der Kommode', line: 'Eine Schneekugel mit Schwebebahn. Wuppertal im Kleinformat. ❄️' },
];

export const SECRETS_ALL_FOUND = 'Alle gefunden. Respekt, du bist gründlicher als die meisten Personaler.';

// ---- Terminal (one of the secrets) ----

export const TERMINAL = {
  welcome: 'Willkommen. Tipp `help`, wenn du dich traust.',
  help: 'Befehle: about, projekte, kontakt, kaffee',
  kaffee: "Kaffee ist alle. Versuch's mit kontakt, dann gehen wir einen trinken.",
  about: [
    'Adrian Abdullahu · IT-Systemelektroniker aus Wuppertal',
    'Ausbildung bei der Deutschen Telekom AG (09/2023 – 11/2026), erfolgreich abgeschlossen.',
    'Glasfaser, Entstörung, IT-Systeme. Nach Feierabend: eigene Web- und Handy-Apps.',
  ],
  projekte: [
    'MieterPlus – Web-Plattform und Handy-App für Mieter und Vermieter',
    '  → mieterplus.abdullahu.de',
    'Persönliche Website – genau die hier. Zimmer und Momo aus Blender.',
  ],
  kontakt: [`Mail:     ${EMAIL}`, 'LinkedIn: linkedin.com/in/adrian-abdullahu-136b04238'],
  unknown: (cmd: string) => `Befehl nicht gefunden: ${cmd}. Tipp help.`,
};
