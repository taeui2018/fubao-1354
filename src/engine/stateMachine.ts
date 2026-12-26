import {
  SAVE_VERSION,
  type Act,
  type ActionId,
  type ChoiceId,
  type FeedbackSource,
  type GameEvent,
  type GamePhase,
  type GameState,
  type ImprintId,
  type StatDelta,
  type Stats,
} from '../types/game';
import {
  applyDelta,
  getActionDelta,
  INITIAL_STATS,
  isRegularAct,
  judgeEnding,
  judgeImprint,
  STAT_KEYS,
  STAT_MAX,
  STAT_MIN,
} from './calculator';

/*
 * 상태 전이 (모두 사용자 클릭으로만 발생)
 *
 *   TITLE ─startGame→ EVENT
 *   EVENT ─chooseOption→ ACTION ─performAction ×2→ (ap 0) ─advanceTurn→ 다음 턴
 *   MILESTONE / EPILOGUE ─chooseOption→ (선택 완료) ─advanceTurn→ 다음 턴
 *   27턴 EPILOGUE ─advanceTurn→ ENDING
 *
 * 현재 단계에서 허용되지 않는 입력은 받은 state를 그대로(같은 참조로) 돌려줍니다.
 * 따라서 선택과 턴 넘기기는 두 번 눌려도 한 번만 반영됩니다.
 * 단, performAction은 AP가 2일 때 연속 두 번이 모두 정상 입력입니다. 의도치 않은 더블 클릭은
 * 엔진이 구분할 수 없으므로 액션 버튼(UI)에서 걸러야 합니다.
 */

export const LAST_REGULAR_TURN = 24;
export const LAST_TURN = 27;
export const AP_PER_TURN = 2;
export const MILESTONE_TURNS: readonly number[] = [6, 12, 18, 24];

// ---------------------------------------------------------------------------
// 턴 정보
// ---------------------------------------------------------------------------

export function getAct(turn: number): Act {
  if (turn <= 6) return 1;
  if (turn <= 12) return 2;
  if (turn <= 18) return 3;
  if (turn <= LAST_REGULAR_TURN) return 4;
  return 5;
}

export function isMilestoneTurn(turn: number): boolean {
  return MILESTONE_TURNS.includes(turn);
}

/** 해당 턴이 시작될 때의 단계 */
export function getOpeningPhase(turn: number): GamePhase {
  if (turn > LAST_REGULAR_TURN) return 'EPILOGUE';
  return isMilestoneTurn(turn) ? 'MILESTONE' : 'EVENT';
}

// ---------------------------------------------------------------------------
// 입력 가능 여부 (버튼 활성화에도 그대로 사용)
// ---------------------------------------------------------------------------

export function canChoose(state: GameState): boolean {
  const isChoicePhase =
    state.phase === 'EVENT' || state.phase === 'MILESTONE' || state.phase === 'EPILOGUE';
  return isChoicePhase && state.choices[state.turn] === undefined;
}

export function canAct(state: GameState): boolean {
  return state.phase === 'ACTION' && state.ap > 0;
}

export function canAdvance(state: GameState): boolean {
  switch (state.phase) {
    case 'ACTION':
      return state.ap === 0;
    case 'MILESTONE':
    case 'EPILOGUE':
      return state.choices[state.turn] !== undefined;
    default:
      return false;
  }
}

// ---------------------------------------------------------------------------
// 전이 함수
// ---------------------------------------------------------------------------

export function createInitialState(): GameState {
  return {
    saveVersion: SAVE_VERSION,
    phase: 'TITLE',
    turn: 1,
    ap: 0,
    stats: { ...INITIAL_STATS },
    imprints: [],
    choices: {},
    feedback: null,
    endingId: null,
  };
}

/** 새 게임을 1턴부터 시작합니다. 이전 진행 상태는 남기지 않습니다. */
export function startGame(): GameState {
  return { ...createInitialState(), phase: getOpeningPhase(1) };
}

function withDelta(state: GameState, delta: StatDelta, source: FeedbackSource): GameState {
  const { stats, applied } = applyDelta(state.stats, delta);
  return {
    ...state,
    stats,
    feedback: {
      seq: (state.feedback?.seq ?? 0) + 1,
      turn: state.turn,
      source,
      applied,
    },
  };
}

/**
 * 일반·마일스톤·에필로그 이벤트의 선택지를 고릅니다.
 * 추억 각인은 선택지 효과를 반영하기 전, 즉 플레이어가 화면에서 보고 있던 스탯으로 판정합니다.
 */
