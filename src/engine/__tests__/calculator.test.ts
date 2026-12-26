import { describe, expect, it } from 'vitest';
import type { ActionId, EndingId, RegularAct, Stats } from '../../types/game';
import {
  applyDelta,
  BASE_WEIGHT_BY_TURN,
  clampStat,
  formatWeight,
  getActionDelta,
  getConditionMultiplier,
  getWeightKg,
  INITIAL_STATS,
  judgeEnding,
  judgeImprint,
} from '../calculator';

const stats = (overrides: Partial<Stats> = {}): Stats => ({ ...INITIAL_STATS, ...overrides });

describe('0/100 클램핑', () => {
  it.each([
    [-1, 0],
    [0, 0],
    [100, 100],
    [101, 100],
    [49.5, 50],
  ])('clampStat(%d) = %d', (input, expected) => {
    expect(clampStat(input)).toBe(expected);
  });

  it('상한을 넘으면 100에서 멈추고, 실제로 오른 양만 보고한다', () => {
    const result = applyDelta(stats({ health: 98 }), { health: 6 });
    expect(result.stats.health).toBe(100);
    expect(result.applied).toEqual({ health: 2 });
  });

  it('하한 아래로 내려가지 않고, 실제로 내린 양만 보고한다', () => {
    const result = applyDelta(stats({ condition: 4 }), { condition: -10 });
    expect(result.stats.condition).toBe(0);
    expect(result.applied).toEqual({ condition: -4 });
  });

  it('이미 한계값이면 변화량 항목 자체가 없다', () => {
    const result = applyDelta(stats({ health: 100, bond: 0 }), { health: 5, bond: -1 });
    expect(result.applied).toEqual({});
  });

  it('입력 스탯을 변경하지 않는다', () => {
    const before = Object.freeze(stats());
    applyDelta(before, { health: 5 });
    expect(before).toEqual(INITIAL_STATS);
  });
});

describe('컨디션 배수', () => {
  it.each([
    [100, 1.2],
    [70, 1.2],
    [69, 1.0],
    [30, 1.0],
    [29, 0.5],
    [0, 0.5],
  ])('컨디션 %d → 배수 %d', (condition, expected) => {
    expect(getConditionMultiplier(condition)).toBe(expected);
  });

  it.each<[ActionId, number, object]>([
    ['care', 70, { health: 6, condition: 5 }],
    ['care', 50, { health: 5, condition: 5 }],
    ['care', 10, { health: 3, condition: 5 }],
    ['bond', 70, { bond: 6, condition: -5 }],
    ['bond', 50, { bond: 5, condition: -5 }],
    ['bond', 10, { bond: 3, condition: -5 }],
    ['growth', 70, { independence: 7, condition: -10 }],
    ['growth', 50, { independence: 6, condition: -10 }],
    ['growth', 10, { independence: 3, condition: -10 }],
    ['rest', 70, { health: 2, condition: 20 }],
    ['rest', 50, { health: 2, condition: 20 }],
    ['rest', 10, { health: 1, condition: 20 }],
  ])('%s (컨디션 %d): 핵심 스탯 증가에만 적용된다', (actionId, condition, expected) => {
    expect(getActionDelta(actionId, 1, condition)).toEqual(expected);
  });
});

describe('Act 3 성장 패널티', () => {
  it.each<[number, number]>([
    [100, 7],
    [50, 6],
    [0, 3],
  ])('컨디션 %d에서도 애착 감소는 항상 -1이다', (condition, independence) => {
    expect(getActionDelta('growth', 3, condition)).toEqual({
      independence,
      bond: -1,
      condition: -10,
    });
  });

  it.each<RegularAct>([1, 2, 4])('Act %d의 성장에는 패널티가 없다', (act) => {
    expect(getActionDelta('growth', act, 50)).not.toHaveProperty('bond');
  });

  it('Act 3의 다른 액션에는 패널티가 없다', () => {
    expect(getActionDelta('care', 3, 50)).not.toHaveProperty('bond');
    expect(getActionDelta('rest', 3, 50)).not.toHaveProperty('bond');
    expect(getActionDelta('bond', 3, 50).bond).toBe(5);
  });

  it('반복 호출해도 패널티가 누적되지 않는다', () => {
    getActionDelta('growth', 3, 50);
    expect(getActionDelta('growth', 3, 50).bond).toBe(-1);
    expect(getActionDelta('growth', 1, 50)).not.toHaveProperty('bond');
  });
});

