import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Modal } from 'bootstrap';
import { X } from 'lucide-react';
export function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: (close: () => void) => ReactNode;
}) {
  const element = useRef<HTMLDivElement>(null);
  const modal = useRef<Modal | null>(null);
  const callback = useRef(onClose);
  callback.current = onClose;
  useEffect(() => {
    const node = element.current!;
    const opener = document.activeElement as HTMLElement | null;
    const instance = new Modal(node, { backdrop: 'static' });
    modal.current = instance;
    const hidden = () => {
      callback.current();
      if (opener?.isConnected) opener.focus();
    };
    node.addEventListener('hidden.bs.modal', hidden);
    instance.show();
    return () => {
      node.removeEventListener('hidden.bs.modal', hidden);
      instance.dispose();
    };
  }, []);
  const close = () => modal.current?.hide();
  return (
    <div className="modal fade" ref={element} tabIndex={-1} aria-labelledby="dialog-title">
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h2 className="modal-title fs-5" id="dialog-title">
              {title}
            </h2>
            <button type="button" className="icon-button" onClick={close} aria-label="關閉視窗">
              <X size={20} />
            </button>
          </div>
          {children(close)}
        </div>
      </div>
    </div>
  );
}
