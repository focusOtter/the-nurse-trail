import {
  DEFAULT_GRADE, FAKER_CASES, GRADE_CONFIGS, LANDMARKS, SUPPLY_CATALOG, SUPPLY_KEYS, TOMBSTONES,
  TOTAL_WEEKS, TRAIL_EVENTS,
} from './data';
import type {
  DeathReason, Encounter, FakerCase, FakerMove, GameState, GradeLevel, LeaderboardEntry, Outcome, OutcomeDeltas,
  Pace, ReminderPlan, Supplies, SupplyKey, TrailEvent,
} from './types';

const EMPTY_SUPPLIES: Supplies = {
  icePacks: 0, bandAids: 0, tissues: 0, crackers: 0, juiceBoxes: 0, thermCovers: 0, gloves: 0,
};
const PACK_SHARE: Supplies = {
  icePacks: 0.38, bandAids: 0.13, tissues: 0.12, crackers: 0.09, juiceBoxes: 0.10, thermCovers: 0.09, gloves: 0.09,
};
const BASE_DRAIN: Supplies = {
  icePacks: 0.9, bandAids: 0.65, tissues: 0.5, crackers: 0.25, juiceBoxes: 0.25, thermCovers: 0.35, gloves: 0.3,
};
const FLU_DRAIN: Supplies = {
  icePacks: 0.65, bandAids: 0, tissues: 1.5, crackers: 0, juiceBoxes: 0, thermCovers: 1.2, gloves: 1.5,
};
const PACE_CONFIGS: Record<Pace, { drain: number; sanity: number; reputation: number }> = {
  steady: { drain: 1, sanity: 0, reputation: 0 },
  stressed: { drain: 0.8, sanity: -2, reputation: -1 },
  flu_hours: { drain: 1.25, sanity: 1, reputation: 0 },
};

function clamp(value: number, min: number, max = Infinity): number {
  return Math.min(max, Math.max(min, value));
}

function initialState(gradeLevel: GradeLevel, nurseName: string): GameState {
  return {
    gradeLevel,
    nurseName: nurseName.trim() || 'Jess',
    week: 0,
    pace: 'steady',
    supplies: { ...EMPTY_SUPPLIES },
    budget: GRADE_CONFIGS[gradeLevel].budget,
    sanity: 100,
    reputation: 50,
    fakersCaught: 0,
    scoreBonus: 0,
    dodgeballSpike: false,
    status: 'playing',
    deathReason: null,
  };
}

export class GameStateManager {
  trailMessage = '';
  private current = initialState(DEFAULT_GRADE, 'Jess');
  private drainRemainder = { ...EMPTY_SUPPLIES };
  private seenFakerCases = new Set<string>();
  private seenEvents = new Set<string>();
  private teacherReferral = false;
  private reminderPlan?: ReminderPlan;
  private lastClosetHuntWeek = -3;
  private recorded = false;

  constructor(private readonly random: () => number = Math.random) {}

  get state(): Readonly<GameState> {
    return this.current;
  }

  get pendingReminder(): Readonly<ReminderPlan> | undefined {
    return this.reminderPlan;
  }

  get weeksUntilClosetHunt(): number {
    return Math.max(0, this.lastClosetHuntWeek + 3 - this.current.week);
  }

  newGame(gradeLevel: GradeLevel, nurseName = 'Jess'): Readonly<GameState> {
    this.current = initialState(gradeLevel, nurseName);
    this.trailMessage = '';
    this.drainRemainder = { ...EMPTY_SUPPLIES };
    this.seenFakerCases.clear();
    this.seenEvents.clear();
    this.teacherReferral = false;
    this.reminderPlan = undefined;
    this.lastClosetHuntWeek = -3;
    this.recorded = false;
    return this.current;
  }

  buySupply(key: SupplyKey, qty: number): boolean {
    if (this.current.status !== 'playing' || !Number.isSafeInteger(qty) || qty < 1) return false;

    const cost = SUPPLY_CATALOG[key].cost * qty;
    if (cost > this.current.budget) return false;

    this.current.budget -= cost;
    this.current.supplies[key] += qty;
    return true;
  }

