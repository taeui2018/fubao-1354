import { describe, expect, it } from 'vitest';
import {
  SAVE_VERSION,
  type ChoiceId,
  type EventKind,
  type GameEvent,
  type GameState,
  type StatDelta,
} from '../../types/game';
import { INITIAL_STATS } from '../calculator';
import {
  advanceTurn,
  canAct,
  canAdvance,
  canChoose,
  chooseOption,
  createInitialState,
  getAct,
  getOpeningPhase,
  isValidSave,
  LAST_TURN,
  performAction,
  startGame,
} from '../stateMachine';

function makeEvent(turn: number, effects: StatDelta = {}): GameEvent {
  const kindByPhase: Record<string, EventKind> = {
    EVENT: 'normal',
    MILESTONE: 'milestone',
    EPILOGUE: 'epilogue',
  };
  return {
    turn,
    kind: kindByPhase[getOpeningPhase(turn)]!,
    title: `테스트 ${turn}턴`,
    dateLabel: '',
    description: '',
    imageKey: 'test',
    expression: 'calm',
    choices: [
      { id: 'A', label: 'A', effects, reaction: '' },
      { id: 'B', label: 'B', effects, reaction: '' },
    ],
  };
}

function stateAt(turn: number, overrides: Partial<GameState> = {}): GameState {
  return { ...startGame(), turn, phase: getOpeningPhase(turn), ...overrides };
}

function choose(state: GameState, choiceId: ChoiceId = 'A', effects: StatDelta = {}): GameState {
  return chooseOption(state, makeEvent(state.turn, effects), choiceId);
}

/** 한 턴을 끝까지 진행하고 다음 턴으로 넘깁니다. */
function playTurn(state: GameState): GameState {
  let next = choose(state);
  while (canAct(next)) next = performAction(next, 'rest');
  return advanceTurn(next);
}

describe('턴 구조', () => {
  it('Act 경계가 6/12/18/24턴에서 나뉜다', () => {
    expect([1, 6, 7, 12, 13, 18, 19, 24, 25, 27].map(getAct)).toEqual([
      1, 1, 2, 2, 3, 3, 4, 4, 5, 5,
    ]);
  });

  it('일반 20턴, 마일스톤 4턴, 에필로그 3턴이다', () => {
    const phases = Array.from({ length: LAST_TURN }, (_, i) => getOpeningPhase(i + 1));
    expect(phases.filter((p) => p === 'EVENT')).toHaveLength(20);
    expect(phases.filter((p) => p === 'MILESTONE')).toHaveLength(4);
    expect(phases.filter((p) => p === 'EPILOGUE')).toHaveLength(3);
  });
});

describe('일반 턴', () => {
  it('TITLE → EVENT → ACTION(2 AP) → 다음 턴 EVENT', () => {
    expect(createInitialState().phase).toBe('TITLE');

    let state = startGame();
    expect(state).toMatchObject({ phase: 'EVENT', turn: 1, ap: 0 });

    state = choose(state);
    expect(state).toMatchObject({ phase: 'ACTION', turn: 1, ap: 2 });

    state = performAction(state, 'care');
    expect(state).toMatchObject({ phase: 'ACTION', ap: 1 });
    expect(canAdvance(state)).toBe(false);

    state = performAction(state, 'care');
    expect(state).toMatchObject({ phase: 'ACTION', turn: 1, ap: 0 });
    expect(canAdvance(state)).toBe(true);

    expect(advanceTurn(state)).toMatchObject({ phase: 'EVENT', turn: 2 });
  });

  it('이벤트 효과에는 컨디션 배수가 붙지 않는다', () => {
    const state = choose(startGame(), 'A', { health: 5 });
    expect(state.stats.health).toBe(45);
  });

  it('두 번째 액션은 첫 액션 이후의 컨디션으로 배수를 계산한다', () => {
    let state = choose(startGame());
    state = performAction(state, 'bond'); // 컨디션 70 → +6
    expect(state.stats).toMatchObject({ bond: 26, condition: 65 });
    state = performAction(state, 'bond'); // 컨디션 65 → +5
    expect(state.stats).toMatchObject({ bond: 31, condition: 60 });
  });

  it('같은 액션을 반복해도 피드백 seq는 매번 달라진다', () => {
    const first = performAction(choose(startGame()), 'care');
    const second = performAction(first, 'care');
    expect(second.feedback!.seq).toBe(first.feedback!.seq + 1);
  });
});

