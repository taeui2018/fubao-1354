/**
 * 화면이나 패널이 새로 나타날 때 그 제목으로 포커스를 옮기는 ref입니다.
 * 방금 누른 버튼이 사라져도 키보드와 화면 낭독기 사용자가 새 내용의 처음부터 이어 갈 수 있습니다.
 * 대상 제목에는 tabIndex={-1}이 있어야 합니다.
 */
export function focusHeading(container: HTMLElement | null) {
  container?.querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true });
}