  sellSupply(key: SupplyKey, qty: number): boolean {
    if (this.current.week !== 0 || this.current.status !== 'playing'
      || !Number.isSafeInteger(qty) || qty < 1 || qty > this.current.supplies[key]) return false;

    this.current.supplies[key] -= qty;
    this.current.budget += SUPPLY_CATALOG[key].cost * qty;
    return true;
  }

  clearSupplies(): void {
    for (const key of SUPPLY_KEYS) this.sellSupply(key, this.current.supplies[key]);
  }

  applyRecommendedPack(): void {
    if (this.current.week !== 0 || this.current.status !== 'playing') return;

    const startingBudget = GRADE_CONFIGS[this.current.gradeLevel].budget;
    for (const key of SUPPLY_KEYS) {
      const { cost } = SUPPLY_CATALOG[key];
      const target = Math.floor(startingBudget * PACK_SHARE[key] / cost);
      const needed = target - this.current.supplies[key];
      const affordable = Math.floor(this.current.budget / cost);
      this.buySupply(key, Math.min(needed, affordable));
    }
  }

  setPace(pace: Pace): void {
    if (this.current.status === 'playing') this.current.pace = pace;
  }

  huntCloset(): Outcome | null {
    if (this.current.status !== 'playing' || this.weeksUntilClosetHunt > 0) return null;

    this.lastClosetHuntWeek = this.current.week;
    const outcome = this.pick<Outcome>([
      { message: 'Behind the paper towels: five ice packs and four bandages.', supplies: { icePacks: 5, bandAids: 4 }, sanity: -2 },
      { message: 'The emergency kit holds three ice packs and five sleeves of crackers.', supplies: { icePacks: 3, crackers: 5 }, sanity: -3 },
      { message: 'An avalanche of forms buries a bag of ice packs, bandages, and crackers.', supplies: { icePacks: 4, bandAids: 2, crackers: 2 }, sanity: -5 },
    ]);
    this.applyOutcome(outcome);
    return outcome;
  }

  advanceWeek(): Encounter {
    if (this.current.status !== 'playing') return { type: 'quiet' };

    const week = ++this.current.week;
    const landmark = LANDMARKS.find((entry) => entry.weeks.includes(week));
    const inFluSeason = landmark?.id === 'flu_season';

    this.applyOutcome(this.weeklyDrain(inFluSeason));
    if (this.current.deathReason) return { type: 'quiet' };

    // The forts' rewards are granted on arrival; their screens can open the restock shop.
    if (landmark?.outcome) this.applyOutcome(landmark.outcome);
    if (landmark?.weeks[0] === week) {
      return { type: landmark.id === 'edible_incident' ? 'boss' : 'landmark', landmark };
    }
    if (inFluSeason) {
      const fluWeek = landmark.weeks.indexOf(week);
      if (fluWeek === 1) return { type: 'tombstone', tombstone: this.pick(TOMBSTONES) };
      if (fluWeek === 2) {
        const bug = TRAIL_EVENTS.find((event) => event.id === 'stomach_bug');
        if (bug) return { type: 'event', event: bug };
      }
    }
    if (this.reminderPlan) {
      const plan = this.reminderPlan;
      this.reminderPlan = undefined;
      return { type: 'event', event: this.reminderWave(plan) };
    }
    if (week === 1 || this.teacherReferral) {
      this.teacherReferral = false;
      return { type: 'faker', fakerCase: this.nextFakerCase() };
    }

    const roll = this.random();
    if (roll < 0.35) return { type: 'faker', fakerCase: this.nextFakerCase() };
    if (roll < (inFluSeason ? 0.9 : 0.7)) return { type: 'event', event: this.nextEvent() };
    return { type: 'quiet' };
  }

