import type {
  DeathReason, EventChoice, FakerCase, GradeLevel, LandmarkInfo,
  Outcome, SupplyKey, Tombstone, TrailEvent,
} from './types';

interface GradeConfig {
  name: string;
  budget: number;
  clueDifficulty: 'easy' | 'normal' | 'hard';
  drainMultiplier: number;
  scoreMultiplier: number;
  description: string;
}

export const DEFAULT_GRADE: GradeLevel = 'middle';

export const GRADE_CONFIGS: Record<GradeLevel, GradeConfig> = {
  elementary: {
    name: 'Elementary School', budget: 600, clueDifficulty: 'easy',
    drainMultiplier: 0.8, scoreMultiplier: 1,
    description: 'More tears, more funding, and fakers who practically confess.',
  },
  middle: {
    name: 'Middle School', budget: 450, clueDifficulty: 'normal',
    drainMultiplier: 1, scoreMultiplier: 1.5,
    description: "Jess’s office. Contraband, social warfare, and the best stories.",
  },
  high: {
    name: 'High School', budget: 400, clueDifficulty: 'hard',
    drainMultiplier: 1.15, scoreMultiplier: 2,
    description: 'Bigger kids, bigger sports injuries, and less money to treat them.',
  },
};

export const SUPPLY_CATALOG: Record<SupplyKey, { name: string; unit: string; cost: number; description: string }> = {
  icePacks: { name: 'Ice Packs', unit: 'pack', cost: 4, description: 'The universal medicine.' },
  bandAids: { name: 'Band-Aids', unit: 'strip', cost: 2, description: 'For scraped knees and wounded pride.' },
  tissues: { name: 'Tissues', unit: 'box', cost: 3, description: 'For runny noses and surprise tears.' },
  crackers: { name: 'Crackers', unit: 'sleeve', cost: 3, description: 'A bland snack for shaky mornings.' },
  juiceBoxes: { name: 'Juice Boxes', unit: 'box', cost: 4, description: 'Quick fuel after a skipped breakfast.' },
  thermCovers: { name: 'Thermometer Covers', unit: 'cover', cost: 2, description: 'One clean temperature check per cover.' },
  gloves: { name: 'Gloves', unit: 'pair', cost: 3, description: 'Protection when the office gets messy.' },
};

export const SUPPLY_KEYS = Object.keys(SUPPLY_CATALOG) as SupplyKey[];
export const TOTAL_WEEKS = 36;

