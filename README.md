# The Nurse Trail

**Can you survive the school year?**

Oregon Trail, but the wagon is a school nurse's office. The trail is the school year — September to the last day of school. You are the nurse. Reach June with your sanity intact.

## The game

- **Outfitting (August):** spend the district supply budget before the year starts. Ice packs, band-aids, tissues, crackers, juice boxes. Every choice hurts later.
- **The trail (September → June):** advance through the year day by day. Supplies drain, kids stream in, and the calendar is full of landmarks — the Day After Halloween, Winter Break (a fort: rest and restock), Flu Season (the mountain pass, where runs go to die), Field Day, and the Last Day of School.
- **Resources:** supplies, budget, reputation, and **sanity** — the real health bar.
- **Grade level is the difficulty:** Elementary (more tears, easier fakers), Middle School (maximum drama), High School (sports injuries and bigger problems).

## Signature mechanic: the faker check

A student presents symptoms. Read the clues — the timing, the performance, the record — then decide:

- **Treat him** — costs supplies
- **Send him back** — risk: he was actually sick
- **Rest 10 minutes and we'll see** — fakers get bored and recover miraculously
- **Ask when he last pooped** — the veteran's opener. Half of all mystery stomach aches end right here.

## Boss events

Drawn from real school-nurse life: the Edible Incident, the Beer Case, helicopter parents, "we never got the reminder," dodgeball day, blacktop soccer, and the sub who did nothing while you were gone.

## Concept art

Four concept screens set the art direction — pixel-art Oregon Trail homage: title screen, trail view, the faker check, and the Edible Incident.

**[View the concept art folder (Google Drive)](https://drive.google.com/drive/folders/1lGemEFA37_XzQgjl3pS2DqCOACnYNkOP)**

## How this gets built

This game follows the Focus Otter game-dev playbook — engine rules, art pipeline, and the prototype-to-production flow:

**[focusOtter/game-dev-starter](https://github.com/focusOtter/game-dev-starter)** — how a Focus Otter game gets made.

Short version: Phaser for 2D/web, prototype first, the player's verdict on feel is the acceptance test.

## Run Locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create the production site in `dist/`.

Click or tap the on-screen buttons to play. On a keyboard, use **Enter** or **Space** to advance a week or continue from a result, **1–4** for Faker Check moves and Edible Incident tasks, and **M** to toggle sound.

## Status

Playable v1 prototype. Full design doc: [DESIGN.md](DESIGN.md).

Built with Phaser (2D, web). A family project: one game for each member of the family — this one is the nurse's.
