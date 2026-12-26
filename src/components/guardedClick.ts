import type { MouseEvent } from 'react';

const MIN_INTERVAL_MS = 350;
let lastAcceptedAt = Number.NEGATIVE_INFINITY;

/**
 * 게임을 진행시키거나 화면을 여닫는 모든 버튼에 사용합니다.
 * 더블 클릭의 두 번째 클릭이 행동력을 한 번 더 쓰거나, 방금 바뀐 화면의 다른 버튼을 누르는 일을 막습니다.
 * 창을 닫는 버튼도 예외가 아닙니다. 빠지면 두 번째 클릭이 뒤에 있던 게임 버튼을 누릅니다.
 */
export function guardedClick(handler: () => void) {
  return (event: MouseEvent) => {
    if (event.timeStamp - lastAcceptedAt < MIN_INTERVAL_MS) return;
    lastAcceptedAt = event.timeStamp;
    handler();
  };
}
