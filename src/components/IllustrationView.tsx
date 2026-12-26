import { useState } from 'react';
import { getAct } from '../engine/stateMachine';
import type { Expression } from '../types/game';
import { ACT_TITLE, EXPRESSION_LABEL } from './labels';

interface IllustrationViewProps {
  imageKey: string;
  expression: Expression;
  /** 성장 정도와 배경을 고르는 기준 */
  turn: number;
  /** 시기. 예: 2021년 1월 */
  period: string;
  /** 상황. 예: 처음 만난 세상 */
  caption: string;
  /** 작은 썸네일이면 글자를 생략합니다. */
  compact?: boolean;
  className?: string;
}

/**
 * /assets/{imageKey}.png를 보여 주고, 파일이 없으면 같은 정보를 담은 그림으로 대신합니다.
 * 이미지가 실제로 로드된 뒤에만 표시하므로 깨진 이미지 아이콘은 나타나지 않습니다.
 */
export function IllustrationView(props: IllustrationViewProps) {
  // 장면이 바뀌면 key로 로딩 상태를 새로 시작합니다.
  return <IllustrationFrame key={props.imageKey} {...props} />;
}

function IllustrationFrame({
  imageKey,
  expression,
  turn,
  period,
  caption,
  compact = false,
  className = '',
}: IllustrationViewProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const description = `${period}, ${caption}. 푸바오 표정: ${EXPRESSION_LABEL[expression]}`;

  return (
    <div
      role="img"
      aria-label={description}
      className={`relative overflow-hidden bg-bamboo-50 ${className}`}
    >
      {status !== 'loaded' && (
        <Placeholder
          expression={expression}
          turn={turn}
          period={period}
          caption={caption}
          compact={compact}
        />
      )}
      {status !== 'failed' && (
        <img
          src={`${import.meta.env.BASE_URL}assets/${imageKey}.png`}
          alt=""
          draggable={false}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
          className={`absolute inset-0 size-full object-cover ${status === 'loaded' ? '' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 플레이스홀더
// ---------------------------------------------------------------------------

type Scene = 'nursery' | 'forest' | 'snow' | 'flower' | 'autumn' | 'night' | 'summer' | 'crate';

const SCENE_BY_TURN: Readonly<Record<number, Scene>> = {
  1: 'nursery',
  2: 'nursery',
  3: 'nursery',
  4: 'snow',
  6: 'summer',
  8: 'autumn',
  9: 'snow',
  10: 'snow',
  11: 'flower',
  12: 'flower',
  13: 'summer',
  15: 'night',
  16: 'snow',
  18: 'flower',
  19: 'summer',
  20: 'summer',
  21: 'autumn',
  22: 'snow',
  24: 'flower',
  25: 'crate',
  26: 'crate',
  27: 'crate',
};

const SCENE_COLOR: Readonly<Record<Scene, { sky: string; hill: string; ground: string }>> = {
  nursery: { sky: '#fdeee4', hill: '#fbe0d2', ground: '#f6d3c2' },
  forest: { sky: '#eaf4e4', hill: '#cfe4c0', ground: '#b5d3a1' },
  snow: { sky: '#e4eef5', hill: '#f3f8fb', ground: '#ffffff' },
  flower: { sky: '#fdf6dc', hill: '#dcebc4', ground: '#f6dc84' },
  autumn: { sky: '#fcefdc', hill: '#f2d3a4', ground: '#e8b87c' },
  night: { sky: '#cfd3ea', hill: '#b6bbdb', ground: '#a3a9ce' },
  summer: { sky: '#e0f3f2', hill: '#bfe2c4', ground: '#9fd0a4' },
  crate: { sky: '#efeaf3', hill: '#e2d9e9', ground: '#d5c9de' },
};

function Placeholder({
  expression,
  turn,
  period,
  caption,
  compact,
}: Pick<IllustrationViewProps, 'expression' | 'turn' | 'period' | 'caption' | 'compact'>) {
  return (
    <div className="absolute inset-0">
      <SceneBackdrop scene={SCENE_BY_TURN[turn] ?? 'forest'} />
      <div className={`absolute inset-x-0 bottom-[15%] ${compact ? 'top-[14%]' : 'top-15 wide:top-[max(14%,4.5rem)] short:top-13'}`}>
        <PandaFigure expression={expression} turn={turn} />
      </div>
      {!compact && (
        <div className="absolute top-3 left-3 max-w-[85%] text-ink">
          <p className="text-xs opacity-75">
            {period} · {ACT_TITLE[getAct(turn)]} · {EXPRESSION_LABEL[expression]}
          </p>
          <p className="font-diary text-lg leading-snug font-bold wide:text-2xl short:text-base">{caption}</p>
        </div>
      )}
    </div>
  );
}

/** 시드 없이도 항상 같은 자리에 흩뿌려지는 좌표 */
const SCATTER: readonly [number, number][] = Array.from({ length: 22 }, (_, i) => [
  (i * 73 + 21) % 400,
  (i * 47 + 13) % 100,
]);

function SceneBackdrop({ scene }: { scene: Scene }) {
  const { sky, hill, ground } = SCENE_COLOR[scene];
  const hasBamboo = scene !== 'nursery' && scene !== 'crate' && scene !== 'night';

  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 size-full"
      aria-hidden="true"
    >
      <rect width="400" height="300" fill={sky} />
      <ellipse cx="90" cy="262" rx="210" ry="80" fill={hill} />
      <ellipse cx="330" cy="268" rx="190" ry="70" fill={hill} />
      {hasBamboo &&
        [28, 62, 344, 378].map((x, i) => (
          <g key={x} stroke="#86b06c" strokeLinecap="round" fill="#9cc383" opacity="0.75">
            <path d={`M${x} 262 V${i % 2 ? 40 : 10}`} strokeWidth="9" fill="none" />
            <path
              d={`M${x - 6} 200 h12 M${x - 6} 140 h12 M${x - 6} 85 h12`}
              stroke="#6d9853"
              strokeWidth="2.5"
            />
            <path
              d={`M${x} 88 q22 -20 40 -8 q-18 14 -40 8 M${x} 142 q-24 -18 -40 -4 q18 12 40 4`}
              stroke="none"
            />
          </g>
        ))}
      <ellipse cx="200" cy="300" rx="300" ry="78" fill={ground} />
      {scene === 'snow' &&
        SCATTER.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y * 2.4} r={2 + (i % 3)} fill="#fff" stroke="#d3e2ec" />
        ))}
      {scene === 'autumn' &&
        SCATTER.map(([x, y], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={i % 3 === 0 ? y * 2 : 262 + (y % 34)}
            rx="6"
            ry="3.4"
            transform={`rotate(${i * 37} ${x} ${i % 3 === 0 ? y * 2 : 262 + (y % 34)})`}
            fill={i % 2 ? '#d9793f' : '#d8a033'}
          />
        ))}
      {scene === 'flower' &&
        SCATTER.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${258 + (y % 38)})`}>
            <path d="M0 0 v12" stroke="#7da35f" strokeWidth="2" />
            <circle r="5" fill="#efc02f" />
            <circle r="1.8" fill="#c68d14" />
          </g>
        ))}
      {scene === 'summer' && <circle cx="318" cy="52" r="24" fill="#fbd77a" />}
      {scene === 'night' && (
        <>
          <path d="M318 30 a26 26 0 1 0 20 42 a22 22 0 0 1 -20 -42" fill="#fff4cf" />
          {SCATTER.slice(0, 10).map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.8" fill="#fff" />
          ))}
        </>
      )}
      {scene === 'nursery' && (
        <>
          <ellipse cx="200" cy="262" rx="128" ry="26" fill="#fff6ef" stroke="#efc6b2" strokeWidth="2" />
          <ellipse cx="200" cy="259" rx="104" ry="17" fill="#fde9df" />
        </>
      )}
      {scene === 'crate' && (
        <g fill="none" stroke="#a893b8" strokeWidth="6" strokeLinejoin="round">
          <rect x="66" y="64" width="268" height="204" rx="8" fill="#f8f4fb" />
          <path d="M100 64 V268 M300 64 V268" strokeWidth="4" />
        </g>
      )}
    </svg>
  );
}

