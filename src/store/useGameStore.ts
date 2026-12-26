import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { ENDING_ORDER } from '../data/endings';
import { getEventForTurn } from '../data/events';
import {
  advanceTurn,
  chooseOption,
  createInitialState,
  isValidSave,
  performAction,
  startGame,
} from '../engine/stateMachine';
import {
  SAVE_VERSION,
  type ActionId,
  type ChoiceId,
  type EndingId,
  type GameState,
} from '../types/game';

export const SAVE_KEY = 'fubao-1354-save';

interface SaveData {
  game: GameState;
  /** 지금까지 본 엔딩. 새 게임을 시작해도 유지됩니다. */
  collectedEndings: EndingId[];
}

interface GameActions {
  startNewGame: () => void;
  choose: (choiceId: ChoiceId) => void;
  act: (actionId: ActionId) => void;
  nextTurn: () => void;
  returnToTitle: () => void;
}

export type GameStore = SaveData & GameActions;

function createInitialSave(): SaveData {
  return { game: createInitialState(), collectedEndings: [] };
}

/** 저장소에서 읽은 값을 검증합니다. 믿을 수 없는 부분은 초깃값으로 바꿉니다. */
function sanitizeSave(raw: unknown): SaveData {
  if (typeof raw !== 'object' || raw === null) return createInitialSave();

  const saved = raw as Partial<Record<keyof SaveData, unknown>>;
  const game = isValidSave(saved.game) ? saved.game : createInitialState();
  const endings: readonly unknown[] = Array.isArray(saved.collectedEndings)
    ? saved.collectedEndings
    : [];
  return {
    game,
    collectedEndings: collectEnding(
      ENDING_ORDER.filter((id) => endings.includes(id)),
      game.endingId,
    ),
  };
}

/** 버전이 정확히 일치하는 세이브만 읽습니다. 읽을 수 없거나 버전이 다르면 null입니다. */
function parseSave(text: string): StorageValue<SaveData> | null {
  try {
    const saved = JSON.parse(text);
    return saved?.version === SAVE_VERSION ? saved : null;
  } catch {
    return null;
  }
}

/**
 * 버전이 정확히 일치하는 세이브만 돌려주고, 나머지는 즉시 지웁니다.
 * 저장 공간이 부족하거나 저장소를 쓸 수 없는 환경에서도 오류 없이 게임은 계속됩니다.
 */
const saveStorage: PersistStorage<SaveData> = {
  getItem: (name) => {
    try {
      const text = localStorage.getItem(name);
      if (text === null) return null;
      const saved = parseSave(text);
      if (saved) return saved;
    } catch {
      // 저장소를 쓸 수 없는 환경입니다. 저장된 것이 없는 것과 같게 다룹니다.
    }
    saveStorage.removeItem(name);
    return null;
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, JSON.stringify(value));
    } catch (error) {
      console.warn('진행 상황을 저장하지 못했습니다.', error);
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      // 저장소를 쓸 수 없으면 지울 것도 없습니다.
    }
  },
};

function collectEnding(collected: EndingId[], endingId: EndingId | null): EndingId[] {
  return endingId && !collected.includes(endingId) ? [...collected, endingId] : collected;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      ...createInitialSave(),

      startNewGame: () => set({ game: startGame() }),

      choose: (choiceId) =>
        set(({ game }) => ({ game: chooseOption(game, getEventForTurn(game.turn), choiceId) })),

      act: (actionId) => set(({ game }) => ({ game: performAction(game, actionId) })),

      nextTurn: () =>
        set(({ game, collectedEndings }) => {
          const next = advanceTurn(game);
          return {
            game: next,
            collectedEndings: collectEnding(collectedEndings, next.endingId),
          };
        }),

      returnToTitle: () => set({ game: createInitialState() }),
    }),
    {
      name: SAVE_KEY,
      version: SAVE_VERSION,
      storage: saveStorage,
      // 직전 결과(feedback)는 저장하지 않습니다. 새로고침할 때 플로팅 텍스트가 다시 뜨지 않게 합니다.
      partialize: ({ game, collectedEndings }): SaveData => ({
        game: { ...game, feedback: null },
        collectedEndings,
      }),
      merge: (persisted, current) => ({ ...current, ...sanitizeSave(persisted) }),
    },
  ),
);

/**
 * 다른 탭이 저장한 내용을 이 탭에 반영합니다.
 * 버전이 다른 세이브는 건드리지 않습니다. 여기서 다시 읽으면 불일치로 지워져서,
 * 업데이트 전에 열어 둔 탭이 새 버전 탭의 진행을 계속 없애게 됩니다.
 */
export function syncFromOtherTab(key: string | null, newValue: string | null): void {
  if (key === SAVE_KEY && newValue !== null && parseSave(newValue)) {
    void useGameStore.persist.rehydrate();
  }
}
