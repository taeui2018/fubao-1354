/** 세이브 구조가 바뀌면 이 값을 올립니다. 버전이 다른 세이브는 초기화됩니다. */
export const SAVE_VERSION = 1 as const;

// ---------------------------------------------------------------------------
// 진행 단계
// ---------------------------------------------------------------------------

export type GamePhase = 'TITLE' | 'EVENT' | 'ACTION' | 'MILESTONE' | 'EPILOGUE' | 'ENDING';

/** Act 5는 검역 에필로그(25~27턴)입니다. */
export type Act = 1 | 2 | 3 | 4 | 5;

/** 코어 액션을 쓸 수 있는 정규 육성 Act */
export type RegularAct = Exclude<Act, 5>;

// ---------------------------------------------------------------------------
// 스탯
// ---------------------------------------------------------------------------

/** 핵심 스탯. 컨디션 배수의 적용 대상입니다. */
export type CoreStatKey = 'health' | 'bond' | 'independence';

/** 핵심 스탯 + 컨디션 게이지 */
export type StatKey = CoreStatKey | 'condition';

/** 모든 값은 0~100 정수입니다. */
export type Stats = Record<StatKey, number>;

export type StatDelta = Partial<Record<StatKey, number>>;

export type ConditionTier = 'best' | 'normal' | 'poor';

// ---------------------------------------------------------------------------
// 액션
// ---------------------------------------------------------------------------

export type ActionId = 'care' | 'bond' | 'growth' | 'rest';

/** 액션의 표시용 정보. 수치는 엔진(calculator.ts)이 단독으로 관리합니다. */
export interface ActionDef {
  id: ActionId;
  icon: string;
  labels: Record<RegularAct, string>;
  /** 액션 직후 푸바오 말풍선에 표시할 대사 */
  speeches: Record<RegularAct, readonly string[]>;
}

// ---------------------------------------------------------------------------
// 추억 각인 / 엔딩
// ---------------------------------------------------------------------------

export type ImprintId =
  | 'imp_diary'
  | 'imp_first_step'
  | 'imp_glasses'
  | 'imp_flower'
  | 'imp_hug'
  | 'imp_brave';

export interface ImprintDef {
  id: ImprintId;
  name: string;
  icon: string;
  description: string;
  /** D-1 이동 케이지에 함께 넣어 주는 선물 연출 문구 */
  giftLine: string;
}

export type EndingId =
  | 'title_perfect'
  | 'title_grandpa'
  | 'title_brave'
  | 'title_healthy'
  | 'title_gentle'
  | 'title_default';

export interface EndingDef {
  id: EndingId;
  /** 아직 만나지 못한 칭호에 표시하는 힌트 */
  hint: string;
  title: string;
  icon: string;
  imageKey: string;
  expression: Expression;
  letter: string;
}

// ---------------------------------------------------------------------------
// 이벤트
// ---------------------------------------------------------------------------

export type ChoiceId = 'A' | 'B';

export type EventKind = 'normal' | 'milestone' | 'epilogue';

export type Expression = 'happy' | 'calm' | 'sleepy' | 'curious' | 'playful' | 'sad' | 'brave';

export interface EventChoice<Id extends ChoiceId = ChoiceId> {
  id: Id;
  label: string;
  /** 선택 결과로 즉시 반영되는 증감. 컨디션 배수는 적용되지 않습니다. */
  effects: StatDelta;
  /** 선택 직후 표시되는 반응 문구 */
  reaction: string;
  /** 이 선택지를 고르면 얻을 것처럼 보이는 각인. 실제 판정은 스탯을 함께 봅니다. (6·12·18턴) */
  imprint?: ImprintId;
  /** 기대한 각인과 다른 각인을 얻었을 때 그 사이를 잇는 문구 */
  imprintMissLine?: string;
}

export interface GameEvent {
  turn: number;
  kind: EventKind;
  title: string;
  dateLabel: string;
  description: string;
  imageKey: string;
  expression: Expression;
  choices: readonly [EventChoice<'A'>, EventChoice<'B'>];
  /** 기대와 다른 각인을 얻었을 때 알려 주는 판정 기준 */
  imprintRule?: string;
  /** 보유한 각인에 따라 추가로 표시되는 대사 (에필로그 분기용) */
  imprintLines?: Partial<Record<ImprintId, string>>;
}

// ---------------------------------------------------------------------------
// 게임 상태
// ---------------------------------------------------------------------------

export type FeedbackSource =
  | { kind: 'action'; actionId: ActionId }
  | { kind: 'event'; choiceId: ChoiceId };

/** 플로팅 텍스트와 말풍선이 읽는 "직전 결과" */
export interface Feedback {
  /** 매번 1씩 증가. 같은 액션을 연달아 해도 UI가 애니메이션을 다시 재생하는 key가 됩니다. */
  seq: number;
  turn: number;
  source: FeedbackSource;
  /** 클램핑까지 끝난 실제 변화량. 변화가 0인 항목은 없습니다. */
  applied: StatDelta;
}

export interface GameState {
  saveVersion: typeof SAVE_VERSION;
  phase: GamePhase;
  /** 1~27 */
  turn: number;
  /** 이번 턴에 남은 행동력. ACTION 단계에서만 0보다 클 수 있습니다. */
  ap: number;
  stats: Stats;
  /** 최대 3개, 획득 순 */
  imprints: ImprintId[];
  /** 턴별로 고른 선택지. 포토북 기록이자 "이 턴의 선택을 마쳤는가"의 기준입니다. */
  choices: Partial<Record<number, ChoiceId>>;
  /** 이번 턴의 직전 결과. 다음 턴으로 넘어가면 비워집니다. */
  feedback: Feedback | null;
  endingId: EndingId | null;
}
