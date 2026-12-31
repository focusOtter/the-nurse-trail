# Oregon Trail for School Nurses — design notes

_Started 2026-12-30/31 by Michael and Edison. Michael's game for his wife Jess, completing the family set (Sofia, Noah, Xavier each have one). Scope picked by Michael: **the full school year**. Engine: Phaser (2D, web-only) per the family engine rule. Edison prototypes; Devin takes production if it grows._

**Name: The Nurse Trail.** Repo: https://github.com/focusOtter/the-nurse-trail — created by Michael in the focusOtter org on 2026-12-31 and kept **public at his decision** (Edison flagged the surprise risk; Michael's call: public is fine — Jess knows a game is being made, just not what it is). Concept art (4 screens, approved by Michael 2026-12-31) lives in this goal's `files/concepts/` — the art direction target for the prototype.

## The pitch

Oregon Trail, but the wagon is a middle school nurse's office. The trail is the school year (September → the last day of school). You are the nurse. Reach June with your sanity intact.

Jess is a **middle school** nurse. Her friends at other grade levels will play too — so grade level is the game's profession/difficulty choice.

## Core resources

- **Supplies:** ice packs (the universal medicine), band-aids, tissues, crackers, juice boxes, thermometer covers, gloves
- **Budget:** the August supply order is the outfitting screen — fixed district money, real trade-offs
- **Sanity:** the health bar. Hits zero = burnout = game over.
- **Reputation:** how the building sees you — generous ice-pack policy vs. "walk it off" strictness trades supplies against reputation

## Grade level = profession choice (Oregon Trail's banker/farmer/carpenter)

- **Elementary school** — more budget per kid, more tears, fewer scandals. Faker detection is easy (they confess).
- **Middle school** (Jess's) — maximum drama. Contraband, edibles, social warfare. Hard mode, best stories.
- **High school** — sports injuries, bigger kids, bigger problems.

## The year (landmarks)

- **September** — outfitting + first-week chaos. Everyone is new, nobody knows where the nurse's office is.
- **The Day After Halloween** — a river crossing. Sugar crashes all morning. Ford it, caulk it, ferry it — no good options.
- **Winter Break** — a fort. Rest, restock, sanity partially restored.
- **Flu Season (Jan–Feb)** — the mountain pass in winter. Where runs go to die.
- **Spring Break** — second fort, smaller.
- **Field Day (May)** — the final river. Sunburn, sprains, a lost tooth, a sprinkler incident.
- **Last Day of School (June)** — Oregon. You made it.

## Signature mechanic: the faker check

A student presents symptoms. Three clues: the timing (math test in 20 minutes), the performance (the cough only happens when you're watching), the record (fourth stomach ache on a test day). Your moves: **Treat** (supplies), **Send back** (risk: they were really sick), or the master move — **"Rest for 10 minutes and let's see"** — fakers get bored and recover miraculously.

Plus the veteran interrogation option (Michael, 2026-12-31): **"Ask them when was the last time they pooped."** Half of all mystery stomach aches in a school nurse's office are exactly this. Outcomes: the kid confesses it was days ago (mystery solved — water, bathroom, back to class; cheap fix, big reputation gain), or the faker folds instantly because there is no follow-up performance for that question. Unlocks early; it's the first tool a real nurse reaches for.

## Event catalog — from Jess's actual stories (via Michael, 2026-12-31)

- **The Beer Case** — a middle schooler brings a case of beer to school and chugs 3 during recess. Major incident event: secure the student, coordinate principal/parents. Big sanity cost, big score if handled clean.
- **The Edible Incident (boss event)** — three girls take an edible; one is twirling around high while the nurse frantically juggles calls to police, principal, and parents. Timed multi-task event.
- **Parent events, two flavors:**
  - *"Kids will be kids"* — nonchalant parents of genuinely bad behavior. No help arrives.
  - *The Helicopter Parent* — mean and outraged over the slightest thing. The snake bite of this game: pure sanity damage, threatens to call the superintendent.
- **"We never got the reminder"** — before physicals, the dental bus, and medical exclusion day, parents claim no reminder arrived. Pre-event choice: spend time sending 1/2/3 reminders — reduces the wave, never eliminates it.
- **Teacher dump-offs** — teachers send kids to the nurse because they don't want to deal with them. A steady faker-pipeline feeding the faker-check mechanic.
- **The Sub** — when the nurse is out (sick day / training), the sub does nothing. Return to chaos: supplies mysteriously depleted, a line of untreated kids.
- **Adult patients** — teachers asking the nurse to take *their* temperature. Staff visits drain supplies and time.
- **Dodgeball Day** — the gym teacher announces dodgeball. A hazard you can see coming: injury spike the next day. Prepare by rationing ice packs.
- **Blacktop soccer** — the daily injury generator. Sprains, scrapes, one dramatic "broken" arm per month that is not broken.

Plus the universal ones from the first sketch: flu week, the stomach bug sweeping a grade, lice check day, a full moon (every school nurse swears it's real), a kindergartner-equivalent swallowing something (middle school version TBD by Jess).

## Death screens (Oregon Trail tombstone energy)

- "You have run out of ice packs."
- "You have caught the stomach bug. You treated 34 kids and became the 35th."
- Tombstones of nurses who didn't make it: "Here lies Nurse Dana. February. Flu season."

## The nurse sprite

Pixel-art Jess, from Michael's reference photos (in `~/workspace/user/files/`, shared 2026-12-31). The work look from photo 1: black cap, black jacket over a light shirt, pink lanyard with badge and keys, big smile — outside at recess duty in the rain. That lanyard + cap combo is the character.

## How it ships (Michael, 2026-12-31)

- **V1 is a surprise.** Jess knows Michael is making her a game — that's all she knows. No details, no playtesting, no showing her anything until v1 is playable end to end. Keep the design and build out of anything Jess can see.
- **After v1: her feedback is the v2 spec.** Jess's playtest report becomes the acceptance checklist, item for item (same flow as Sofia's game) — her verdicts on feel and accuracy close the items, not the test rig.

## Open questions

- Her real greatest-hits list will keep growing — Michael is the source; anonymized before anything ships publicly.
- Which incident is the true final boss: The Edible Incident, or Flu Season itself?