// Playable weeks skip school closures and compress the winter and end-of-year calendars.
const DATE_ANCHORS = [
  [1, 8, 1], [8, 10, 1], [15, 11, 22], [18, 0, 15], [21, 1, 12],
  [26, 2, 26], [30, 3, 30], [33, 4, 21], [TOTAL_WEEKS, 5, 10],
] as const;
const DAY_MS = 86_400_000;
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getSchoolDate(week: number): string {
  if (week < 1) return 'Aug 25';

  const index = Math.min(TOTAL_WEEKS, Number.isFinite(week) ? Math.floor(week) : TOTAL_WEEKS);
  const rightIndex = DATE_ANCHORS.findIndex(([anchorWeek]) => anchorWeek >= index);
  const [fromWeek, fromMonth, fromDay] = DATE_ANCHORS[Math.max(0, rightIndex - 1)];
  const [toWeek, toMonth, toDay] = DATE_ANCHORS[rightIndex];
  const start = Date.UTC(fromMonth >= 8 ? 2025 : 2026, fromMonth, fromDay);
  const end = Date.UTC(toMonth >= 8 ? 2025 : 2026, toMonth, toDay);
  const elapsedDays = fromWeek === toWeek ? 0 : Math.round((end - start) / DAY_MS * (index - fromWeek) / (toWeek - fromWeek));
  const date = new Date(start + elapsedDays * DAY_MS);
  return `${months[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

function choice(label: string, message: string, deltas: Omit<Outcome, 'message'> = {}): EventChoice {
  return { label, outcome: { message, ...deltas } };
}

export const LANDMARKS: readonly LandmarkInfo[] = [
  {
    id: 'halloween', weeks: [8], title: 'The Day After Halloween',
    description: 'River crossing: sugar crashes all morning. The line is already out the door.',
    choices: [
      choice('Ford It', 'You handle the sugar crash alone. It clears fast, but your cart takes a beating.', { supplies: { icePacks: -4, juiceBoxes: -3 }, sanity: -10, reputation: 2 }),
      choice('Caulk the Office Door', 'Cracker stations keep the sugar rush moving, one paper cup at a time.', { supplies: { crackers: -4 }, sanity: -4, reputation: 3 }),
      choice('Call Vice Principal Ferry', 'The vice principal sends an aide. A quiet morning costs money and some good will.', { budget: -25, reputation: -3 }),
    ],
  },
  {
    id: 'winter_break', weeks: [15], title: 'Winter Break',
    description: 'Fort #1: the school goes quiet. Rest and restock on a district stipend.',
    outcome: { message: 'Two weeks without the bell. +25 sanity and a $120 restocking stipend.', sanity: 25, budget: 120 },
  },
  {
    id: 'flu_season', weeks: [18, 19, 20, 21], title: 'Flu Season (Jan–Feb)',
    description: 'Mountain pass: a gauntlet of dual absences, dwindling supplies, and stomach-bug exposure. Fallen nurses mark the way.',
  },
  {
    id: 'spring_break', weeks: [26], title: 'Spring Break',
    description: 'Fort #2: a quiet week to rest and make one last supply order.',
    outcome: { message: 'You take the long way home. +15 sanity and an $80 restocking stipend.', sanity: 15, budget: 80 },
  },
  {
    id: 'edible_incident', weeks: [30], title: 'The Edible Incident',
    description: 'Late-spring boss: three students need supervision while you coordinate calls to the principal, police, and parents before the timer expires.',
  },
  {
    id: 'field_day', weeks: [33], title: 'Field Day',
    description: 'Final river crossing: sunburn, sprains, a lost tooth, and a sprinkler that has become everyone’s problem.',
    choices: [
      choice('Ford It', 'You sprint between events with a cooler of ice packs. Somehow a sprinkler gets you twice.', { supplies: { icePacks: -5, bandAids: -4 }, sanity: -11, reputation: 5 }),
      choice('Caulk the Office Door', 'You set up a shade station for a snack and a bandage. The sprinkler stays outside.', { supplies: { crackers: -2, bandAids: -3 }, sanity: -5, reputation: 3 }),
      choice('Call Vice Principal Ferry', 'The vice principal calls coverage before the relays. You owe the office a favor.', { budget: -30, reputation: -3 }),
    ],
  },
  {
    id: 'last_day', weeks: [36], title: 'Last Day of School',
    description: 'Oregon at last. The final bell rings, and you still have your sanity.',
  },
];

type CaseClues = Omit<FakerCase, 'outcomes'>;
function fakerCase(clues: CaseClues, treat: Outcome, sendBack: Outcome, rest10: Outcome, askPoop: Outcome): FakerCase {
  return { ...clues, outcomes: { treat, sendBack, rest10, askPoop } };
}

export const FAKER_CASES: readonly FakerCase[] = [
  fakerCase({
    id: 'pre-algebra', studentName: 'Milo', complaint: 'A stomachache that “might be fatal.”',
    clueTiming: 'Pre-algebra quiz starts in 20 minutes.', cluePerformance: 'The groaning stops when his friend walks past.',
    clueRecord: 'Fourth stomachache on a quiz day.', category: 'faker', isStomachRelated: true,
  }, { message: 'He eats the crackers and asks if the quiz is over yet.', supplies: { crackers: -2 }, sanity: -2 },
  { message: 'He heads back and somehow makes a full recovery by lunch.', reputation: 3 },
  { message: 'With no phone for ten minutes, he declares himself cured.', reputation: 4, sanity: -1 },
  { message: '“You know what? I’m good.” He is already halfway out the door.', reputation: 6 }),
  fakerCase({
    id: 'library-cough', studentName: 'Ari', complaint: 'A dramatic, rasping cough.',
    clueTiming: 'His turn to present a book report is next.', cluePerformance: 'The cough comes back exactly when you turn to look.',
    clueRecord: 'His teacher heard nothing during silent reading.', category: 'faker', isStomachRelated: false,
  }, { message: 'A fresh tissue gets the final cough of the performance.', supplies: { tissues: -1 }, sanity: -2 },
  { message: 'Ari makes it through the book report without a single cough.', reputation: 3 },
  { message: 'The recital ends before the ten-minute timer does.', reputation: 4, sanity: -1 },
  { message: '“That’s not where I cough from.” He leaves offended but cough-free.', reputation: -1 }),
  fakerCase({
    id: 'dodgeball-wrist', studentName: 'Tessa', complaint: 'A wrist that “definitely can’t move.”',
    clueTiming: 'The PE teacher just asked her to clear away the dodgeballs.', cluePerformance: 'She signs in, texts, and opens her backpack with that hand.',
    clueRecord: 'Three miracle recoveries before recess this month.', category: 'faker', isStomachRelated: false,
  }, { message: 'Tessa uses the ice pack to chill her water bottle.', supplies: { icePacks: -1 } },
  { message: 'She signs out with her perfectly mobile wrist.', reputation: 3 },
  { message: 'The bell rings and the wrist is ready for recess.', reputation: 4, sanity: -1 },
  { message: 'She gives you a baffled thumbs-up. With that wrist.', reputation: -1 }),
  fakerCase({
    id: 'spelling-bee', studentName: 'Evan', complaint: 'Hiccups strong enough to “rattle his stomach.”',
    clueTiming: 'His spelling bee round is about to begin.', cluePerformance: 'He hiccups once and looks around for an audience.',
    clueRecord: 'The same hiccups appeared before the last spelling round.', category: 'faker', isStomachRelated: true,
  }, { message: 'The hiccups vanish for every sip of juice.', supplies: { juiceBoxes: -1 }, sanity: -1 },
  { message: 'He spells “hiccup” correctly on his first try.', reputation: 3 },
  { message: 'The quiet office turns out to be a terrible stage.', reputation: 4, sanity: -1 },
  { message: 'He decides spelling “onomatopoeia” is the less embarrassing option.', reputation: 6 }),
  fakerCase({
    id: 'lunch-fever', studentName: 'Jordan', complaint: 'Chills and a sore throat.',
    clueTiming: 'It started at lunch, not during a class.', cluePerformance: 'Shivering continues under your spare sweater.',
    clueRecord: 'A sibling went home sick yesterday.', category: 'sick', isStomachRelated: false,
  }, { message: 'A temperature check confirms the fever. A guardian is on the way.', supplies: { thermCovers: -1, tissues: -1 }, sanity: -1, reputation: 6 },
  { message: 'The teacher sends Jordan right back, looking worse.', sanity: -8, reputation: -7 },
  { message: 'Ten minutes later the chills haven’t stopped. You check in and call home.', supplies: { thermCovers: -1 }, sanity: -3, reputation: 3 },
  { message: '“It hurts to swallow, not to sit.” You lose time and still need the thermometer.', sanity: -3, reputation: -2 }),
  fakerCase({
    id: 'blacktop-ankle', studentName: 'Cam', complaint: 'A swollen ankle after soccer.',
    clueTiming: 'Two friends brought Cam in straight from the blacktop.', cluePerformance: 'The swelling is visible even with the sock still on.',
    clueRecord: 'No prior visits, even after minor scrapes.', category: 'sick', isStomachRelated: false,
  }, { message: 'You get Cam off the ankle with an ice pack; the office calls home.', supplies: { icePacks: -2 }, reputation: 6 },
  { message: 'Cam can’t make it up the stairs. The office sends an aide.', sanity: -7, reputation: -8 },
  { message: 'Taking weight off it helps. After a recheck, the ice pack comes out.', supplies: { icePacks: -1 }, sanity: -3, reputation: 3 },
  { message: '“Did I come in on the wrong ankle?” asks Cam.', sanity: -2, reputation: -2 }),
  fakerCase({
    id: 'bus-bug', studentName: 'Nina', complaint: 'A stomachache and nausea.',
    clueTiming: 'She felt ill on the bus and asked for a bag.', cluePerformance: 'Quiet, pale, and happy to skip lunch with friends.',
    clueRecord: 'Two kids on her bus route are out with a bug.', category: 'sick', isStomachRelated: true,
  }, { message: 'You find a quiet place for Nina and call home.', supplies: { gloves: -1, thermCovers: -1 }, sanity: -2, reputation: 6 },
  { message: 'A trash can comes back to your office with Nina.', supplies: { gloves: -2 }, sanity: -7, reputation: -8 },
  { message: 'Nina is still pale after resting. You call home.', supplies: { gloves: -1 }, sanity: -3, reputation: 3 },
  { message: '“This morning.” So much for the easy answer. You call home.', supplies: { gloves: -1 }, sanity: -2, reputation: 2 }),
  fakerCase({
    id: 'no-breakfast', studentName: 'Leo', complaint: 'Dizziness while standing in line.',
    clueTiming: 'Breakfast was skipped to make the early bus.', cluePerformance: 'His hands shake even while he sits down.',
    clueRecord: 'The office has seen him once before on an early practice day.', category: 'sick', isStomachRelated: false,
  }, { message: 'A snack and a check-in put some color back in Leo’s cheeks.', supplies: { crackers: -1, juiceBoxes: -1 }, reputation: 6 },
  { message: 'Leo sits down in the hall. An aide brings him back.', sanity: -7, reputation: -6 },
  { message: 'He still feels shaky after the rest. You set out a snack.', supplies: { crackers: -1, juiceBoxes: -1 }, sanity: -3, reputation: 3 },
  { message: '“Does the cafeteria have a different menu for that?” He still needs a snack.', supplies: { crackers: -1, juiceBoxes: -1 }, sanity: -3 }),
  fakerCase({
    id: 'long-weekend', studentName: 'Riley', complaint: 'A crampy stomachache that comes and goes.',
    clueTiming: 'It started on a long weekend trip, nowhere near a quiz.', cluePerformance: 'The cramps linger when their friend suggests going outside.',
    clueRecord: 'No bathroom pass used for several days.', category: 'constipated', isStomachRelated: true,
  }, { message: 'You use up a juice box and eventually get Riley to try the bathroom.', supplies: { juiceBoxes: -1 }, sanity: -2, reputation: 3 },
  { message: 'Riley returns with the same cramps before the next bell.', sanity: -4, reputation: -3 },
  { message: 'The rest helps a little, but Riley still asks for a bathroom pass.', sanity: -2, reputation: 2 },
  { message: '“Since Friday.” A cup of water and a private bathroom later, Riley is back in class.', reputation: 9 }),
  fakerCase({
    id: 'stage-fright', studentName: 'Sam', complaint: 'Belly pain during a rehearsal.',
    clueTiming: 'Sam volunteered for the solo and doesn’t want to miss it.', cluePerformance: 'Very still until a cramp hits; no interest in an audience.',
    clueRecord: 'Last visit went away after a long bathroom trip.', category: 'constipated', isStomachRelated: true,
  }, { message: 'Crackers go untouched. The bathroom finally saves rehearsal.', supplies: { crackers: -1 }, sanity: -2, reputation: 2 },
  { message: 'Sam misses the solo after all and returns to your office.', sanity: -4, reputation: -3 },
  { message: 'Quiet helps Sam admit that a bathroom trip might help more.', sanity: -2, reputation: 3 },
  { message: '“Maybe three days ago?” Water, a bathroom break, and Sam makes the solo.', reputation: 9 }),
  fakerCase({
    id: 'field-trip-bus', studentName: 'Quinn', complaint: 'Stomach cramps after a field trip.',
    clueTiming: 'The class just got back from four hours on a bus.', cluePerformance: 'Other kids are eating lunch; Quinn picks at the tray.',
    clueRecord: 'Never uses the bathroom when there’s a line.', category: 'constipated', isStomachRelated: true,
  }, { message: 'The juice is appreciated, but the quiet bathroom does the work.', supplies: { juiceBoxes: -1 }, sanity: -2, reputation: 3 },
  { message: 'Quinn misses another class waiting for a free stall.', sanity: -4, reputation: -4 },
  { message: 'Quinn asks if your bathroom has a lock. Mystery nearly solved.', sanity: -1, reputation: 3 },
  { message: '“Not since we left yesterday.” Water, privacy, and back to class.', reputation: 8 }),
  fakerCase({
    id: 'locker-room-lunch', studentName: 'Jamie', complaint: 'An aching belly after lunch.',
    clueTiming: 'The ache has been on and off since the tournament trip.', cluePerformance: 'They’ve missed part of a game they actually wanted to play.',
    clueRecord: 'They admit to skipping bathroom breaks during away games.', category: 'constipated', isStomachRelated: true,
  }, { message: 'The juice buys time, but a proper bathroom break finally helps.', supplies: { juiceBoxes: -1 }, sanity: -2, reputation: 3 },
  { message: 'Jamie can’t focus through the afternoon and comes right back.', sanity: -4, reputation: -3 },
  { message: 'The bench is no cure, but a private bathroom starts to sound better.', sanity: -1, reputation: 3 },
  { message: '“Last home game?” You offer water and a bathroom without a line.', reputation: 8 }),
];

function reminderEvent(id: string, activity: string): TrailEvent {
  return {
    id,
    title: '"We never got the reminder"',
    description: `${activity} is next week. Send reminders now; some parents still won’t see them.`,
    choices: [
      choice('Send 1 reminder', 'You send the usual Friday reminder and hope for the best.', { sanity: -1, reminderPlan: { activity, count: 1 } }),
      choice('Send 2 reminders', 'You spend part of lunch sending a second reminder.', { sanity: -3, reminderPlan: { activity, count: 2 } }),
      choice('Send 3 reminders', 'You give up your prep period to contact families one last time.', { sanity: -5, reminderPlan: { activity, count: 3 } }),
    ],
  };
}

export const TRAIL_EVENTS: readonly TrailEvent[] = [
  {
    id: 'beer_case', title: 'The Beer Case', grades: ['middle', 'high'],
    description: 'A student brought a case of beer to recess and drank three. Word travels faster than the bell.',
    choices: [
      choice('Supervise and coordinate', 'You stay with the student and bring in the principal and a guardian.', { sanity: -9, reputation: 12 }),
      choice('Radio for an aide', 'The aide helps supervise while you reach the principal and a guardian. Word still spreads.', { sanity: -6, reputation: 5 }),
    ],
  },
  {
    id: 'nonchalant_parent', title: '"Kids will be kids"',
    description: 'A parent waves off the incident. They are not coming in.',
    choices: [
      choice('Document the call', 'There is no backup today, but at least there’s a record.', { sanity: -4, reputation: 2 }),
      choice('Try them again', 'You get voicemail and lose another ten minutes.', { sanity: -6 }),
    ],
  },
  {
    id: 'helicopter_parent', title: 'The Helicopter Parent',
    description: 'The ice pack was “too cold.” A parent is threatening to call the superintendent.',
    choices: [
      choice('Listen and log it', 'You lose a chunk of your afternoon and most of your patience.', { sanity: -8 }),
      choice('Bring in the principal', 'Now there are two people listening to the same story.', { sanity: -6 }),
    ],
  },
  reminderEvent('physical_reminders', 'Physicals'),
  reminderEvent('dental_reminders', 'The Dental Bus'),
  reminderEvent('exclusion_reminders', 'Exclusion Day'),
  {
    id: 'teacher_dump_off', title: 'Teacher Dump-off',
    description: 'A teacher drops off two students who somehow got headaches at the same moment.',
    choices: [
      choice('Ask for separate stories', 'They disagree on which side hurts and agree to return to class.', { sanity: -1, reputation: 3 }),
      choice('Make up two care kits', 'They ask if they can keep the supplies in their desks.', { supplies: { icePacks: -2, tissues: -1 }, reputation: 1 }),
    ],
  },
  {
    id: 'the_sub', title: 'The Sub',
    description: 'You were out yesterday. Three drawers are empty; nobody saw the substitute nurse.',
    choices: [
      choice('Rebuild the cart', 'You count everything twice. The numbers don’t improve.', { supplies: { bandAids: -3, tissues: -2, gloves: -1 }, sanity: -4 }),
      choice('Triage the line first', 'You get to the supply closet an hour later, and it still looks haunted.', { supplies: { bandAids: -3, tissues: -2, gloves: -1 }, sanity: -6, reputation: 3 }),
    ],
  },
  {
    id: 'adult_patient', title: 'Adult Patients',
    description: 'A teacher asks you to take their temperature, then asks if they can lie down until fifth period.',
    choices: [
      choice('Take their temperature', 'Normal. They ask if the other ear might run hotter.', { supplies: { thermCovers: -2 }, sanity: -2, reputation: 2 }),
      choice('Point them to the staff room', 'The cot stays free for students. You hear a sigh all the way down the hall.', { reputation: -2 }),
    ],
  },
  {
    id: 'dodgeball', title: 'Dodgeball Day',
    description: 'The gym teacher announces a dodgeball tournament. Expect an injury spike next week.',
    choices: [
      choice('Set aside ice packs', 'You mark a bin for next week and brace for the whistle.', { dodgeballSpike: true, sanity: 1 }),
      choice('Ask for a warm-up round', 'The gym teacher agrees. Nobody says anything about the second round.', { dodgeballSpike: true, reputation: 2 }),
    ],
  },
  {
    id: 'blacktop_soccer', title: 'Blacktop Soccer',
    description: 'One sprain, two grazed knees, and an arm that has been declared “broken” by the crowd.',
    choices: [
      choice('Open the ice cooler', 'Scrapes are cleaned and the sprain gets the last seat by the fan.', { supplies: { icePacks: -2, bandAids: -2 }, reputation: 4 }),
      choice('Treat the urgent injuries first', 'You keep a pack in reserve, but the sideline commentators aren’t pleased.', { supplies: { icePacks: -1, bandAids: -1 }, sanity: -3 }),
    ],
  },
  {
    id: 'lice_check', title: 'Lice Check Day',
    description: 'A fifth-grader said “itchy,” and now the entire hallway is scratching.',
    choices: [
      choice('Check one class at a time', 'The rumor travels faster than the line, but the line is under control.', { supplies: { gloves: -3 }, sanity: -4, reputation: 4 }),
      choice('Call teachers for backup', 'They keep the queue calm while you check the flagged students.', { supplies: { gloves: -1 }, sanity: -3, reputation: 1 }),
    ],
  },
  {
    id: 'full_moon', title: 'Full Moon',
    description: 'The calls have started before morning announcements. A teacher asks to borrow your ice packs for a paper cut.',
    choices: [
      choice('Follow the queue', 'You keep the door open and clear every visit, one at a time.', { sanity: -5, supplies: { tissues: -2 }, reputation: 4 }),
      choice('Set a five-minute reset', 'A short break keeps the office intact, even if the line grows.', { sanity: 2, reputation: -2 }),
    ],
  },
  {
    id: 'stomach_bug', title: 'Stomach Bug',
    description: 'A stomach bug is sweeping a grade. The custodian now knows your office extension by heart.',
    choices: [
      choice('Call for coverage and clean up', 'With extra hands, you keep the sick area separate and stay on your feet.', { supplies: { gloves: -4, tissues: -3 }, sanity: -5, reputation: 6 }),
      choice('Risk covering the surge alone', 'You clear the line, but the bugs come home with you.', { deathReason: 'stomachBug' }),
    ],
  },
  {
    id: 'swallowed_item', title: 'The Missing Game Piece',
    description: 'A student swears they swallowed the class board game’s smallest piece. The class is split on whether it was a dare.',
    choices: [
      choice('Follow school protocol', 'You supervise, make the calls, and tell the teacher to count their pieces.', { sanity: -4, reputation: 5 }),
      choice('Call for an aide', 'The aide helps keep the rumor mill out of the office while you make the calls.', { sanity: -2, reputation: 2 }),
    ],
  },
];

export const TOMBSTONES: readonly Tombstone[] = [
  { nurseName: 'Nurse Dana', epitaph: 'Here lies Nurse Dana. February. Flu season.' },
  { nurseName: 'Nurse Pat', epitaph: 'Here lies Nurse Pat. The last ice pack went to a teacher.' },
  { nurseName: 'Nurse Jo', epitaph: 'Here lies Nurse Jo. Sent three reminders. No one got them.' },
  { nurseName: 'Nurse Sol', epitaph: 'Here lies Nurse Sol. “It’s only one more round of dodgeball.”' },
  { nurseName: 'Nurse Bell', epitaph: 'Here lies Nurse Bell. The sub left a note: “Quiet day.”' },
  { nurseName: 'Nurse Jules', epitaph: 'Here lies Nurse Jules. Counted 34 sick kids. Became the 35th.' },
];

export const DEATH_SCREENS: Record<DeathReason, string> = {
  burnout: 'You have burned out. Here lies a nurse who stayed for one more bell.',
  outOfIcePacks: 'You have run out of ice packs.',
  stomachBug: 'You have caught the stomach bug. You treated 34 kids and became the 35th.',
};
