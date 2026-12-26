import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInitialState, startGame } from '../../engine/stateMachine';
import { SAVE_VERSION } from '../../types/game';

const SAVE_KEY = 'fubao-1354-save';

function createMemoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

/** 페이지를 새로 연 것처럼 스토어 모듈을 다시 불러옵니다. */
async function openPage() {
  vi.resetModules();
  return (await import('../useGameStore')).useGameStore;
}

const writeSave = (value: unknown) => localStorage.setItem(SAVE_KEY, JSON.stringify(value));
const readSave = () => JSON.parse(localStorage.getItem(SAVE_KEY)!);

type Store = Awaited<ReturnType<typeof openPage>>;

function playToEnding(store: Store) {
  const { startNewGame, choose, act, nextTurn } = store.getState();
  startNewGame();
  for (let turn = 1; turn <= 27; turn += 1) {
    choose('A');
    act('rest');
    act('rest');
    nextTurn();
  }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', createMemoryStorage());
});

describe('저장과 복원', () => {
  it('저장된 데이터가 없으면 타이틀에서 시작한다', async () => {
    const store = await openPage();
    expect(store.getState().game).toEqual(createInitialState());
  });

  it('진행 중에 새로고침해도 같은 상태로 이어진다', async () => {
    const before = await openPage();
    before.getState().startNewGame();
    before.getState().choose('A');
    before.getState().act('care');

    const after = await openPage();
    expect(before.getState().game.feedback).not.toBeNull();
    expect(after.getState().game).toEqual({ ...before.getState().game, feedback: null });
    expect(after.getState().game).toMatchObject({ phase: 'ACTION', turn: 1, ap: 1 });
  });

  it('27턴을 완주하면 엔딩이 기록되고, 새 게임과 새로고침 후에도 남는다', async () => {
    const store = await openPage();
    playToEnding(store);
    const { game } = store.getState();
    expect(game.phase).toBe('ENDING');

    store.getState().startNewGame();
    const reopened = await openPage();
    expect(reopened.getState().game).toEqual(startGame());
    expect(reopened.getState().collectedEndings).toEqual([game.endingId]);
  });

  it('엔딩 화면에서 새로고침하면 엔딩과 칭호 기록이 그대로다', async () => {
    const store = await openPage();
    playToEnding(store);
    const reopened = await openPage();
    expect(reopened.getState().game).toEqual(store.getState().game);
    expect(reopened.getState().collectedEndings).toEqual([store.getState().game.endingId]);
  });

  it('같은 엔딩을 다시 봐도 중복 기록하지 않는다', async () => {
    const store = await openPage();
    playToEnding(store);
    playToEnding(store);
    expect(store.getState().collectedEndings).toHaveLength(1);
  });
});

