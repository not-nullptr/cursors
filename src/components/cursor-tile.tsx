import { SmoothCorners } from "@lisse/react";

import { CroppedImage } from "@/components/cropped-image";
import { animationFor, assetUrl, largestVariant, type Cursor, type Group } from "@/lib/cursors";

export function CursorTile({
  cursor,
  group,
  onOpen,
}: {
  cursor: Cursor;
  group: Group;
  onOpen: () => void;
}) {
  const variant = largestVariant(cursor);
  const anim = animationFor(cursor, variant.key);
  const sizes = [...new Set(cursor.variants.map((v) => v.w))].sort((a, b) => a - b);
  const sizeLabel = sizes.length > 1 ? `${sizes[0]}–${sizes[sizes.length - 1]} px` : `${variant.w} px`;
  const meta =
    cursor.variants.length > 1 ? `${sizeLabel} · ${cursor.variants.length} variants` : sizeLabel;

  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={onOpen}
        className="group block w-full text-left outline-none"
        aria-label={`${cursor.title}, ${meta}${cursor.animated ? ", animated" : ""}`}
      >
        <SmoothCorners
          autoEffects={false}
          corners={{ radius: 14, smoothing: 0.6 }}
          className="checkerboard relative grid aspect-square w-full place-items-center overflow-hidden transition-transform duration-150 ease-out group-hover:-translate-y-0.5 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring group-active:translate-y-0"
        >
          <CroppedImage
            src={assetUrl(group.id, anim ? anim.webp : variant.png)}
            width={variant.w}
            height={variant.h}
            bbox={anim?.bbox ?? variant.bbox}
            fit={56}
            pixelated={!anim}
          />
          {cursor.animated && (
            <span className="absolute left-2 top-2 rounded-[4px] bg-background/70 px-1.5 py-0.5 text-[10px] leading-none text-muted-foreground">
              ani
            </span>
          )}
        </SmoothCorners>
        <span className="mt-2.5 block truncate text-[13px] font-medium leading-5 text-foreground">
          {cursor.title}
        </span>
        <span className="tabular-figures mt-0.5 block truncate text-[11px] leading-4 text-muted-foreground">
          {meta}
        </span>
      </button>
    </li>
  );
}
