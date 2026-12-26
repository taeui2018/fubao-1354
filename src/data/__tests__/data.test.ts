import { describe, expect, it } from 'vitest';
import {
  advanceTurn,
  canAct,
  chooseOption,
  getOpeningPhase,
  LAST_TURN,
  performAction,
  startGame,
} from '../../engine/stateMachine';
import { INITIAL_STATS, judgeImprint } from '../../engine/calculator';
import type { ActionId, ChoiceId, GameState, ImprintId } from '../../types/game';
import { ACTION_ORDER, ACTIONS } from '../actions';
import { ENDING_ORDER, ENDINGS, IMPRINTS } from '../endings';
import { EVENTS, getEventForTurn } from '../events';

const IMPRINT_IDS = Object.keys(IMPRINTS) as ImprintId[];

describe('이벤트 데이터', () => {
  it('1~27턴이 빠짐없이 순서대로 있고, 종류가 엔진의 턴 구조와 일치한다', () => {
    const kindByPhase = { EVENT: 'normal', MILESTONE: 'milestone', EPILOGUE: 'epilogue' };
    expect(EVENTS.map((event) => event.turn)).toEqual(
      Array.from({ length: LAST_TURN }, (_, i) => i + 1),
    );
    for (const event of EVENTS) {
      const phase = getOpeningPhase(event.turn) as keyof typeof kindByPhase;
      expect(event.kind, `${event.turn}턴`).toBe(kindByPhase[phase]);
    }
  });

  it('모든 선택지는 A, B 순서이고 0이 아닌 정수 효과를 가진다', () => {
    for (const { turn, choices } of EVENTS) {
      expect(choices.map((choice) => choice.id)).toEqual(['A', 'B']);
      for (const { effects } of choices) {
        const values = Object.values(effects);
        expect(values.length, `${turn}턴`).toBeGreaterThan(0);
        expect(values.every((value) => Number.isInteger(value) && value !== 0)).toBe(true);
      }
    }
  });

  it('이미지 키가 겹치지 않는다', () => {
    const keys = [...EVENTS, ...Object.values(ENDINGS)].map((item) => item.imageKey);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('에필로그 3턴은 각인 6종의 대사를 모두 가진다', () => {
    for (const event of EVENTS) {
      const lines = Object.keys(event.imprintLines ?? {}).sort();
      expect(lines).toEqual(event.kind === 'epilogue' ? [...IMPRINT_IDS].sort() : []);
    }
  });

  it('각인 턴에서 어떤 스탯과 선택이든, 기대와 다른 각인을 얻으면 연결 문구와 판정 기준이 있다', () => {
    const missable = new Set<string>();
    for (const event of EVENTS) {
      for (const choice of event.choices) {
        const isImprintTurn = judgeImprint(event.turn, INITIAL_STATS, choice.id) !== null;
        expect(choice.imprint !== undefined, `${event.turn}턴 ${choice.id}`).toBe(isImprintTurn);
        for (const health of [54, 55]) {
          for (const bond of [49, 50]) {
            for (const independence of [48, 51]) {
              const stats = { health, bond, independence, condition: 70 };
              if (judgeImprint(event.turn, stats, choice.id) === (choice.imprint ?? null)) continue;
              missable.add(`${event.turn}${choice.id}`);
              expect(choice.imprintMissLine, `${event.turn}턴 ${choice.id}`).toBeTruthy();
              expect(event.imprintRule, `${event.turn}턴`).toBeTruthy();
            }
          }
        }
      }
    }
    expect([...missable].sort()).toEqual(['12A', '18A', '18B', '6A']);
  });

  it('D-day 표시가 출발일(2024년 4월 3일)까지 남은 날과 맞는다', () => {
    const departure = Date.UTC(2024, 3, 3);
    const epilogue = EVENTS.filter((event) => event.kind === 'epilogue');
    for (const { title, dateLabel } of epilogue) {
      const [year, month, day] = dateLabel.match(/\d+/g)!.map(Number) as [number, number, number];
      const daysLeft = (departure - Date.UTC(year, month - 1, day)) / 86_400_000;
      expect(title).toMatch(new RegExp(`^D-${daysLeft},`));
    }
    expect((departure - Date.UTC(2020, 6, 20)) / 86_400_000 + 1).toBe(1354);
  });

  it('범위를 벗어난 턴은 오류로 알린다', () => {
    expect(() => getEventForTurn(0)).toThrow(RangeError);
    expect(() => getEventForTurn(28)).toThrow(RangeError);
  });
});

describe('액션·각인·엔딩 데이터', () => {
  it('키와 id가 일치하고 순서 목록에 빠진 항목이 없다', () => {
    for (const table of [ACTIONS, IMPRINTS, ENDINGS]) {
      for (const [key, item] of Object.entries(table)) expect(item.id).toBe(key);
    }
    expect([...ACTION_ORDER].sort()).toEqual(Object.keys(ACTIONS).sort());
    expect([...ENDING_ORDER].sort()).toEqual(Object.keys(ENDINGS).sort());
  });

  it('액션 대사는 Act마다 하나 이상 있다', () => {
    for (const { speeches } of Object.values(ACTIONS)) {
      for (const lines of Object.values(speeches)) expect(lines.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// 실제 데이터로 끝까지 플레이했을 때의 밸런스
// ---------------------------------------------------------------------------

interface Policy {
  choose: (state: GameState) => ChoiceId;
  act: (state: GameState) => ActionId;
}

function play({ choose, act }: Policy): GameState {
  let state = startGame();
  while (state.phase !== 'ENDING') {
    state = chooseOption(state, getEventForTurn(state.turn), choose(state));
    while (canAct(state)) state = performAction(state, act(state));
    state = advanceTurn(state);
  }
  return state;
}

/** 시드가 같으면 항상 같은 순서를 내는 난수 (mulberry32) */
function createRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** 컨디션을 최상으로 유지하면서 목표치(75)에서 가장 먼 스탯을 올립니다. */
function carefulAction({ stats }: GameState): ActionId {
  if (stats.condition < 70) return 'rest';
  const gaps: [ActionId, number][] = [
    ['care', 75 - stats.health],
    ['bond', 75 - stats.bond],
    ['growth', 75 - stats.independence],
  ];
  return gaps.sort((a, b) => b[1] - a[1])[0]![0];
}

function sample(count: number, seed: number, act?: Policy['act']): GameState[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () =>
    play({
      choose: () => (random() < 0.5 ? 'A' : 'B'),
      act: act ?? (() => ACTION_ORDER[Math.floor(random() * ACTION_ORDER.length)]!),
    }),
  );
}

const countPerfect = (games: GameState[]) =>
  games.filter((game) => game.endingId === 'title_perfect').length;

describe('밸런스', () => {
  const RUNS = 2000;
  const randomGames = sample(RUNS, 1354);

  it('엔딩 6종과 각인 6종이 모두 실제로 나온다', () => {
    const endings = new Set(randomGames.map((game) => game.endingId));
    const imprints = new Set(randomGames.flatMap((game) => game.imprints));
    expect([...endings].sort()).toEqual([...ENDING_ORDER].sort());
    expect([...imprints].sort()).toEqual([...IMPRINT_IDS].sort());
  });

  it('완벽한 푸바오는 무작위로는 드물고, 신경 써서 키우면 대체로 도달한다', () => {
    expect(countPerfect(randomGames) / RUNS).toBeLessThan(0.1);
    expect(countPerfect(sample(300, 720, carefulAction)) / 300).toBeGreaterThan(0.7);
  });
});