describe('Act 3 성장 패널티 전이', () => {
  const growthAt = (turn: number, bond: number) => {
    const base = stateAt(turn);
    return performAction(choose({ ...base, stats: { ...base.stats, bond } }), 'growth');
  };

  it('12→13턴 사이에서 켜지고 18→19턴 사이에서 꺼진다', () => {
    expect(growthAt(11, 50).stats.bond).toBe(50);
    expect(growthAt(13, 50).stats.bond).toBe(49);
    expect(growthAt(17, 50).stats.bond).toBe(49);
    expect(growthAt(19, 50).stats.bond).toBe(50);
  });

  it('애착이 0이면 음수가 되지 않고 피드백에도 표시되지 않는다', () => {
    const state = growthAt(13, 0);
    expect(state.stats.bond).toBe(0);
    expect(state.feedback!.applied).not.toHaveProperty('bond');
  });
});

describe('마일스톤 전이', () => {
  it.each([6, 12, 18, 24])('%d턴은 일반 액션 없이 진행된다', (turn) => {
    const arrived = playTurn(stateAt(turn - 1));
    expect(arrived).toMatchObject({ phase: 'MILESTONE', turn, ap: 0 });
    expect(performAction(arrived, 'care')).toBe(arrived);
    expect(advanceTurn(arrived)).toBe(arrived);

    const chosen = choose(arrived);
    expect(chosen).toMatchObject({ phase: 'MILESTONE', turn, ap: 0 });
    expect(performAction(chosen, 'care')).toBe(chosen);
    expect(advanceTurn(chosen).turn).toBe(turn + 1);
  });

  it('각인은 선택 효과를 반영하기 전 스탯으로 판정한다', () => {
    const base = stateAt(6);
    const state = choose({ ...base, stats: { ...base.stats, health: 54 } }, 'A', { health: 10 });
    expect(state.stats.health).toBe(64);
    expect(state.imprints).toEqual(['imp_first_step']);
  });

  it('24턴에는 각인 없이 25턴 에필로그로 넘어간다', () => {
    const chosen = choose(stateAt(24));
    expect(chosen.imprints).toEqual([]);
    expect(advanceTurn(chosen)).toMatchObject({ phase: 'EPILOGUE', turn: 25 });
  });
});

describe('에필로그와 엔딩 전이', () => {
  it('25 → 26 → 27 → ENDING, 액션은 할 수 없다', () => {
    let state = stateAt(25);
    for (const turn of [25, 26, 27]) {
      expect(state).toMatchObject({ phase: 'EPILOGUE', turn, endingId: null });
      expect(performAction(state, 'care')).toBe(state);
      state = advanceTurn(choose(state));
    }
    expect(state).toMatchObject({ phase: 'ENDING', turn: 27 });
    expect(state.endingId).not.toBeNull();
  });

  it('27턴 선택의 효과까지 반영해 칭호를 판정한다', () => {
    const base = stateAt(27);
    const stats = { ...base.stats, health: 75, bond: 74, independence: 75 };
    const state = advanceTurn(choose({ ...base, stats }, 'A', { bond: 1 }));
    expect(state.endingId).toBe('title_perfect');
  });

  it('ENDING에서는 어떤 입력도 상태를 바꾸지 않는다', () => {
    const ended = advanceTurn(choose(stateAt(27)));
    expect(advanceTurn(ended)).toBe(ended);
    expect(choose(ended)).toBe(ended);
    expect(performAction(ended, 'rest')).toBe(ended);
  });
});

describe('잘못된 입력 방어', () => {
  it('이벤트를 고르기 전에는 액션과 턴 넘기기가 막힌다', () => {
    const state = startGame();
    expect(performAction(state, 'care')).toBe(state);
    expect(advanceTurn(state)).toBe(state);
  });

  it('AP를 다 쓰면 추가 액션이 막힌다', () => {
    let state = choose(startGame());
    state = performAction(performAction(state, 'care'), 'care');
    expect(performAction(state, 'care')).toBe(state);
  });

  it('마일스톤을 두 번 눌러도 각인과 효과는 한 번만 반영된다', () => {
    const once = choose(stateAt(6), 'A', { health: 5 });
    expect(canChoose(once)).toBe(false);
    expect(choose(once, 'B', { health: 5 })).toBe(once);
    expect(once.imprints).toHaveLength(1);
  });

  it('다른 턴의 이벤트는 무시한다', () => {
    const state = startGame();
    expect(chooseOption(state, makeEvent(2), 'A')).toBe(state);
  });
});

