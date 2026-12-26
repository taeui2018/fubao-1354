import type {
  Act,
  ActionId,
  ChoiceId,
  ConditionTier,
  CoreStatKey,
  EndingId,
  ImprintId,
  RegularAct,
  StatDelta,
  StatKey,
  Stats,
} from '../types/game';

// ---------------------------------------------------------------------------
// 밸런스 상수
// ---------------------------------------------------------------------------

export const STAT_MIN = 0;
export const STAT_MAX = 100;

export const STAT_KEYS: readonly StatKey[] = ['health', 'bond', 'independence', 'condition'];
const CORE_STAT_KEYS: readonly CoreStatKey[] = ['health', 'bond', 'independence'];

export const INITIAL_STATS: Readonly<Stats> = {
  health: 40,
  bond: 20,
  independence: 10,
  condition: 70,
};

export const CONDITION_MULTIPLIER: Readonly<Record<ConditionTier, number>> = {
  best: 1.2,
  normal: 1.0,
  poor: 0.5,
};

const ACTION_BASE_DELTA: Readonly<Record<ActionId, Readonly<StatDelta>>> = {
  care: { health: 5, condition: 5 },
  bond: { bond: 5, condition: -5 },
  growth: { independence: 6, condition: -10 },
  rest: { health: 2, condition: 20 },
};

/** Act 3(홀로서기)에서 성장 액션에만 추가되는 애착 감소 */
const ACT3_GROWTH_BOND_PENALTY = -1;

/**
 * 턴별 기준 체중(kg), 인덱스 0이 1턴입니다.
 * 보도된 기록(100일 5.8kg, 첫돌 약 40kg)을 따르고 나머지는 그 사이를 잇는 추정치입니다.
 * 1턴 값 0.201은 초기 건강 40의 보정치(0.98)를 곱했을 때 화면에 197g으로 표시되도록 맞춘 값입니다.
 */
export const BASE_WEIGHT_BY_TURN: readonly number[] = [
  0.201, 2.5, 6, 12, 24, 40, // Act 1
  44, 48, 52, 56, 60, 64, // Act 2
  69, 72, 75, 78, 80.5, 83, // Act 3
  86, 88, 90, 92, 94, 96, // Act 4
  97.5, 98.5, 100, // Act 5 (검역)
];

// ---------------------------------------------------------------------------
// 스탯 계산
// ---------------------------------------------------------------------------

export function clampStat(value: number): number {
  return Math.min(STAT_MAX, Math.max(STAT_MIN, Math.round(value)));
}

export function getConditionTier(condition: number): ConditionTier {
  if (condition >= 70) return 'best';
  if (condition >= 30) return 'normal';
  return 'poor';
}

export function getConditionMultiplier(condition: number): number {
  return CONDITION_MULTIPLIER[getConditionTier(condition)];
}

/**
 * 액션을 실행했을 때의 증감(클램핑 전)을 구합니다.
 * 컨디션 배수는 핵심 스탯의 양수 증가에만 적용됩니다. 감소량과 컨디션 게이지 증감은 그대로입니다.
 */
export function getActionDelta(actionId: ActionId, act: RegularAct, condition: number): StatDelta {
  const delta: StatDelta = { ...ACTION_BASE_DELTA[actionId] };

  if (actionId === 'growth' && act === 3) {
    delta.bond = (delta.bond ?? 0) + ACT3_GROWTH_BOND_PENALTY;
  }

  const multiplier = getConditionMultiplier(condition);
  for (const key of CORE_STAT_KEYS) {
    const value = delta[key];
    if (value !== undefined && value > 0) {
      delta[key] = Math.round(value * multiplier);
    }
  }
  return delta;
}

export interface AppliedDelta {
  stats: Stats;
  /** 클램핑 후 실제로 변한 양. 변화가 없는 항목은 빠집니다. */
  applied: StatDelta;
}

export function applyDelta(stats: Readonly<Stats>, delta: Readonly<StatDelta>): AppliedDelta {
  const next: Stats = { ...stats };
  const applied: StatDelta = {};

  for (const key of STAT_KEYS) {
    next[key] = clampStat(stats[key] + (delta[key] ?? 0));
    const change = next[key] - stats[key];
    if (change !== 0) applied[key] = change;
  }
  return { stats: next, applied };
}

// ---------------------------------------------------------------------------
// 체중
// ---------------------------------------------------------------------------

export function getWeightKg(turn: number, health: number): number {
  const base = BASE_WEIGHT_BY_TURN[turn - 1];
  if (base === undefined) {
    throw new RangeError(`체중 기준이 없는 턴입니다: ${turn}`);
  }
  return base * (0.9 + health / 500);
}

/** 1kg 미만은 g, 그 이상은 소수 첫째 자리 kg으로 표시합니다. */
export function formatWeight(kg: number): string {
  return kg < 1 ? `${Math.round(kg * 1000)}g` : `${kg.toFixed(1)}kg`;
}

// ---------------------------------------------------------------------------
// 판정
// ---------------------------------------------------------------------------

/** 마일스톤 턴의 추억 각인을 판정합니다. 각인이 없는 턴(24턴 포함)은 null입니다. */
export function judgeImprint(
  turn: number,
  stats: Readonly<Stats>,
  choiceId: ChoiceId,
): ImprintId | null {
  switch (turn) {
    case 6:
      return stats.health >= 55 && choiceId === 'A' ? 'imp_diary' : 'imp_first_step';
    case 12:
      return stats.bond >= 50 && choiceId === 'A' ? 'imp_glasses' : 'imp_flower';
    case 18:
      return stats.bond >= stats.independence ? 'imp_hug' : 'imp_brave';
    default:
      return null;
  }
}

/** 최종 칭호를 우선순위 순으로 판정합니다. 조건의 순서가 곧 규칙이므로 바꾸면 안 됩니다. */
export function judgeEnding({ health, bond, independence }: Readonly<Stats>): EndingId {
  if (health >= 75 && bond >= 75 && independence >= 75) return 'title_perfect';
  if (bond >= 80 && bond > independence) return 'title_grandpa';
  if (independence >= 80 && independence >= bond) return 'title_brave';
  if (health >= 85) return 'title_healthy';
  if (bond >= 55 && independence >= 55) return 'title_gentle';
  return 'title_default';
}

export function isRegularAct(act: Act): act is RegularAct {
  return act !== 5;
}
