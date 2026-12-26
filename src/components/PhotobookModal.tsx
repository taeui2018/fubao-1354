import { useState } from 'react';
import { ENDING_ORDER, ENDINGS, IMPRINTS } from '../data/endings';
import { EVENTS } from '../data/events';
import { getAct } from '../engine/stateMachine';
import type { Act, EndingId, GameEvent, GameState } from '../types/game';
import { guardedClick } from './guardedClick';
import { IllustrationView } from './IllustrationView';
import { ACT_TITLE } from './labels';
import { ModalDialog } from './ModalDialog';

interface PhotobookModalProps {
  game: GameState;
  collectedEndings: readonly EndingId[];
  onClose: () => void;
}

type Page = Act | 'collection';

const PAGES: readonly { id: Page; label: string }[] = [
  { id: 1, label: '1막' },
  { id: 2, label: '2막' },
  { id: 3, label: '3막' },
  { id: 4, label: '4막' },
  { id: 5, label: '작별' },
  { id: 'collection', label: '추억·칭호' },
];

export function PhotobookModal({ game, collectedEndings, onClose }: PhotobookModalProps) {
  const [page, setPage] = useState<Page>(
    game.phase === 'TITLE' || game.phase === 'ENDING' ? 'collection' : getAct(game.turn),
  );

  return (
    <ModalDialog
      labelledBy="photobook-title"
      onClose={onClose}
      className="h-[min(660px,94dvh)] w-[min(860px,94vw)]"
    >
      <div className="flex h-full flex-col gap-3 p-4 wide:p-6">
        <div className="flex items-center justify-between">
          <h2 id="photobook-title" className="font-diary text-xl font-bold wide:text-2xl">
            푸바오의 사진첩
          </h2>
          <button
            type="button"
            onClick={guardedClick(onClose)}
            className="min-h-10 rounded-lg border border-ivory-300 px-4 text-sm font-bold hover:bg-ivory-200"
          >
            닫기
          </button>
        </div>

        <nav aria-label="사진첩 쪽" className="grid grid-cols-6 gap-1">
          {PAGES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-current={page === id ? 'page' : undefined}
              onClick={() => setPage(id)}
              className={`min-h-10 rounded-lg text-xs font-bold wide:text-sm ${
                page === id ? 'bg-bamboo-700 text-white' : 'bg-ivory-200 hover:bg-ivory-300'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {page === 'collection' ? (
            <Collection game={game} collectedEndings={collectedEndings} />
          ) : (
            <ActPage act={page} game={game} />
          )}
        </div>
      </div>
    </ModalDialog>
  );
}

function ActPage({ act, game }: { act: Act; game: GameState }) {
  const events = EVENTS.filter((event) => getAct(event.turn) === act);
  return (
    <div className="flex h-full flex-col gap-2">
      <h3 className="font-diary font-bold">{ACT_TITLE[act]}</h3>
      <ul className="grid min-h-0 flex-1 auto-rows-fr grid-cols-2 gap-2 wide:grid-cols-3 wide:gap-3">
        {events.map((event) => (
          <Photo key={event.turn} event={event} game={game} />
        ))}
      </ul>
    </div>
  );
}

function Photo({ event, game }: { event: GameEvent; game: GameState }) {
  const choice = event.choices.find(({ id }) => id === game.choices[event.turn]);
  if (!choice) {
    return (
      <li className="flex min-h-24 items-center justify-center rounded-lg border-2 border-dashed border-ivory-300 text-xs text-ink-soft">
        아직 빈 자리예요
      </li>
    );
  }
  return (
    <li className="flex min-h-24 flex-col rounded-lg bg-white p-1.5 shadow-md">
      <IllustrationView
        imageKey={event.imageKey}
        expression={event.expression}
        turn={event.turn}
        period={event.dateLabel}
        caption={event.title}
        compact
        className="min-h-0 flex-1 rounded"
      />
      <p className="mt-1 truncate font-diary text-sm font-bold">{event.title}</p>
      <p className="truncate text-xs text-ink-soft">{choice.reaction}</p>
    </li>
  );
}

function Collection({ game, collectedEndings }: Omit<PhotobookModalProps, 'onClose'>) {
  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3 className="mb-2 font-diary font-bold">이번 푸바오에게 새겨진 추억</h3>
        <ul className="grid gap-2 wide:grid-cols-3">
          {[0, 1, 2].map((slot) => {
            const id = game.imprints[slot];
            return id ? (
              <li key={slot} className="rounded-lg border-2 border-canola bg-white p-3">
                <p className="font-diary font-bold">
                  <span aria-hidden="true">{IMPRINTS[id].icon}</span> {IMPRINTS[id].name}
                </p>
                <p className="mt-1 text-xs leading-relaxed">{IMPRINTS[id].description}</p>
              </li>
            ) : (
              <li
                key={slot}
                className="flex min-h-14 items-center justify-center rounded-lg border-2 border-dashed border-ivory-300 text-xs text-ink-soft"
              >
                아직 비어 있어요
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h3 className="mb-2 font-diary font-bold">
          지금까지 만난 칭호 {collectedEndings.length}/{ENDING_ORDER.length}
        </h3>
        <ul className="grid grid-cols-2 gap-2 wide:grid-cols-3">
          {ENDING_ORDER.map((id) =>
            collectedEndings.includes(id) ? (
              <li key={id} className="rounded-lg bg-bamboo-100 p-3 text-sm font-bold">
                <span aria-hidden="true">{ENDINGS[id].icon}</span> {ENDINGS[id].title}
              </li>
            ) : (
              <li key={id} className="rounded-lg bg-ivory-200 p-3 text-sm text-ink-soft">
                <p>아직 만나지 못한 푸바오</p>
                <p className="mt-0.5 text-xs">힌트: {ENDINGS[id].hint}</p>
              </li>
            ),
          )}
        </ul>
      </section>
    </div>
  );
}
