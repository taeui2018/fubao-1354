import { ACTION_ORDER, ACTIONS } from '../data/actions';
import { applyDelta, getActionDelta, isRegularAct } from '../engine/calculator';
import { AP_PER_TURN, canAct, canAdvance, getAct } from '../engine/stateMachine';
import type { ActionId, GameState } from '../types/game';
import { guardedClick } from './guardedClick';
import { deltaEntries, formatSigned, STAT_LABEL } from './labels';

interface ActionDeckProps {
  game: GameState;
  nextLabel: string;
  onAct: (actionId: ActionId) => void;
  onNext: () => void;
}

export function ActionDeck({ game, nextLabel, onAct, onNext }: ActionDeckProps) {
  const act = getAct(game.turn);
  if (!isRegularAct(act)) return null;

  const enabled = canAct(game);

  return (
    <section aria-labelledby="deck-title" className="flex animate-appear flex-col gap-2 wide:min-h-full wide:gap-3 short:gap-2">
      <div className="flex items-center justify-between">
        <h2 id="deck-title" tabIndex={-1} className="outline-none font-diary text-lg font-bold">
          {enabled ? '무엇을 해 줄까요?' : '오늘도 잘 자랐어요'}
        </h2>
        <p className="flex items-center gap-1.5 text-xs text-ink-soft">
          <span>남은 행동 {game.ap}</span>
          {Array.from({ length: AP_PER_TURN }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`size-3 rounded-full border-2 border-bamboo-500 ${i < game.ap ? 'bg-bamboo-500' : ''}`}
            />
          ))}
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-2 wide:flex-1 wide:grid-cols-1 wide:gap-2.5 short:grid-cols-2 short:gap-2">
        {ACTION_ORDER.map((id) => {
          const { icon, labels } = ACTIONS[id];
          const { applied } = applyDelta(game.stats, getActionDelta(id, act, game.stats.condition));
          const changes = deltaEntries(applied);
          return (
            <li key={id} className="flex">
              <button
                type="button"
                disabled={!enabled}
                onClick={guardedClick(() => onAct(id))}
                className="flex w-full flex-col justify-center gap-1 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-left transition-colors short:px-3 short:py-1 enabled:hover:border-bamboo-500 enabled:hover:bg-bamboo-50 enabled:active:bg-bamboo-100 disabled:opacity-55 wide:px-4"
              >
                <span className="flex items-center gap-2 text-sm leading-tight font-bold wide:text-base short:text-sm">
                  <span aria-hidden="true" className="text-lg wide:text-2xl">
                    {icon}
                  </span>
                  {labels[act]}
                </span>
                <span className="flex flex-wrap gap-x-2 text-xs tabular-nums wide:pl-9 wide:text-sm short:pl-0 short:text-xs">
                  {changes.length === 0 && <span className="text-ink-soft">변화 없음</span>}
                  {changes.map(([key, value]) => (
                    <span key={key} className={value > 0 ? 'text-bamboo-700' : 'text-berry'}>
                      {STAT_LABEL[key]} {formatSigned(value)}
                    </span>
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        disabled={!canAdvance(game)}
        onClick={guardedClick(onNext)}
        className="min-h-12 rounded-xl bg-bamboo-700 px-4 font-bold text-white transition-colors enabled:hover:bg-bamboo-900 disabled:bg-ivory-300 disabled:text-ink-soft"
      >
        {canAdvance(game) ? nextLabel : `행동을 ${game.ap}번 더 골라 주세요`}
      </button>
    </section>
  );
}
