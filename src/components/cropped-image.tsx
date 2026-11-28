/**
 * Draw a cursor image cropped to its alpha bounding box.
 *
 * Aero pointers put a 32 px arrow in the corner of a 128 px canvas, so blitting the
 * whole canvas into a preview tile leaves the art tiny and off-centre. The bbox in the
 * manifest is the alpha extent of the variant; this scales that extent to `fit`
 * percent of the parent and offsets the full canvas behind it, which crops without
 * generating a second set of thumbnail files.
 */
export function CroppedImage({
  src,
  width,
  height,
  bbox,
  fit = 62,
  pixelated = false,
  alt = "",
  className = "",
}: {
  src: string;
  width: number;
  height: number;
  bbox?: [number, number, number, number];
  fit?: number;
  pixelated?: boolean;
  alt?: string;
  className?: string;
}) {
  const [bx, by, bw, bh] = bbox && bbox[2] > 0 && bbox[3] > 0 ? bbox : [0, 0, width, height];
  const scale = fit / Math.max(bw, bh);

  return (
    <div
      className={`relative ${className}`}
      style={{ width: `${bw * scale}%`, height: `${bh * scale}%` }}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        decoding="async"
        className={`absolute select-none object-contain ${pixelated ? "pixelated" : ""}`}
        style={{
          left: `${(-bx / bw) * 100}%`,
          top: `${(-by / bh) * 100}%`,
          width: `${(width / bw) * 100}%`,
          height: `${(height / bh) * 100}%`,
          maxWidth: "none",
          maxHeight: "none",
        }}
      />
    </div>
  );
}
