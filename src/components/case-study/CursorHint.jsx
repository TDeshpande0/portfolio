import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const GAP = 18; // px between the pointer and the label

// A label that follows the mouse while it's over `target` (a ref), telling visitors what a click does.
// It hides while the button is held, so it never covers a drag. Mouse only: touch has no pointer to follow.
export default function CursorHint({ target, children }) {
  const hint = useRef(null);

  useEffect(() => {
    const area = target.current;
    const el = hint.current;
    const show = (on) => {
      el.style.opacity = on ? 1 : 0;
      el.style.scale = on ? 1 : 0.9;
    };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      // Near the right or bottom edge of the window, the label swaps to the pointer's other side.
      const { offsetWidth: w, offsetHeight: h } = el;
      const x =
        e.clientX + GAP + w > document.documentElement.clientWidth
          ? e.clientX - GAP - w
          : e.clientX + GAP;
      const y =
        e.clientY + GAP + h > window.innerHeight
          ? e.clientY - GAP - h
          : e.clientY + GAP;
      el.style.translate = `${x}px ${y}px`;
      show(e.buttons === 0);
    };
    const onHide = () => show(false);

    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerup", onMove);
    area.addEventListener("pointerdown", onHide);
    area.addEventListener("pointerleave", onHide);
    return () => {
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerup", onMove);
      area.removeEventListener("pointerdown", onHide);
      area.removeEventListener("pointerleave", onHide);
    };
  }, [target]);

  // Rendered on the body: the card's drop-shadow filter would otherwise trap a fixed element inside it.
  return createPortal(
    <div
      ref={hint}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 whitespace-nowrap rounded-full bg-airmail px-4 py-[9px] font-mono text-[13px] font-bold tracking-[.5px] text-white opacity-0 shadow-[0_8px_18px_-8px_rgba(0,0,0,.6)] transition-[opacity,scale] duration-150"
    >
      {children}
    </div>,
    document.body,
  );
}
