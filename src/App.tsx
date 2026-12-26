import { useState } from 'react';
import { ActionDeck } from './components/ActionDeck';
import { EndingScreen } from './components/EndingScreen';
import { EventModal } from './components/EventModal';
import { focusHeading } from './components/focusHeading';
import { guardedClick } from './components/guardedClick';
import { HudBar } from './components/HudBar';
import { IllustrationView } from './components/IllustrationView';
import { withDirection } from './components/labels';
import { ModalDialog } from './components/ModalDialog';
import { PhotobookModal } from './components/PhotobookModal';
import { StageCanvas } from './components/StageCanvas';
import { FAN_GAME_NOTICE } from './data/endings';
import { getEventForTurn } from './data/events';
import { LAST_TURN } from './engine/stateMachine';
import { useGameStore } from './store/useGameStore';

type OpenDialog = 'photobook' | 'quit' | null;

export default function App() {
  const game = useGameStore((state) => state.game);
  const collectedEndings = useGameStore((state) => state.collectedEndings);
  const startNewGame = useGameStore((state) => state.startNewGame);
  const returnToTitle = useGameStore((state) => state.returnToTitle);
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);

  const openPhotobook = () => setOpenDialog('photobook');
  const closeDialog = () => setOpenDialog(null);

  return (
    <>
      {game.phase === 'TITLE' ? (
        <TitleScreen
          onStart={startNewGame}
          onOpenPhotobook={collectedEndings.length > 0 ? openPhotobook : null}
        />
      ) : game.phase === 'ENDING' && game.endingId ? (
        <EndingScreen
          game={game}
          endingId={game.endingId}
          onRestart={startNewGame}
          onOpenPhotobook={openPhotobook}
        />
      ) : (
        <PlayScreen onOpenPhotobook={openPhotobook} onQuit={() => setOpenDialog('quit')} />
      )}

      {openDialog === 'photobook' && (
        <PhotobookModal game={game} collectedEndings={collectedEndings} onClose={closeDialog} />
      )}
      {openDialog === 'quit' && (
        <QuitDialog
          onCancel={closeDialog}
          onConfirm={() => {
            returnToTitle();
            closeDialog();
          }}
        />
      )}
    </>
  );
}

interface PlayScreenProps {
  onOpenPhotobook: () => void;
  onQuit: () => void;
}

function PlayScreen({ onOpenPhotobook, onQuit }: PlayScreenProps) {
  const game = useGameStore((state) => state.game);
  const choose = useGameStore((state) => state.choose);
  const act = useGameStore((state) => state.act);
  const nextTurn = useGameStore((state) => state.nextTurn);

  const event = getEventForTurn(game.turn);
  const nextLabel =
    game.turn < LAST_TURN
      ? `${withDirection(getEventForTurn(game.turn + 1).dateLabel)} 넘어가기`
      : '할부지의 편지 읽기';

  return (
    <div className="mx-auto flex h-dvh max-w-6xl flex-col gap-2.5 p-3 wide:gap-4 wide:p-6 short:gap-2 short:p-3">
      <HudBar
        game={game}
        dateLabel={event.dateLabel}
        onOpenPhotobook={onOpenPhotobook}
        onQuit={onQuit}
      />
      <main className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-3 wide:grid-cols-[minmax(0,1fr)_minmax(280px,380px)] wide:grid-rows-1 wide:gap-6 short:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] short:gap-3">
        <StageCanvas game={game} event={event} />
        {/* 안쪽 여백은 포커스 테두리가 스크롤 영역에 잘리지 않게 하는 자리입니다. */}
        <div
          key={`${game.turn}-${game.phase}-${game.choices[game.turn] ?? ''}`}
          ref={focusHeading}
          className="relative -m-1.5 max-h-[56dvh] overflow-y-auto p-1.5 wide:max-h-none"
        >
          {game.phase === 'ACTION' ? (
            <ActionDeck game={game} nextLabel={nextLabel} onAct={act} onNext={nextTurn} />
          ) : (
            <EventModal
              game={game}
              event={event}
              nextLabel={nextLabel}
              onChoose={choose}
              onNext={nextTurn}
            />
          )}
        </div>
      </main>
    </div>
  );
}

interface TitleScreenProps {
  onStart: () => void;
  /** 모은 칭호가 없으면 null이며 버튼을 숨깁니다. */
  onOpenPhotobook: (() => void) | null;
}

function TitleScreen({ onStart, onOpenPhotobook }: TitleScreenProps) {
  return (
    <main className="mx-auto grid h-dvh max-w-6xl grid-rows-[minmax(0,1fr)_auto] gap-5 p-4 wide:grid-cols-[1.2fr_1fr] wide:grid-rows-1 wide:items-center wide:gap-12 wide:p-8">
      <div className="size-full rounded-xl bg-white p-2 shadow-[0_2px_14px_rgb(80_65_30/0.14)] wide:max-h-[560px] wide:-rotate-1 wide:p-3">
        <IllustrationView
          imageKey="title"
          expression="happy"
          turn={12}
          period="푸바오"
          caption="행복을 주는 보물"
          compact
          className="size-full rounded-lg"
        />
      </div>
      <div className="flex flex-col gap-4 wide:gap-6 short:gap-3">
        <div>
          <h1 className="font-diary text-3xl leading-tight font-bold wide:text-5xl short:text-3xl">
            푸바오:
            <br />
            1,354일의 기록
          </h1>
          <p className="mt-3 leading-relaxed wide:mt-5 wide:text-lg short:mt-2 short:text-sm">
            197g으로 태어나 먼 길을 떠나는 날까지.
            <br />
            할부지가 되어 푸바오의 하루하루를 채워 주세요.
          </p>
        </div>
        <div className="flex flex-col gap-2 short:flex-row short:*:flex-1">
          <button
            type="button"
            onClick={guardedClick(onStart)}
            className="min-h-14 rounded-xl bg-bamboo-700 px-6 text-lg font-bold text-white hover:bg-bamboo-900 short:min-h-12 short:px-2 short:text-base"
          >
            푸바오 만나러 가기
          </button>
          {onOpenPhotobook && (
            <button
              type="button"
              onClick={guardedClick(onOpenPhotobook)}
              className="min-h-12 rounded-xl border border-bamboo-500 bg-ivory-50 px-6 short:px-2 font-bold text-bamboo-700 hover:bg-bamboo-100"
            >
              사진첩 보기
            </button>
          )}
        </div>
        <p className="text-xs leading-relaxed text-ink-soft">{FAN_GAME_NOTICE}</p>
      </div>
    </main>
  );
}

function QuitDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <ModalDialog labelledBy="quit-title" onClose={onCancel} className="w-[min(380px,90vw)]">
      <div className="flex flex-col gap-4 p-6">
        <h2 id="quit-title" className="font-diary text-xl font-bold">
          처음 화면으로 돌아갈까요?
        </h2>
        <p className="text-sm leading-relaxed">
          지금 키우는 푸바오의 기록이 지워져요. 모아 둔 칭호는 그대로 남아요.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={guardedClick(onCancel)}
            className="min-h-12 rounded-xl border border-ivory-300 font-bold hover:bg-ivory-200"
          >
            계속 키우기
          </button>
          <button
            type="button"
            onClick={guardedClick(onConfirm)}
            className="min-h-12 rounded-xl bg-berry font-bold text-white hover:brightness-90"
          >
            기록 지우기
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