describe('체중', () => {
  it('27턴 모두 기준값이 있고 매 턴 증가한다', () => {
    expect(BASE_WEIGHT_BY_TURN).toHaveLength(27);
    for (let i = 1; i < BASE_WEIGHT_BY_TURN.length; i += 1) {
      expect(BASE_WEIGHT_BY_TURN[i]!).toBeGreaterThan(BASE_WEIGHT_BY_TURN[i - 1]!);
    }
  });

  it('게임 시작 시 197g으로 표시된다', () => {
    expect(formatWeight(getWeightKg(1, INITIAL_STATS.health))).toBe('197g');
  });

  it.each([
    [0.9994, '999g'],
    [0.75, '750g'],
    [1, '1.0kg'],
    [5.84, '5.8kg'],
  ])('%dkg은 %s로 표시된다', (kg, expected) => {
    expect(formatWeight(kg)).toBe(expected);
  });

  it('27턴, 건강 50이면 100.0kg이다', () => {
    expect(formatWeight(getWeightKg(27, 50))).toBe('100.0kg');
  });

  it('범위를 벗어난 턴은 오류로 알린다', () => {
    expect(() => getWeightKg(0, 50)).toThrow(RangeError);
    expect(() => getWeightKg(28, 50)).toThrow(RangeError);
  });
});

describe('추억 각인 판정', () => {
  it('6턴: 건강 55 이상 + A만 포육일기', () => {
    expect(judgeImprint(6, stats({ health: 55 }), 'A')).toBe('imp_diary');
    expect(judgeImprint(6, stats({ health: 54 }), 'A')).toBe('imp_first_step');
    expect(judgeImprint(6, stats({ health: 55 }), 'B')).toBe('imp_first_step');
  });

  it('12턴: 애착 50 이상 + A만 대나무 안경', () => {
    expect(judgeImprint(12, stats({ bond: 50 }), 'A')).toBe('imp_glasses');
    expect(judgeImprint(12, stats({ bond: 49 }), 'A')).toBe('imp_flower');
    expect(judgeImprint(12, stats({ bond: 50 }), 'B')).toBe('imp_flower');
  });

  it('18턴: 선택과 무관하게 애착과 자립심을 비교하며, 같으면 포옹', () => {
    expect(judgeImprint(18, stats({ bond: 50, independence: 50 }), 'A')).toBe('imp_hug');
    expect(judgeImprint(18, stats({ bond: 50, independence: 50 }), 'B')).toBe('imp_hug');
    expect(judgeImprint(18, stats({ bond: 49, independence: 50 }), 'A')).toBe('imp_brave');
  });

  it('24턴과 일반 턴에는 각인이 없다', () => {
    expect(judgeImprint(24, stats(), 'A')).toBeNull();
    expect(judgeImprint(5, stats(), 'A')).toBeNull();
  });
});

describe('엔딩 우선순위', () => {
  it.each<[string, number, number, number, EndingId]>([
    ['세 스탯 모두 75', 75, 75, 75, 'title_perfect'],
    ['완벽이 할부지보다 우선', 75, 100, 75, 'title_perfect'],
    ['건강 74면 완벽 실패, 할부지', 74, 80, 79, 'title_grandpa'],
    ['애착 = 자립심 = 80이면 독립 대장', 74, 80, 80, 'title_brave'],
    ['애착 74면 완벽 실패', 75, 74, 75, 'title_gentle'],
    ['자립심 74면 완벽 실패', 75, 75, 74, 'title_gentle'],
    ['애착 79면 할부지 실패', 74, 79, 10, 'title_default'],
    ['자립심 79면 독립 대장 실패', 74, 10, 79, 'title_default'],
    ['자립심 54면 다정한 판다 실패', 84, 55, 54, 'title_default'],
    ['할부지가 건강보다 우선', 100, 80, 10, 'title_grandpa'],
    ['독립 대장이 건강보다 우선', 100, 10, 80, 'title_brave'],
    ['건강 85', 85, 79, 74, 'title_healthy'],
    ['건강 84면 다정한 판다', 84, 55, 55, 'title_gentle'],
    ['애착 54면 기본 칭호', 84, 54, 55, 'title_default'],
    ['모두 0', 0, 0, 0, 'title_default'],
  ])('%s', (_label, health, bond, independence, expected) => {
    expect(judgeEnding(stats({ health, bond, independence }))).toBe(expected);
  });
});