  applyOutcome(deltas: OutcomeDeltas): void {
    if (this.current.status !== 'playing') return;

    let suppliesShort = false;
    for (const key of SUPPLY_KEYS) {
      const remaining = this.current.supplies[key] + (deltas.supplies?.[key] ?? 0);
      if (remaining < 0) suppliesShort = true;
      this.current.supplies[key] = clamp(remaining, 0);
    }
    this.current.sanity = clamp(this.current.sanity + (deltas.sanity ?? 0), 0, 100);
    const reputation = deltas.reputation ?? 0;
    this.current.reputation = clamp(this.current.reputation + (suppliesShort ? Math.min(reputation, 0) : reputation), 0, 100);
    this.current.scoreBonus = clamp(this.current.scoreBonus + (deltas.scoreBonus ?? 0), 0);
    this.current.budget = clamp(this.current.budget + (deltas.budget ?? 0), 0);
    this.current.dodgeballSpike = deltas.dodgeballSpike ?? this.current.dodgeballSpike;
    this.reminderPlan = deltas.reminderPlan ?? this.reminderPlan;
    this.current.deathReason = deltas.deathReason ?? null;
    this.checkGameOver();
  }

  resolveFakerCase(fakerCase: FakerCase, move: FakerMove): Outcome {
    if (this.current.status === 'playing' && fakerCase.category === 'faker'
      && (move === 'sendBack' || move === 'rest10' || (move === 'askPoop' && fakerCase.isStomachRelated))) {
      this.current.fakersCaught++;
    }
    const outcome = fakerCase.outcomes[move];
    this.applyOutcome(outcome);
    return outcome;
  }

  checkGameOver(): DeathReason | null {
    if (this.current.status === 'playing') {
      const reason = this.current.deathReason
        ?? (this.current.sanity === 0 ? 'burnout' : null)
        ?? (this.current.week > 0 && this.current.supplies.icePacks === 0 ? 'outOfIcePacks' : null);

      if (reason) {
        this.current.status = 'lost';
        this.current.deathReason = reason;
      } else if (this.current.week === TOTAL_WEEKS) {
        this.current.status = 'won';
      }
    }
    return this.current.deathReason;
  }

  calculateScore(): number {
    const { week, sanity, reputation, status, gradeLevel, scoreBonus } = this.current;
    const completion = status === 'won' ? 500 : 0;
    return Math.round((week * 25 + sanity * 3 + reputation * 5 + completion) * GRADE_CONFIGS[gradeLevel].scoreMultiplier) + scoreBonus;
  }

  recordRun(store: LeaderboardStore): LeaderboardEntry[] {
    if (this.recorded || this.current.status === 'playing') return store.getEntries();

    this.recorded = true;
    const { nurseName, gradeLevel, week } = this.current;
    return store.addEntry({ nurseName, gradeLevel, week, score: this.calculateScore() });
  }

  private weeklyDrain(inFluSeason: boolean): OutcomeDeltas {
    const pace = PACE_CONFIGS[this.current.pace];
    const gradeMultiplier = GRADE_CONFIGS[this.current.gradeLevel].drainMultiplier;
    const supplies: Partial<Supplies> = {};
    let shortages = 0;

    for (const key of SUPPLY_KEYS) {
      const dodgeballDemand = this.current.dodgeballSpike ? (key === 'icePacks' ? 3 : key === 'bandAids' ? 2 : 0) : 0;
      const demand = (BASE_DRAIN[key] + (inFluSeason ? FLU_DRAIN[key] : 0)) * pace.drain * gradeMultiplier
        + dodgeballDemand + this.drainRemainder[key];
      const amount = Math.floor(demand + 1e-9);
      this.drainRemainder[key] = Math.max(0, demand - amount);
      supplies[key] = -amount;
      if (amount > this.current.supplies[key]) shortages++;
    }

    const fluStress = inFluSeason ? (this.current.pace === 'flu_hours' ? 3 : 6) : 0;
    return {
      supplies,
      sanity: pace.sanity - fluStress - Math.min(shortages, 3),
      reputation: pace.reputation,
      dodgeballSpike: false,
    };
  }

  private nextFakerCase(): FakerCase {
    const entry = this.pickUnseen(FAKER_CASES, this.seenFakerCases);
    if (GRADE_CONFIGS[this.current.gradeLevel].clueDifficulty !== 'easy' || entry.category !== 'faker') return entry;

    return { ...entry, cluePerformance: `${entry.cluePerformance} “Can you write me a pass so I can skip it?”` };
  }

