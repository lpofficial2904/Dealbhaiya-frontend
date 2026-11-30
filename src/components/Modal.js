import { cn } from "../lib";
import { useEffect, useRef } from "react";
import Icon from "./Icon";
import { uiClasses } from "../tailwindClasses";

export default function Modal({
  title,
  children,
  onClose,
  onKeyDown,
  wide = false,
}) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const alreadyLocked = document.body.classList.contains("overflow-hidden");
    document.body.classList.add("overflow-hidden");
    const dialog = ref.current;
    dialog.focus();
    function key(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const items = [
          ...dialog.querySelectorAll(
            'button,a,input,select,textarea,[tabindex="0"]',
          ),
        ].filter((el) => !el.disabled);
        const first = items[0],
          last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      if (!alreadyLocked) document.body.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [onClose]);
  return (
    <div
      className={`modal-backdrop ${modalClasses.backdrop}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={ref}
        className={cn(
          "focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]",
          `modal ${modalClasses.panel} w-[470px] max-[721px]:w-[min(100%,_470px)] ${wide ? "modal-wide w-[680px] max-[721px]:w-[min(100%,_680px)]" : ""}`,
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <div className="modal-heading flex items-center justify-between gap-[15px] mb-3 [&_h2]:text-[22px] [&_h2]:tracking-[-0.7px] max-[721px]:[&_h2]:text-[20px]">
          <h2
            id="modal-title"
            className="m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-brand"
          >
            {title}
          </h2>
          <button
            className={`icon-button ${uiClasses.iconButton}`}
            onClick={onClose}
            aria-label="Close dialog"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

// Tailwind utilities used by this component.
const modalClasses = {
  backdrop: `fixed top-0 right-0 bottom-0 left-0 bg-[#06244995] bg-none [backdrop-filter:blur(5px)] z-[100] flex
items-center justify-center p-6 max-[721px]:p-3 max-[721px]:[@media(max-height:_500px)]:p-2.5`,
  panel: `bg-white bg-none text-[#10213d] text-left rounded-[17px] max-h-[90dvh] overflow-y-auto p-[27px]
shadow-[0_20px_100px_#001d4655] max-[721px]:rounded-[13px] max-[721px]:max-h-[calc(100dvh_-_28px)]
max-[721px]:p-[22px] max-[721px]:[@media(max-height:_500px)]:max-h-[calc(100dvh_-_20px)]`,
};
