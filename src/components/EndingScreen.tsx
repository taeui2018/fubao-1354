import { ENDINGS, FAN_GAME_NOTICE, IMPRINTS } from '../data/endings';
import { formatWeight, getWeightKg } from '../engine/calculator';
import type { CoreStatKey, EndingId, GameState } from '../types/game';
import { focusHeading } from './focusHeading';
import { guardedClick } from './guardedClick';
import { IllustrationView } from './IllustrationView';
import { STAT_LABEL } from './labels';

interface EndingScreenProps {
  game: GameState;
  endingId: EndingId;
  onRestart: () => void;
  onOpenPhotobook: () => void;
}

const CORE_STATS: readonly CoreStatKey[] = ['health', 'bond', 'independence'];

export function EndingScreen({ game, endingId, onRestart, onOpenPhotobook }: EndingScreenProps) {
  const { title, icon, imageKey, expression, letter } = ENDINGS[endingId];

  return (
    <main
      ref={focusHeading}
      className="mx-auto grid h-dvh max-w-6xl grid-rows-[minmax(8rem,1fr)_minmax(0,auto)] gap-3 p-3 wide:grid-cols-[1.15fr_1fr] wide:grid-rows-1 wide:gap-8 wide:p-6 short:gap-4 short:p-3"
    >
      <div className="rounded-xl bg-white p-2 shadow-[0_2px_14px_rgb(80_65_30/0.14)] wide:p-3">
        <IllustrationView
          imageKey={imageKey}
          expression={expression}
          turn={24}
          period="1,354일의 기록"
          caption={title}
          className="size-full rounded-lg"
        />
      </div>

      <div className="flex min-h-0 animate-appear flex-col gap-2 wide:justify-center wide:gap-4 short:gap-1.5">
        <div>
          <p className="text-xs text-ink-soft wide:text-sm">1,354일이 지나, 당신의 푸바오는</p>
          <h1 tabIndex={-1} className="outline-none font-diary text-xl leading-snug font-bold wide:text-3xl short:text-xl">
            <span aria-hidden="true">{icon}</span> {title}
          </h1>
        </div>

        <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs tabular-nums wide:text-sm">
          <span>몸무게 {formatWeight(getWeightKg(game.turn, game.stats.health))}</span>
          {CORE_STATS.map((key) => (
            <span key={key}>
              {STAT_LABEL[key]} {game.stats[key]}
            </span>
          ))}
          {game.imprints.map((id) => (
            <span key={id} className="rounded bg-ivory-200 px-1.5">
              <span aria-hidden="true">{IMPRINTS[id].icon}</span> {IMPRINTS[id].name}
            </span>
          ))}
        </p>

        <p
          tabIndex={0}
          aria-label="할부지의 편지"
          className="min-h-0 overflow-y-auto rounded-xl bg-ivory-50 px-4 py-3 font-diary text-sm leading-relaxed whitespace-pre-line shadow-inner wide:p-6 wide:text-base wide:leading-loose short:px-4 short:py-2 short:text-sm short:leading-relaxed"
        >
          {letter}
        </p>

        <div className="mt-auto grid shrink-0 grid-cols-2 gap-2 wide:mt-0">
          <button
            type="button"
            onClick={guardedClick(onRestart)}
            className="min-h-12 rounded-xl bg-bamboo-700 px-2 leading-tight font-bold text-white hover:bg-bamboo-900"
          >
            다시 만나러 가기
            <span className="block text-[11px] font-normal">이번 사진첩은 비워져요</span>
          </button>
          <button
            type="button"
            onClick={guardedClick(onOpenPhotobook)}
            className="min-h-12 rounded-xl border border-bamboo-500 bg-ivory-50 px-4 font-bold text-bamboo-700 hover:bg-bamboo-100"
          >
            사진첩 보기
          </button>
        </div>
        <p className="shrink-0 text-[11px] leading-snug text-ink-soft">{FAN_GAME_NOTICE}</p>
      </div>
    </main>
  );
}