  private nextEvent(): TrailEvent {
    const nextWeek = this.current.week + 1;
    const nextWeekIsScripted = LANDMARKS.some(({ id, weeks }) =>
      weeks[0] === nextWeek || (id === 'flu_season' && weeks.slice(1, 3).includes(nextWeek)));
    const available = TRAIL_EVENTS.filter((entry) =>
      (!entry.grades || entry.grades.includes(this.current.gradeLevel))
      && (!nextWeekIsScripted || !entry.choices.some(({ outcome }) => outcome.reminderPlan)));
    const event = this.pickUnseen(available, this.seenEvents);
    this.teacherReferral = event.id === 'teacher_dump_off';
    return event;
  }

  private reminderWave({ activity, count }: ReminderPlan): TrailEvent {
    const descriptions = [
      'The phone rings all morning. Everyone wants the form again.',
      'The line is shorter, but several families still need another copy.',
      'Only a few parents still swear nobody told them.',
    ];
    return {
      id: 'reminder_wave',
      title: activity,
      description: descriptions[count - 1],
      choices: [{
        label: 'Handle the calls',
        outcome: { message: 'The last parent hangs up just before the bell.', sanity: count * 2 - 8, reputation: count * 3 - 6 },
      }],
    };
  }

  private pickUnseen<T extends { id: string }>(entries: readonly T[], seen: Set<string>): T {
    let remaining = entries.filter((entry) => !seen.has(entry.id));
    if (!remaining.length) {
      seen.clear();
      remaining = [...entries];
    }
    const result = this.pick(remaining);
    seen.add(result.id);
    return result;
  }

  private pick<T>(entries: readonly T[]): T {
    return entries[Math.floor(this.random() * entries.length)];
  }
}

const LEADERBOARD_KEY = 'nurse-trail.leaderboard';
const LEADERBOARD_LIMIT = 10;
const DEFAULT_ENTRIES: readonly LeaderboardEntry[] = [
  { nurseName: 'Nurse Band-Aid', gradeLevel: 'middle', score: 1840, week: 36 },
  { nurseName: 'Nurse Icebox', gradeLevel: 'high', score: 1420, week: 27 },
  { nurseName: 'Nurse Tissue', gradeLevel: 'elementary', score: 980, week: 22 },
];

function isLeaderboardEntry(value: unknown): value is LeaderboardEntry {
  if (!value || typeof value !== 'object') return false;

  const entry = value as Partial<LeaderboardEntry>;
  return typeof entry.nurseName === 'string' && entry.nurseName.trim().length > 0
    && (entry.gradeLevel === 'elementary' || entry.gradeLevel === 'middle' || entry.gradeLevel === 'high')
    && typeof entry.score === 'number' && Number.isSafeInteger(entry.score) && entry.score >= 0
    && typeof entry.week === 'number' && Number.isInteger(entry.week) && entry.week >= 0 && entry.week <= TOTAL_WEEKS;
}

function topEntries(entries: readonly LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => b.score - a.score || b.week - a.week).slice(0, LEADERBOARD_LIMIT);
}

export class LeaderboardStore {
  private fallback = topEntries(DEFAULT_ENTRIES);
  private storageDirty = false;

  getEntries(): LeaderboardEntry[] {
    try {
      const saved = this.storageDirty ? null : globalThis.localStorage.getItem(LEADERBOARD_KEY);
      if (saved !== null) {
        const entries: unknown = JSON.parse(saved);
        if (Array.isArray(entries) && entries.length > 0 && entries.every(isLeaderboardEntry)) {
          this.fallback = topEntries(entries);
        }
      }
    } catch {
      // Private browsing and disabled storage still allow scores for this session.
    }
    return this.fallback.map((entry) => ({ ...entry }));
  }

  addEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
    if (!isLeaderboardEntry(entry)) return this.getEntries();

    this.fallback = topEntries([...this.getEntries(), { ...entry }]);
    try {
      globalThis.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(this.fallback));
      this.storageDirty = false;
    } catch {
      this.storageDirty = true;
    }
    return this.fallback.map((record) => ({ ...record }));
  }
}

export const gameState = new GameStateManager();
export const leaderboardStore = new LeaderboardStore();
