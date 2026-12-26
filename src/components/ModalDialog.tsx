import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { guardedClick } from './guardedClick';

interface ModalDialogProps {
  labelledBy: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}

/** 브라우저 기본 <dialog>를 씁니다. 포커스 가두기와 Esc 닫기를 브라우저가 처리합니다. */
export function ModalDialog({ labelledBy, onClose, className = '', children }: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    // 화면에서 사라지기 전에 닫아야 브라우저가 원래 누르던 버튼으로 포커스를 돌려줍니다.
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onClose={(event) => {
        // 닫힌 직후 다시 열렸다면(개발 모드의 이중 실행) 늦게 도착한 close 이벤트는 무시합니다.
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) guardedClick(onClose)(event);
      }}
      className={`m-auto rounded-2xl bg-ivory-50 p-0 text-ink shadow-2xl backdrop:bg-bamboo-900/45 ${className}`}
    >
      {children}
    </dialog>
  );
}
