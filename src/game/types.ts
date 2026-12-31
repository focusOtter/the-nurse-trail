export type GradeLevel = 'elementary' | 'middle' | 'high';
export type Pace = 'steady' | 'stressed' | 'flu_hours';
export type SupplyKey =
  | 'icePacks' | 'bandAids' | 'tissues' | 'crackers'
  | 'juiceBoxes' | 'thermCovers' | 'gloves';
export type Supplies = Record<SupplyKey, number>;
export type FakerMove = 'treat' | 'sendBack' | 'rest10' | 'askPoop';
export type FakerCategory = 'faker' | 'sick' | 'constipated';
export type DeathReason = 'burnout' | 'outOfIcePacks' | 'stomachBug';

export interface ReminderPlan {
  activity: string;
  count: 1 | 2 | 3;
}

export interface OutcomeDeltas {
  supplies?: Partial<Supplies>;
  budget?: number;
  sanity?: number;
  reputation?: number;
  scoreBonus?: number;
  dodgeballSpike?: boolean;
  reminderPlan?: ReminderPlan;
  deathReason?: DeathReason;
}

export interface Outcome extends OutcomeDeltas {
  message: string;
}

export interface FakerCase {
  id: string;
  studentName: string;
  complaint: string;
  clueTiming: string;
  cluePerformance: string;
  clueRecord: string;
  category: FakerCategory;
  isStomachRelated: boolean;
  outcomes: Record<FakerMove, Outcome>;
}

export interface EventChoice {
  label: string;
  outcome: Outcome;
}

export interface TrailEvent {
  id: string;
  title: string;
  description: string;
  choices: readonly EventChoice[];
  grades?: readonly GradeLevel[];
}

export type LandmarkId =
  | 'halloween' | 'winter_break' | 'flu_season' | 'spring_break'
  | 'edible_incident' | 'field_day' | 'last_day';

export interface LandmarkInfo {
  id: LandmarkId;
  title: string;
  description: string;
  weeks: readonly number[];
  choices?: readonly EventChoice[];
  outcome?: Outcome;
}

export interface Tombstone {
  nurseName: string;
  epitaph: string;
}

export interface LeaderboardEntry {
  nurseName: string;
  gradeLevel: GradeLevel;
  score: number;
  week: number;
}

export interface GameState {
  gradeLevel: GradeLevel;
  nurseName: string;
  week: number;
  pace: Pace;
  supplies: Supplies;
  budget: number;
  sanity: number;
  reputation: number;
  fakersCaught: number;
  scoreBonus: number;
  dodgeballSpike: boolean;
  status: 'playing' | 'won' | 'lost';
  deathReason: DeathReason | null;
}

export type Encounter =
  | { type: 'landmark' | 'boss'; landmark: LandmarkInfo }
  | { type: 'faker'; fakerCase: FakerCase }
  | { type: 'event'; event: TrailEvent }
  | { type: 'tombstone'; tombstone: Tombstone }
  | { type: 'quiet' };
