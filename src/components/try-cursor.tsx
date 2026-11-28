import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * The strip hides the system pointer and draws the cursor itself, because a CSS
 * `cursor:` URL can only show one still frame. The drawing lives in a portal on
 * `document.body`: the dialog animates with a transform and clips its contents,
 * either of which would break `position: fixed` for a nested element.
 */
export function TryCursor({
  src,
  width,
  height,
  hotspot,
  className,
  children,
}: {
  src: string;
  width: number;
  height: number;
  hotspot: [number, number];
  className?: string;
  children?: ReactNode;
}) {
  const [hovering, setHovering] = useState(false);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const overlay = useRef<HTMLImageElement>(null);

  const hx = Math.min(Math.max(hotspot[0], 0), width - 1);
  const hy = Math.min(Math.max(hotspot[1], 0), height - 1);

  const place = (x: number, y: number) => {
    const el = overlay.current;
    if (el) el.style.transform = `translate3d(${x - hx}px, ${y - hy}px, 0)`;
  };

  const track = (event: React.PointerEvent<HTMLDivElement>) => {
    pointer.current = { x: event.clientX, y: event.clientY };
    place(event.clientX, event.clientY);
  };

  const enter = (event: React.PointerEvent<HTMLDivElement>) => {
    track(event);
    setHovering(true);
  };

  // The image mounts after the first pointermove, so position it from the point
  // already recorded before the browser can paint a frame at 0,0.
  useLayoutEffect(() => {
    const p = pointer.current;
    if (hovering && p) place(p.x, p.y);
  }, [hovering, hx, hy]);

  useEffect(() => {
    if (!hovering) return;
    const hide = () => setHovering(false);
    window.addEventListener("blur", hide);
    return () => window.removeEventListener("blur", hide);
  }, [hovering]);

  const start = pointer.current;

  return (
    <div
      className={className}
      style={{ cursor: "none" }}
      onPointerEnter={enter}
      onPointerMove={track}
      onPointerLeave={() => setHovering(false)}
      onPointerCancel={() => setHovering(false)}
    >
      {children}
      {hovering &&
        createPortal(
          <img
            ref={overlay}
            src={src}
            width={width}
            height={height}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none fixed left-0 top-0 z-[100] select-none"
            style={{
              width,
              height,
              imageRendering: "pixelated",
              transform: start ? `translate3d(${start.x - hx}px, ${start.y - hy}px, 0)` : undefined,
              willChange: "transform",
            }}
          />,
          document.body,
        )}
    </div>
  );
}
