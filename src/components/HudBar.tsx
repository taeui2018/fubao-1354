import {
  formatWeight,
  getConditionMultiplier,
  getConditionTier,
  getWeightKg,
} from '../engine/calculator';
import { getAct, isMilestoneTurn, LAST_TURN } from '../engine/stateMachine';
import type { CoreStatKey, GameState } from '../types/game';
import { guardedClick } from './guardedClick';
import { ACT_TITLE, CONDITION_LABEL, STAT_LABEL } from './labels';

interface HudBarProps {
  game: GameState;
  dateLabel: string;
  onOpenPhotobook: () => void;
  onQuit: () => void;
}

const CORE_STATS: readonly { key: CoreStatKey; color: string }[] = [
  { key: 'health', color: 'bg-berry' },
  { key: 'bond', color: 'bg-canola' },
  { key: 'independence', color: 'bg-bamboo-500' },
];

export function HudBar({ game, dateLabel, onOpenPhotobook, onQuit }: HudBarProps) {
  const { stats, turn } = game;
  const act = getAct(turn);
  const tier = getConditionTier(stats.condition);

  return (
    <header className="shrink-0">
      <div className="flex items-center gap-2 wide:gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-diary text-base leading-tight font-bold wide:text-xl">
            {dateLabel}
          </h1>
          <p className="truncate text-xs text-ink-soft">
            {act <= 4 ? `${act}막` : '에필로그'} · {ACT_TITLE[act]}
          </p>
        </div>
        <p className="text-right leading-tight">
          <span className="block text-xs text-ink-soft">몸무게</span>
          <span className="font-diary text-base font-bold tabular-nums wide:text-lg">
            {formatWeight(getWeightKg(turn, stats.health))}
          </span>
        </p>
        <button type="button" onClick={guardedClick(onOpenPhotobook)} className={HEADER_BUTTON}>
          사진첩
        </button>
        <button type="button" onClick={guardedClick(onQuit)} className={HEADER_BUTTON}>
          처음으로
        </button>
      </div>

      <BambooProgress turn={turn} />

      <dl className="mt-2 grid grid-cols-4 gap-x-3 wide:gap-x-5">
        {CORE_STATS.map(({ key, color }) => (
          <Gauge key={key} label={STAT_LABEL[key]} value={stats[key]} color={color} />
        ))}
        <Gauge
          label={STAT_LABEL.condition}
          value={stats.condition}
          color={tier === 'poor' ? 'bg-ink-soft' : 'bg-sky-600'}
          note={CONDITION_LABEL[tier]}
          noteDetail={`행동 효과 ×${getConditionMultiplier(stats.condition)}`}
        />
      </dl>
    </header>
  );
}

const HEADER_BUTTON =
  'min-h-10 shrink-0 rounded-lg border border-ivory-300 bg-ivory-50 px-2 text-xs font-bold hover:bg-ivory-200 wide:px-4 wide:text-sm';

/** 27턴을 27마디 대나무로 보여 줍니다. 마일스톤 마디에는 꽃이 핍니다. */
function BambooProgress({ turn }: { turn: number }) {
  return (
    <div
      role="progressbar"
      aria-label="진행도"
      aria-valuemin={1}
      aria-valuemax={LAST_TURN}
      aria-valuenow={turn}
      aria-valuetext={`${LAST_TURN}장면 중 ${turn}번째`}
      className="mt-2 flex h-3 items-center gap-0.5"
    >
      {Array.from({ length: LAST_TURN }, (_, i) => i + 1).map((step) => (
        <span
          key={step}
          className={`relative h-2 flex-1 rounded-[3px] ${
            step < turn ? 'bg-bamboo-300' : step === turn ? 'bg-bamboo-700' : 'bg-ivory-300/70'
          }`}
        >
          {isMilestoneTurn(step) && (
            <span className="absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-full border-2 border-ivory-100 bg-canola" />
          )}
        </span>
      ))}
    </div>
  );
}

interface GaugeProps {
  label: string;
  value: number;
  color: string;
  note?: string;
  /** 자리가 넉넉한 화면에서만 덧붙이는 설명 */
  noteDetail?: string;
}

function Gauge({ label, value, color, note, noteDetail }: GaugeProps) {
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-1 text-xs">
        <dt className="truncate text-ink-soft">{label}</dt>
        <dd className="font-bold whitespace-nowrap tabular-nums">
          {note && (
            <span className="mr-1.5 hidden font-normal wide:inline">
              {note}
              {noteDetail && <span className="hidden min-[1024px]:inline"> · {noteDetail}</span>}
            </span>
          )}
          {value}
        </dd>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ivory-300/70">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