describe('세이브 버전 가드', () => {
  it.each([0, 2, 99, '1', null, undefined])('버전 %s 세이브는 즉시 지우고 초기화한다', async (version) => {
    writeSave({ version, state: { game: startGame(), collectedEndings: ['title_perfect'] } });
    const store = await openPage();
    expect(store.getState().game).toEqual(createInitialState());
    expect(store.getState().collectedEndings).toEqual([]);
    expect(localStorage.getItem(SAVE_KEY)).toBeNull();
  });

  it.each<[string, unknown]>([
    ['game 없음', {}],
    ['game이 null', { game: null }],
    ['내부 saveVersion 불일치', { game: { ...startGame(), saveVersion: 2 } }],
    ['범위를 벗어난 턴', { game: { ...startGame(), turn: 28 } }],
    ['턴과 맞지 않는 단계', { game: { ...startGame(), phase: 'EPILOGUE' } }],
    ['스탯 누락', { game: { ...startGame(), stats: { health: 40 } } }],
    ['스탯이 문자열', { game: { ...startGame(), stats: { ...startGame().stats, bond: '20' } } }],
    ['알 수 없는 각인', { game: { ...startGame(), imprints: ['imp_unknown'] } }],
    ['선택 기록만 있고 단계는 그대로', { game: { ...startGame(), choices: { 1: 'A' } } }],
    ['미래 턴의 선택 기록', { game: { ...startGame(), choices: { 2: 'B' } } }],
    ['선택 없이 액션 단계', { game: { ...startGame(), phase: 'ACTION', ap: 2 } }],
    ['진행 중인데 칭호가 있음', { game: { ...startGame(), endingId: 'title_perfect' } }],
    ['망가진 피드백', { game: { ...startGame(), feedback: {} } }],
    ['너무 이른 각인', { game: { ...startGame(), imprints: ['imp_diary'] } }],
    ['칭호 없는 엔딩', { game: { ...startGame(), turn: 27, phase: 'ENDING' } }],
  ])('버전은 같지만 내용이 손상된 세이브(%s)도 초기화한다', async (_label, state) => {
    writeSave({ version: SAVE_VERSION, state });
    const store = await openPage();
    expect(store.getState().game).toEqual(createInitialState());
    store.getState().startNewGame();
    expect(store.getState().game.phase).toBe('EVENT');
  });

  it('스탯과 맞지 않는 칭호로 바꾼 엔딩 세이브는 인정하지 않는다', async () => {
    const store = await openPage();
    playToEnding(store);
    const saved = readSave();
    const forged = saved.state.game.endingId === 'title_perfect' ? 'title_brave' : 'title_perfect';
    saved.state.game.endingId = forged;
    saved.state.collectedEndings = [];
    writeSave(saved);
    const reopened = await openPage();
    expect(reopened.getState().game).toEqual(createInitialState());
    expect(reopened.getState().collectedEndings).toEqual([]);
  });

  it('JSON이 깨진 세이브로도 시작할 수 있다', async () => {
    localStorage.setItem(SAVE_KEY, '{broken');
    const store = await openPage();
    expect(store.getState().game).toEqual(createInitialState());
    store.getState().startNewGame();
    expect(readSave().state.game.phase).toBe('EVENT');
  });

  it('알 수 없는 엔딩 기록만 걸러 내고 나머지는 유지한다', async () => {
    writeSave({
      version: SAVE_VERSION,
      state: { game: startGame(), collectedEndings: ['title_brave', 'title_unknown', 3] },
    });
    const store = await openPage();
    expect(store.getState().collectedEndings).toEqual(['title_brave']);
    expect(store.getState().game).toEqual(startGame());
  });
});

describe('저장소를 쓸 수 없는 환경', () => {
  const fail = () => {
    throw new Error('QuotaExceededError');
  };

  it.each<[string, unknown]>([
    ['쓰기만 실패', { getItem: () => null, setItem: fail, removeItem: () => undefined }],
    ['모든 접근이 실패', { getItem: fail, setItem: fail, removeItem: fail }],
    ['저장소가 없음', undefined],
  ])('%s해도 오류 없이 엔딩까지 플레이할 수 있다', async (_label, storage) => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.stubGlobal('localStorage', storage);
    const store = await openPage();
    playToEnding(store);
    expect(store.getState().game.phase).toBe('ENDING');
  });
});

describe('다른 탭과의 동기화', () => {
  async function openTab() {
    vi.resetModules();
    return import('../useGameStore');
  }

  it('같은 버전의 저장은 이어받는다', async () => {
    const mine = await openTab();
    const other = await openTab();
    other.useGameStore.getState().startNewGame();
    other.useGameStore.getState().choose('A');

    mine.syncFromOtherTab(SAVE_KEY, localStorage.getItem(SAVE_KEY));
    expect(mine.useGameStore.getState().game).toMatchObject({ phase: 'ACTION', ap: 2 });
  });

  it('버전이 다른 저장은 지우거나 덮어쓰지 않는다', async () => {
    const mine = await openTab();
    mine.useGameStore.getState().startNewGame();
    const before = mine.useGameStore.getState().game;
    const newer = JSON.stringify({ version: SAVE_VERSION + 1, state: {} });
    localStorage.setItem(SAVE_KEY, newer);

    mine.syncFromOtherTab(SAVE_KEY, newer);
    expect(localStorage.getItem(SAVE_KEY)).toBe(newer);
    expect(mine.useGameStore.getState().game).toBe(before);
  });

  it('다른 키의 변경, 삭제, 깨진 값은 무시한다', async () => {
    const mine = await openTab();
    mine.useGameStore.getState().startNewGame();
    const before = mine.useGameStore.getState().game;
    for (const [key, value] of [['other', '{}'], [SAVE_KEY, null], [SAVE_KEY, '{'], [null, null]] as const) {
      mine.syncFromOtherTab(key, value);
    }
    expect(mine.useGameStore.getState().game).toBe(before);
  });
});