const BLACK = '#33312f';

function PandaFigure({ expression, turn }: { expression: Expression; turn: number }) {
  const isNewborn = turn === 1;
  const scale = [0, 0.56, 0.8, 0.92, 1, 1][getAct(turn)]!;
  const fur = isNewborn ? '#fbd9cf' : '#fffdf9';
  const patch = isNewborn ? '#f0b9aa' : BLACK;
  const outline = isNewborn ? '#e5a897' : '#cfc8b8';

  return (
    <svg viewBox="0 0 220 220" className="size-full" aria-hidden="true">
      <g transform={`translate(110 212) scale(${scale}) translate(-110 -212)`}>
        <ellipse cx="110" cy="210" rx="78" ry="8" fill="#000" opacity="0.08" />
        <g className="origin-bottom animate-breathe [transform-box:fill-box]">
          {/* 다리와 몸통 */}
          <ellipse cx="110" cy="160" rx="62" ry="52" fill={fur} stroke={outline} strokeWidth="2" />
          <path d="M52 146 q-8 -30 26 -36 h64 q34 6 26 36 q-58 -24 -116 0" fill={patch} />
          <ellipse cx="62" cy="194" rx="27" ry="18" fill={patch} transform="rotate(-14 62 194)" />
          <ellipse cx="158" cy="194" rx="27" ry="18" fill={patch} transform="rotate(14 158 194)" />
          <ellipse cx="55" cy="193" rx="11" ry="8" fill="#e9b7ab" opacity="0.8" />
          <ellipse cx="165" cy="193" rx="11" ry="8" fill="#e9b7ab" opacity="0.8" />
          <ellipse cx="58" cy="152" rx="15" ry="27" fill={patch} transform="rotate(24 58 152)" />
          <ellipse cx="162" cy="152" rx="15" ry="27" fill={patch} transform="rotate(-24 162 152)" />
          {/* 머리 */}
          <circle cx="60" cy="38" r="19" fill={patch} />
          <circle cx="160" cy="38" r="19" fill={patch} />
          <ellipse cx="110" cy="76" rx="66" ry="56" fill={fur} stroke={outline} strokeWidth="2" />
          <ellipse cx="62" cy="98" rx="11" ry="7" fill="#f6b7ab" opacity="0.6" />
          <ellipse cx="158" cy="98" rx="11" ry="7" fill="#f6b7ab" opacity="0.6" />
          <ellipse cx="83" cy="76" rx="16" ry="20" fill={patch} transform="rotate(28 83 76)" />
          <ellipse cx="137" cy="76" rx="16" ry="20" fill={patch} transform="rotate(-28 137 76)" />
          <ellipse cx="110" cy="93" rx="8" ry="5.5" fill={isNewborn ? '#d98b7a' : BLACK} />
          <Face expression={expression} />
        </g>
      </g>
    </svg>
  );
}

