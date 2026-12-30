import { useEffect, useRef, type ReactNode } from 'react';
import s from './ReviewDialog.module.css';
import { Icon } from './Parts';

type DialogProps = {
  title: string;
  close: () => void;
  children: ReactNode;
  className: string;
  heading?: boolean;
};
export function ReviewDialog({ title, close, children, className, heading }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      className={s.modal + ' ' + className}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const rect = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            close();
        }
      }}
    >
      {heading && (
        <header className={s.heading}>
          <button aria-label="뒤로" onClick={close}>
            <Icon name="back" />
          </button>
          <h2>{title}</h2>
        </header>
      )}
      {children}
    </dialog>
  );
}
