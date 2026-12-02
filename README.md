# adrian — Momos Zimmer

Adrians Lebenslauf als kleines 3D-Zimmer. Momo wohnt darin, führt auf Wunsch
durch zehn Stationen und läuft zu den Möbeln, die zu Adrians Werdegang gehören.
Unter dem Zimmer steht derselbe Lebenslauf als normaler Text (auch ohne JavaScript).

React 18 · TypeScript · Vite · Tailwind · three.js / React Three Fiber · Framer Motion.
Das Zimmer und Momo sind in Blender gebaut.

```bash
npm install
npm run dev
```

## Wo was steckt

| Was | Wo |
| --- | --- |
| Alles, was Momo sagt (Stationen, Tour, Geheimnisse, Terminal) | `src/data/content.ts` |
| Namen der Objekte im 3D-Modell, die der Code braucht | `src/data/nodes.ts` |
| Ablauf (Begrüßung, Tour, freies Umschauen, Laufen, Pieksen) | `src/dialogue/director.ts` |
| Tageszeit (Europe/Berlin) und Schnee (Open-Meteo, 30 min gecacht) | `src/state/environment.ts` |
| 5 Geheimnisse, Fortschritt im localStorage | `src/state/secrets.ts`, `src/scene/Secrets.tsx` |
| Momos Murmel-Stimme (Web Audio, keine Dateien) | `src/audio/babble.ts` |
| 3D: Laufen, Kamera, Licht, Tag/Nacht, Schnee, Rendern nur bei Bedarf | `src/scene/` |
| Begrüßung, Tourleiste, Sprechblase, Terminal, Lebenslauf-Fenster | `src/ui/` |
| Spielekiste: Keepy-Uppy, Entstörung!, Zimmer-Memory | `src/games/` |
| Lebenslauf als Text, Meta-Tags | `index.html` |
| Impressum / Datenschutz (noch Platzhalter) | `impressum/`, `datenschutz/` |
| Weiterleitung www → ohne www, Sicherheits-Header | `vercel.json` |

Neue Station? In `content.ts` eintragen, in `TOPIC_IDS` / `TOPIC_NODES` in
`nodes.ts` aufnehmen und im Blender-File ein `Hotspot_…`-Empty plus einen
`Spot_…`-Punkt am Boden anlegen.

## Zum Testen

| URL-Parameter | Wirkung |
| --- | --- |
| `?zeit=tag` / `abend` / `nacht` | Tageszeit erzwingen |
| `?schnee=1` / `?schnee=0` | Schnee an / aus, egal wie das Wetter ist |
| `?perf=low` / `?perf=high` | schwaches / starkes Gerät simulieren (Schatten, Auflösung) |

## Das Zimmer bearbeiten

`blender/momo_room_source.blend` ist die bearbeitbare Quelle. Alle Möbel sind
dort noch einzelne Objekte. `blender/add_stations.py` legt die Stationen
Werkzeugkasten, Schneeschieber und Handy sowie die Geheimnisse an (lässt sich
mehrfach ausführen). Nach Änderungen exportieren:

```bash
blender -b blender/momo_room_source.blend -P blender/export_room.py
```

Das Skript fasst die Möbel pro `Hotspot_…` und `Secret_…` zusammen (weniger
Draw-Calls), komprimiert mit Draco und schreibt `public/models/room.glb`
(rund 400 KB). Es bricht ab, falls ein Objekt fehlt, das die Website braucht.
`Char_*`-Teile, `Desk_Screen` und alle Empties bleiben einzeln, weil der Code
sie per Name animiert. Den Draco-Decoder liefert die Seite selbst aus
(`public/draco/`), damit keine fremde Domain nötig ist.

## Barrierefreiheit und Leistung

- Unter dem Zimmer und oben rechts gibt es den ganzen Lebenslauf als normalen Text.
- Jede Zeile von Momo landet zusätzlich in einer `aria-live`-Region.
- Tastatur: Leertaste/Enter = weiter, ←/→ = Tour zurück/weiter, 1–9 und 0 = Station wählen, Esc = schließen.
- Bei `prefers-reduced-motion` springt die Kamera statt zu fahren, und es schneit nicht.
- Gerendert wird nur, wenn sich etwas bewegt. Auflösung höchstens 2×, auf schwachen Geräten ohne Schatten.
