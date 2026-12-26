import { ACTIONS } from '../data/actions';
import { getConditionTier, isRegularAct } from '../engine/calculator';
import { getAct } from '../engine/stateMachine';
import type { ActionId, Expression, GameEvent, GameState } from '../types/game';
import { IllustrationView } from './IllustrationView';
import { deltaEntries, formatSigned, STAT_LABEL } from './labels';

interface StageCanvasProps {
  game: GameState;
  event: GameEvent;
}

const ACTION_EXPRESSION: Readonly<Record<ActionId, Expression>> = {
  care: 'happy',
  bond: 'playful',
  growth: 'brave',
  rest: 'sleepy',
};

/** 직전 행동에 맞는 푸바오의 한마디. 이번 턴에 아직 아무 일도 없었다면 null입니다. */
function getSpeech({ feedback, turn, choices }: GameState, event: GameEvent): string | null {
  const act = getAct(turn);
  if (feedback?.source.kind === 'action' && isRegularAct(act)) {
    const lines = ACTIONS[feedback.source.actionId].speeches[act];
    // seq는 턴마다 처음부터 세므로 턴을 더해야 같은 행동으로 시작해도 대사가 번갈아 나옵니다.
    return lines[(turn + feedback.seq) % lines.length] ?? null;
  }
  const choiceId = choices[turn];
  return event.choices.find((choice) => choice.id === choiceId)?.reaction ?? null;
}

function getExpression({ feedback, stats, turn }: GameState, event: GameEvent): Expression {
  // 갓 태어난 1턴에는 아직 눈을 뜨지 못합니다.
  if (turn === 1 || feedback?.source.kind !== 'action') return event.expression;
  return getConditionTier(stats.condition) === 'poor'
    ? 'sleepy'
    : ACTION_EXPRESSION[feedback.source.actionId];
}

export function StageCanvas({ game, event }: StageCanvasProps) {
  const { feedback } = game;
  const speech = getSpeech(game, event);
  const changes = feedback ? deltaEntries(feedback.applied) : [];

  return (
    <section
      aria-label="푸바오"
      className="relative min-h-0 rounded-xl bg-white p-2 shadow-[0_2px_14px_rgb(80_65_30/0.14)] wide:p-3"
    >
      <IllustrationView
        imageKey={event.imageKey}
        expression={getExpression(game, event)}
        turn={event.turn}
        period={event.dateLabel}
        caption={event.title}
        className="size-full rounded-lg"
      />

      {/* 스탯 변동: seq가 key라서 같은 액션을 반복해도 매번 다시 떠오릅니다. */}
      {feedback && changes.length > 0 && (
        <ul
          key={feedback.seq}
          aria-hidden="true"
          className="pointer-events-none absolute top-[36%] right-4 flex animate-float-up flex-col items-end gap-1 wide:right-[12%]"
        >
          {changes.map(([key, value]) => (
            <li
              key={key}
              className={`rounded-full bg-white/95 px-3 py-0.5 text-base font-bold shadow-md wide:text-xl ${
                value > 0 ? 'text-bamboo-700' : 'text-berry'
              }`}
            >
              {STAT_LABEL[key]} {formatSigned(value)}
            </li>
          ))}
        </ul>
      )}

      {speech && (
        <p
          key={speech + (feedback?.seq ?? '')}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-4 mx-auto w-fit max-w-[86%] animate-bubble rounded-2xl bg-white px-4 py-2 text-center text-sm font-bold shadow-lg before:absolute before:-top-1.5 before:left-1/2 before:size-3.5 before:-translate-x-1/2 before:rotate-45 before:rounded-tl before:bg-white wide:bottom-6 wide:px-6 wide:py-3 wide:text-lg short:bottom-3 short:px-3 short:py-1.5 short:text-sm"
        >
          {speech}
        </p>
      )}

      {/* 화면 낭독기용. seq를 key로 써서 같은 행동을 반복해도 매번 다시 읽습니다. */}
      <p aria-live="polite" className="sr-only">
        <span key={feedback?.seq}>
          {[speech, ...changes.map(([key, value]) => `${STAT_LABEL[key]} ${formatSigned(value)}`)]
            .filter(Boolean)
            .join(', ')}
        </span>
      </p>
    </section>
  );
}
