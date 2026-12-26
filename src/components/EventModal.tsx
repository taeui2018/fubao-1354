import { IMPRINTS } from '../data/endings';
import { canAdvance, LAST_TURN } from '../engine/stateMachine';
import type { ChoiceId, GameEvent, GameState, StatDelta } from '../types/game';
import { guardedClick } from './guardedClick';
import { deltaEntries, STAT_LABEL } from './labels';

interface EventModalProps {
  game: GameState;
  event: GameEvent;
  nextLabel: string;
  onChoose: (choiceId: ChoiceId) => void;
  onNext: () => void;
}

/** 각인을 얻는 턴과 imprints 배열 순서의 대응 */
const IMPRINT_TURNS: readonly number[] = [6, 12, 18];
/** 변화가 이 값 이상이면 화살표를 두 개로 보여 줍니다. */
const LARGE_CHANGE = 6;

/**
 * 이벤트 선택 패널입니다. 장면을 가리지 않도록 화면 위에 띄우지 않고 액션 패널 자리에 표시합니다.
 * 일반 턴은 고르는 즉시 액션으로 넘어가고, 마일스톤과 에필로그만 결과를 이어서 보여 줍니다.
 */
export function EventModal({ game, event, nextLabel, onChoose, onNext }: EventModalProps) {
  const isDone = canAdvance(game);

  return (
    <section
      aria-labelledby="event-title"
      className="flex animate-appear flex-col gap-2.5 wide:min-h-full wide:justify-center wide:gap-6 low:gap-2.5 short:gap-2"
    >
      <h2 id="event-title" tabIndex={-1} className="outline-none font-diary text-xl leading-tight font-bold wide:text-2xl short:text-lg">
        {event.title}
      </h2>

      {isDone ? (
        <Result game={game} event={event} />
      ) : (
        <>
          <p className="text-sm leading-relaxed wide:text-base wide:leading-loose low:leading-normal short:text-sm short:leading-snug">
            {event.description}
          </p>
          <ImprintLines game={game} event={event} />
        </>
      )}

      <div className="flex flex-col gap-2 *:flex-1 wide:gap-3 short:flex-row short:gap-2">
        {isDone ? (
          <button
            type="button"
            onClick={guardedClick(onNext)}
            className="min-h-12 rounded-xl bg-bamboo-700 px-4 font-bold text-white hover:bg-bamboo-900"
          >
            {nextLabel}
          </button>
        ) : (
          event.choices.map(({ id, label, effects }) => (
            <button
              key={id}
              type="button"
              onClick={guardedClick(() => onChoose(id))}
              className="flex min-h-13 flex-col justify-center gap-0.5 rounded-xl border border-bamboo-300 bg-bamboo-50 px-4 py-2 text-left transition-colors hover:border-bamboo-700 hover:bg-bamboo-100 wide:py-3 low:py-2 short:min-h-11 short:py-1"
            >
              <span className="text-sm leading-snug font-bold wide:text-base short:text-sm">{label}</span>
              <EffectHint effects={effects} />
            </button>
          ))
        )}
      </div>
    </section>
  );
}

/** 정확한 수치 대신 오르내리는 방향과 대략의 크기만 미리 알려 줍니다. */
function EffectHint({ effects }: { effects: StatDelta }) {
  return (
    <span className="flex gap-2.5 text-xs">
      {deltaEntries(effects).map(([key, value]) => {
        const isLarge = Math.abs(value) >= LARGE_CHANGE;
        return (
          <span key={key} className={value > 0 ? 'text-bamboo-700' : 'text-berry'}>
            {STAT_LABEL[key]}{' '}
            <span aria-hidden="true">{(value > 0 ? '▲' : '▼').repeat(isLarge ? 2 : 1)}</span>
            <span className="sr-only">
              {isLarge && '크게 '}
              {value > 0 ? '증가' : '감소'}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function ImprintLines({ game, event }: Pick<EventModalProps, 'game' | 'event'>) {
  const lines = event.imprintLines;
  if (!lines || game.imprints.length === 0) return null;

  return (
    <ul className="flex flex-col gap-1.5 border-l-2 border-canola pl-3 wide:gap-3 low:gap-1.5 short:gap-0.5">
      {game.imprints.map((id) => (
        <li key={id} className="font-diary text-[13px] leading-snug wide:text-base wide:leading-relaxed low:text-[13px] low:leading-snug short:text-xs short:leading-snug">
          <span aria-hidden="true">{IMPRINTS[id].icon}</span> {lines[id]}
        </li>
      ))}
    </ul>
  );
}

function Result({ game, event }: Pick<EventModalProps, 'game' | 'event'>) {
  if (event.turn === LAST_TURN) {
    return (
      <>
        <p className="text-sm leading-relaxed wide:text-base short:leading-snug">
          다음 날 아침, 빗속에 수많은 사람이 배웅을 나왔다. 푸바오는 할부지의 선물과 함께 길을 나섰다.
        </p>
        <ul className="flex flex-col gap-2 wide:gap-4 short:gap-1.5">
          {game.imprints.map((id) => (
            <li key={id} className="font-diary text-sm leading-snug wide:text-lg wide:leading-relaxed short:text-sm short:leading-snug">
              <span aria-hidden="true">{IMPRINTS[id].icon}</span> {IMPRINTS[id].giftLine}
            </li>
          ))}
        </ul>
      </>
    );
  }

  const imprintId = game.imprints[IMPRINT_TURNS.indexOf(event.turn)];
  if (!imprintId) {
    return (
      <p className="font-diary text-base leading-relaxed wide:text-lg wide:leading-loose">
        또 하루가 사진첩에 담겼다.
      </p>
    );
  }

  const { icon, name, description } = IMPRINTS[imprintId];
  const choice = event.choices.find(({ id }) => id === game.choices[event.turn]);
  const missed = choice?.imprint !== undefined && choice.imprint !== imprintId;

  return (
    <>
      {missed && (
        <p className="text-sm leading-relaxed wide:text-base short:text-sm short:leading-snug">{choice.imprintMissLine}</p>
      )}
      <div className="flex items-center gap-4 rounded-xl border-2 border-canola bg-ivory-50 p-4 short:p-2">
        <span aria-hidden="true" className="text-4xl">
          {icon}
        </span>
        <div>
          <p className="text-xs text-ink-soft">추억이 새겨졌어요</p>
          <p className="font-diary text-lg font-bold">{name}</p>
          <p className="mt-1 text-sm leading-relaxed short:mt-0 short:leading-snug">{description}</p>
        </div>
      </div>
      {missed && <p className="text-xs leading-relaxed text-ink-soft short:leading-snug">{event.imprintRule}</p>}
    </>
  );
}