export function chooseOption(state: GameState, event: GameEvent, choiceId: ChoiceId): GameState {
  if (!canChoose(state) || event.turn !== state.turn) return state;

  const choice = event.choices.find((candidate) => candidate.id === choiceId);
  if (!choice) return state;

  const next: GameState = {
    ...withDelta(state, choice.effects, { kind: 'event', choiceId }),
    choices: { ...state.choices, [state.turn]: choiceId },
  };

  if (state.phase === 'EVENT') {
    return { ...next, phase: 'ACTION', ap: AP_PER_TURN };
  }

  const imprint = state.phase === 'MILESTONE' ? judgeImprint(state.turn, state.stats, choiceId) : null;
  return imprint ? { ...next, imprints: [...state.imprints, imprint] } : next;
}

/** 행동력 1을 써서 코어 액션을 실행합니다. 컨디션 배수는 실행 직전 컨디션을 기준으로 합니다. */
export function performAction(state: GameState, actionId: ActionId): GameState {
  const act = getAct(state.turn);
  if (!canAct(state) || !isRegularAct(act)) return state;

  const delta = getActionDelta(actionId, act, state.stats.condition);
  return { ...withDelta(state, delta, { kind: 'action', actionId }), ap: state.ap - 1 };
}

/** 이번 턴을 마치고 다음 턴으로 넘어갑니다. 27턴이 끝나면 칭호를 판정하고 엔딩으로 갑니다. */
export function advanceTurn(state: GameState): GameState {
  if (!canAdvance(state)) return state;

  if (state.turn >= LAST_TURN) {
    return { ...state, phase: 'ENDING', endingId: judgeEnding(state.stats), feedback: null };
  }

  const turn = state.turn + 1;
  return { ...state, turn, phase: getOpeningPhase(turn), ap: 0, feedback: null };
}

// ---------------------------------------------------------------------------
// 세이브 검증
// ---------------------------------------------------------------------------

/** 각인을 얻는 턴과 그 턴에 얻을 수 있는 각인. 획득 순서와 같습니다. */
const IMPRINT_SLOTS: readonly { turn: number; ids: readonly ImprintId[] }[] = [
  { turn: 6, ids: ['imp_diary', 'imp_first_step'] },
  { turn: 12, ids: ['imp_glasses', 'imp_flower'] },
  { turn: 18, ids: ['imp_hug', 'imp_brave'] },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isIntegerBetween(value: unknown, min: number, max: number): value is number {
  return Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
}

function hasValidStats(stats: unknown): stats is Stats {
  return (
    isRecord(stats) && STAT_KEYS.every((key) => isIntegerBetween(stats[key], STAT_MIN, STAT_MAX))
  );
}

/** 단계·턴·행동력의 조합이 실제 게임에서 나올 수 있는지, 이번 턴의 선택을 마쳤는지와 함께 봅니다. */
function isPhaseConsistent(phase: unknown, turn: number, ap: number, hasChosen: boolean): boolean {
  switch (phase) {
    case 'TITLE':
      return turn === 1 && ap === 0 && !hasChosen;
    case 'EVENT':
      return getOpeningPhase(turn) === 'EVENT' && ap === 0 && !hasChosen;
    case 'ACTION':
      return getOpeningPhase(turn) === 'EVENT' && hasChosen;
    case 'ENDING':
      return turn === LAST_TURN && ap === 0 && hasChosen;
    default:
      return phase === getOpeningPhase(turn) && ap === 0;
  }
}

/**
 * 외부(저장소)에서 읽은 값이 그대로 이어서 플레이할 수 있는 상태인지 검사합니다.
 * 값의 형식뿐 아니라 서로의 관계까지 봅니다. 예를 들어 선택 기록만 앞서 있는 세이브는
 * 형식이 맞아도 버튼이 모두 막히므로 거부합니다. feedback은 저장 대상이 아니어서 null만 허용합니다.
 */
export function isValidSave(value: unknown): value is GameState {
  if (!isRecord(value) || value.saveVersion !== SAVE_VERSION) return false;

  const { phase, turn, ap, stats, imprints, choices, feedback, endingId } = value;
  if (!isIntegerBetween(turn, 1, LAST_TURN) || !isIntegerBetween(ap, 0, AP_PER_TURN)) return false;
  if (!hasValidStats(stats) || !isRecord(choices) || !Array.isArray(imprints)) return false;

  const hasChosen = choices[turn] !== undefined;
  const completedTurns = hasChosen ? turn : turn - 1;
  const chosenTurns = Object.keys(choices);
  const expectedImprints = IMPRINT_SLOTS.filter((slot) => slot.turn <= completedTurns);

  return (
    isPhaseConsistent(phase, turn, ap, hasChosen) &&
    chosenTurns.length === completedTurns &&
    chosenTurns.every((key, index) => key === String(index + 1)) &&
    Object.values(choices).every((choice) => choice === 'A' || choice === 'B') &&
    imprints.length === expectedImprints.length &&
    expectedImprints.every((slot, index) => slot.ids.includes(imprints[index])) &&
    endingId === (phase === 'ENDING' ? judgeEnding(stats) : null) &&
    feedback === null
  );
}
