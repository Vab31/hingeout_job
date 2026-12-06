"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useId, useRef } from "react";

export interface ModalProps {
  open: boolean;
  onClose: (returnValue?: string) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidthClass = "max-w-lg",
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose(dialog.returnValue || undefined);
    };

    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("close", handleClose);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          dialogRef.current.close("dismiss");
        }
      }}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidthClass} rounded-2xl border border-[#E2E8F0] bg-white p-0 text-[#0F172A] shadow-xl open:flex open:flex-col`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-5 py-4">
        <div>
          <h2 id={titleId} className="text-lg font-semibold text-[#0F172A]">
            {title}
          </h2>
          {description ? (
            <p id={descriptionId} className="mt-1 text-sm text-[#475569]">
              {description}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          aria-label="Close modal"
          onClick={() => dialogRef.current?.close("close")}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] transition hover:bg-[#F1F5F9] hover:text-[#0F172A]"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-[70dvh] overflow-y-auto px-5 py-4">{children}</div>

      {footer ? (
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          {footer}
        </div>
      ) : null}
    </dialog>
  );
}
