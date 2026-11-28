import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, XIcon } from "blode-icons-react";
import { useEffect, useMemo, useState } from "react";
import { SmoothCorners } from "@lisse/react";

import { CroppedImage } from "@/components/cropped-image";
import { TryCursor } from "@/components/try-cursor";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  animationFor,
  assetUrl,
  defaultFormat,
  defaultVariant,
  downloadFor,
  FORMAT_LABEL,
  formatsFor,
  isRasterPixelArt,
  previewUrl,
  variantsBySize,
  type Cursor,
  type Format,
  type Group,
} from "@/lib/cursors";

export function CursorDialog({
  cursor,
  group,
  onClose,
  onPrev,
  onNext,
}: {
  cursor: Cursor | null;
  group: Group;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const [variantKey, setVariantKey] = useState<string | null>(null);
  const [format, setFormat] = useState<Format>("png");

  useEffect(() => {
    if (!cursor) return;
    const v = defaultVariant(cursor);
    setVariantKey(v.key);
    setFormat(defaultFormat(cursor, v));
  }, [cursor]);

  useEffect(() => {
    if (!cursor) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && onPrev) onPrev();
      if (e.key === "ArrowRight" && onNext) onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cursor, onPrev, onNext]);

  const variant = useMemo(() => {
    if (!cursor) return null;
    return cursor.variants.find((v) => v.key === variantKey) ?? defaultVariant(cursor);
  }, [cursor, variantKey]);

  if (!cursor || !variant) return <Dialog open={false} onOpenChange={() => undefined} />;

  const variants = variantsBySize(cursor);
  const available = formatsFor(cursor, variant);
  const active: Format = available.includes(format) ? format : defaultFormat(cursor, variant);
  const anim = animationFor(cursor, variant.key);
  const download = downloadFor(cursor, variant, active, group.id);
  const trySrc = anim ? assetUrl(group.id, anim.webp) : assetUrl(group.id, variant.png);
  const frames = cursor.animations.length ? anim : undefined;

  const changeVariant = (key: string) => {
    setVariantKey(key);
    const next = cursor.variants.find((v) => v.key === key);
    if (!next) return;
    const nextFormats = formatsFor(cursor, next);
    if (!nextFormats.includes(active)) setFormat(defaultFormat(cursor, next));
  };

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent
        showCloseButton={false}
        initialFocus={false}
        className="max-h-[90vh] w-[calc(100%-1.5rem)] gap-0 overflow-hidden p-0 sm:max-w-3xl"
      >
        <div className="grid min-w-0 max-h-[90vh] overflow-y-auto md:grid-cols-[minmax(0,290px)_minmax(0,1fr)] md:overflow-hidden">
          <div className="flex min-w-0 flex-col gap-5 border-b border-border p-5 md:min-h-0 md:overflow-y-auto md:border-b-0 md:border-r">
            <SmoothCorners
              autoEffects={false}
              corners={{ radius: 14, smoothing: 0.6 }}
              className="checkerboard grid aspect-square w-full shrink-0 place-items-center overflow-hidden"
            >
              <CroppedImage
                src={previewUrl(cursor, variant, active, group.id)}
                width={variant.w}
                height={variant.h}
                bbox={anim?.bbox ?? variant.bbox}
                fit={66}
                pixelated={isRasterPixelArt(active)}
                alt={`${cursor.title} preview`}
              />
            </SmoothCorners>

            <TryCursor
              src={trySrc}
              width={variant.w}
              height={variant.h}
              hotspot={variant.hotspot}
              className="grid h-20 w-full shrink-0 place-items-center rounded-[14px] border border-dashed border-border bg-surface/40"
            >
              <span className="pointer-events-none select-none text-[13px] text-muted-foreground">
                Hover to try it
              </span>
            </TryCursor>
          </div>

          <div className="flex min-w-0 flex-col md:min-h-0">
            <div className="flex items-start justify-between gap-3 p-5 pb-0">
              <DialogHeader className="min-w-0 items-start gap-1 text-left">
                <DialogTitle className="truncate text-base font-semibold">{cursor.title}</DialogTitle>
                <DialogDescription className="truncate font-mono text-[11px] text-muted-foreground">
                  {cursor.file.split("/").pop()}
                </DialogDescription>
              </DialogHeader>

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!onPrev}
                  aria-label="Previous cursor"
                  className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!onNext}
                  aria-label="Next cursor"
                  className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="ml-1 inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <XIcon className="size-4" />
                </button>
              </div>
            </div>

            <div className="min-w-0 p-5 md:min-h-0 md:flex-1 md:overflow-y-auto">
              <div className="grid gap-2.5">
                <Select
                  value={variant.key}
                  onValueChange={(v) => changeVariant(String(v))}
                  items={cursor.variants.map((v) => ({
                    value: v.key,
                    label: `${v.w}×${v.h}, ${v.bpp} bpp`,
                  }))}
                >
                  <SelectTrigger size="sm" aria-label="Size and colour depth">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {variants.map((v) => (
                      <SelectItem key={v.key} value={v.key}>
                        {v.w}×{v.h}, {v.bpp} bpp
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={active}
                  onValueChange={(v) => setFormat(String(v) as Format)}
                  items={available.map((f) => ({ value: f, label: formatOptionLabel(f, anim?.frames) }))}
                >
                  <SelectTrigger size="sm" aria-label="Format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {available.map((f) => (
                      <SelectItem key={f} value={f}>
                        {formatOptionLabel(f, anim?.frames)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {frames && (
                <div className="mt-4">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {Array.from({ length: frames.frames }, (_, i) => {
                      const path = `${frames.framesDir}/${String(i).padStart(3, "0")}.png`;
                      return (
                        <div
                          key={i}
                          className="checkerboard grid size-12 shrink-0 place-items-center rounded-lg"
                        >
                          <img
                            src={assetUrl(group.id, path)}
                            alt=""
                            className="pixelated max-h-[80%] max-w-[80%] object-contain"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-border p-5 pt-4">
              <a
                href={download ? download.href : "#"}
                download={download ? download.filename : undefined}
                aria-disabled={!download}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-disabled:pointer-events-none aria-disabled:opacity-50"
              >
                <DownloadIcon className="size-4" />
                Download
                {download && <span className="font-normal opacity-70">{download.label}</span>}
              </a>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const ANIMATED_FORMATS: Format[] = ["webp", "gif", "apng", "frames"];

function formatOptionLabel(format: Format, frames?: number): string {
  if (frames && ANIMATED_FORMATS.includes(format)) {
    return `${FORMAT_LABEL[format]} · ${frames} frames`;
  }
  return FORMAT_LABEL[format];
}
