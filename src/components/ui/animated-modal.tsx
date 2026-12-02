'use client';

import { createContext, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const ModalScrollContext = createContext<RefObject<HTMLDivElement | null> | undefined>(undefined);

export function Modal({
  children,
  className,
  labelledBy,
  closeLabel,
  onClose,
  placement = 'center',
}: {
  children: ReactNode;
  className?: string;
  labelledBy: string;
  closeLabel: string;
  onClose: () => void;
  placement?: 'center' | 'right' | 'project';
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const opener = document.activeElement;
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  const dismiss = () => {
    if (closing.current) return;
    closing.current = true;
    const animation = panelRef.current?.getAnimations()[0];
    if (!animation) {
      onClose();
      return;
    }
    animation.reverse();
    void animation.finished.then(onClose, onClose);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      }}
      className={cn(
        'fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-clip bg-transparent text-white',
        placement === 'right' && 'backdrop:bg-black/40',
        placement === 'project' && 'backdrop:bg-black backdrop:backdrop-blur-xl',
        placement === 'center' && 'backdrop:bg-black/80 backdrop:backdrop-blur-sm',
      )}
    >
      <div
        className={cn(
          'flex h-full w-full',
          placement === 'right' && 'justify-end',
          placement === 'project' && 'items-end justify-center p-4 md:items-center md:p-10 lg:p-20',
          placement === 'center' && 'items-center justify-center px-4 py-12',
        )}
        onClick={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}
      >
        <div
          ref={panelRef}
          className={cn(
            'relative flex max-h-full w-full min-w-0 flex-col',
            placement === 'right' && 'dialog-slide-in border-l border-accent/20 bg-black',
            placement === 'project' && 'project-dialog h-[85dvh] max-h-[85dvh] border border-accent/30 bg-portfolio-panel shadow-2xl md:h-auto',
            placement === 'center' && 'video-dialog',
            className,
          )}
        >
          <button
            ref={closeRef}
            type="button"
            aria-label={closeLabel}
            onClick={dismiss}
            className={cn(
              'absolute z-10 grid size-11 cursor-pointer place-items-center transition-colors focus-visible:outline-2 focus-visible:outline-accent',
              placement === 'right' && 'group top-6 right-6 text-accent hover:bg-accent/10',
              placement === 'project' && 'top-2 right-2 text-neutral-400 hover:text-white',
              placement === 'center' && '-top-11 right-0 text-white hover:text-neutral-300',
            )}
          >
            <X size={placement === 'center' ? 32 : 24} aria-hidden="true" className={placement === 'right' ? 'transition-transform duration-300 motion-safe:group-hover:rotate-90' : undefined} />
          </button>
          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <ModalScrollContext.Provider value={scrollRef}>{children}</ModalScrollContext.Provider>
          </div>
        </div>
      </div>
    </dialog>
  );
}