function Face({ expression }: { expression: Expression }) {
  const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  const roundEyes = (radius: number) => (
    <>
      {[85, 135].map((x) => (
        <g key={x}>
          <circle cx={x} cy="76" r={radius} fill="#fff" />
          <circle cx={x} cy="77" r={radius - 2} fill="#1c1a19" />
          <circle cx={x + 1.8} cy="74" r="1.9" fill="#fff" />
        </g>
      ))}
    </>
  );
  const smile = <path d="M98 102 q6 7 12 0 q6 7 12 0" stroke={BLACK} strokeWidth="2.6" {...line} />;

  switch (expression) {
    case 'happy':
      return (
        <>
          <path d="M77 79 q8 -11 16 0 M127 79 q8 -11 16 0" stroke="#fff" strokeWidth="3.4" {...line} />
          <path d="M97 101 q13 18 26 0 z" fill="#c9564c" stroke={BLACK} strokeWidth="2.4" strokeLinejoin="round" />
        </>
      );
    case 'calm':
      return (
        <>
          {roundEyes(6.5)}
          {smile}
        </>
      );
    case 'sleepy':
      return (
        <>
          <path d="M77 76 q8 7 16 0 M127 76 q8 7 16 0" stroke="#fff" strokeWidth="3.2" {...line} />
          <path d="M105 104 q5 4 10 0" stroke={BLACK} strokeWidth="2.6" {...line} />
          <path d="M176 34 h11 l-11 13 h11 M194 12 h8 l-8 10 h8" stroke="#7b8f9c" strokeWidth="3" {...line} />
        </>
      );
    case 'curious':
      return (
        <>
          {roundEyes(8.5)}
          <ellipse cx="110" cy="107" rx="4.5" ry="5.5" fill="#c9564c" stroke={BLACK} strokeWidth="2" />
        </>
      );
    case 'playful':
      return (
        <>
          <path d="M77 72 l13 5 l-13 5 M143 72 l-13 5 l13 5" stroke="#fff" strokeWidth="3.4" {...line} />
          <path d="M96 101 q14 14 28 0" stroke={BLACK} strokeWidth="2.6" {...line} />
          <path d="M106 107 v5 a5.5 5.5 0 0 0 11 0 v-6 z" fill="#ec8b80" stroke={BLACK} strokeWidth="2" />
        </>
      );
    case 'sad':
      return (
        <>
          {roundEyes(6.5)}
          <path d="M72 58 l16 -6 M148 58 l-16 -6" stroke={BLACK} strokeWidth="3" {...line} />
          <path d="M102 108 q8 -8 16 0" stroke={BLACK} strokeWidth="2.6" {...line} />
          <path d="M148 90 q-6 9 0 12 q6 -3 0 -12" fill="#8fc3e2" />
        </>
      );
    case 'brave':
      return (
        <>
          {roundEyes(6.5)}
          <path d="M72 52 l18 6 M148 52 l-18 6" stroke={BLACK} strokeWidth="3.6" {...line} />
          <path d="M100 103 q10 8 20 0" stroke={BLACK} strokeWidth="3" {...line} />
        </>
      );
  }
}