describe('전체 플레이', () => {
  it('1턴부터 27턴까지 완주하면 각인 3개와 칭호를 얻고 27번의 선택이 기록된다', () => {
    let state = startGame();
    const visited: number[] = [];
    while (state.phase !== 'ENDING' && visited.length < 100) {
      visited.push(state.turn);
      state = playTurn(state);
    }
    expect(visited).toEqual(Array.from({ length: 27 }, (_, i) => i + 1));
    expect(state.imprints).toHaveLength(3);
    expect(Object.keys(state.choices)).toHaveLength(27);
    expect(state.endingId).not.toBeNull();
  });

  it('모든 단계의 상태가 JSON을 거쳐도 그대로이고 유효한 세이브로 인정된다', () => {
    const check = (state: GameState) => {
      const restored: unknown = JSON.parse(JSON.stringify({ ...state, feedback: null }));
      expect(restored).toEqual({ ...state, feedback: null });
      expect(isValidSave(restored), `${state.turn}턴 ${state.phase}`).toBe(true);
    };
    check(createInitialState());
    let state = startGame();
    while (state.phase !== 'ENDING') {
      check(state);
      state = choose(state, 'B');
      check(state);
      while (canAct(state)) {
        state = performAction(state, 'rest');
        check(state);
      }
      state = advanceTurn(state);
    }
    check(state);
  });
});

describe('선택 기록과 피드백', () => {
  const distinctEvent = (turn: number): GameEvent => {
    const base = makeEvent(turn);
    const [a, b] = base.choices;
    return { ...base, choices: [{ ...a, effects: { bond: 1 } }, { ...b, effects: { health: 2 } }] };
  };

  it('B를 고르면 B의 효과와 기록, 피드백이 남는다', () => {
    const state = chooseOption(startGame(), distinctEvent(1), 'B');
    expect(state.stats).toEqual({ ...INITIAL_STATS, health: 42 });
    expect(state.choices).toEqual({ 1: 'B' });
    expect(state.feedback).toEqual({
      seq: 1,
      turn: 1,
      source: { kind: 'event', choiceId: 'B' },
      applied: { health: 2 },
    });
  });

  it('액션 피드백에 실행한 액션과 실제 변화량이 담긴다', () => {
    const state = performAction(choose(startGame()), 'bond');
    expect(state.feedback).toEqual({
      seq: 2,
      turn: 1,
      source: { kind: 'action', actionId: 'bond' },
      applied: { bond: 6, condition: -5 },
    });
  });

  it('다음 턴과 엔딩으로 넘어가면 이전 피드백이 지워진다', () => {
    expect(playTurn(startGame()).feedback).toBeNull();
    expect(playTurn(stateAt(27)).feedback).toBeNull();
  });

  it('6턴에 건강이 충분해도 B를 고르면 첫걸음 각인을 얻는다', () => {
    const base = stateAt(6);
    const healthy = { ...base, stats: { ...base.stats, health: 90 } };
    expect(choose(healthy, 'A').imprints).toEqual(['imp_diary']);
    expect(choose(healthy, 'B').imprints).toEqual(['imp_first_step']);
  });

  it('스탯이 다르면 엔딩도 달라진다', () => {
    const base = stateAt(27);
    const endWith = (stats: Partial<GameState['stats']>) =>
      advanceTurn(choose({ ...base, stats: { ...base.stats, ...stats } })).endingId;
    expect(endWith({ bond: 90 })).toBe('title_grandpa');
    expect(endWith({ independence: 90 })).toBe('title_brave');
  });
});

describe('순수성', () => {
  function deepFreeze<T>(value: T): T {
    if (typeof value === 'object' && value !== null) {
      Object.values(value).forEach(deepFreeze);
      Object.freeze(value);
    }
    return value;
  }

  it('얼린 상태로 완주해도 입력을 변경하지 않는다', () => {
    let state = deepFreeze(startGame());
    while (state.phase !== 'ENDING') {
      state = deepFreeze(choose(state, 'A', { health: 1 }));
      while (canAct(state)) state = deepFreeze(performAction(state, 'growth'));
      state = deepFreeze(advanceTurn(state));
    }
    expect(state.imprints).toHaveLength(3);
  });

  it('초기 상태는 상수와 참조를 공유하지 않고 현재 세이브 버전을 가진다', () => {
    const first = createInitialState();
    expect(first.saveVersion).toBe(SAVE_VERSION);
    expect(first.stats).not.toBe(INITIAL_STATS);
    expect(first.imprints).not.toBe(createInitialState().imprints);
  });

  it('TITLE에서는 선택할 수 없다', () => {
    const title = createInitialState();
    expect(choose(title)).toBe(title);
  });
});
