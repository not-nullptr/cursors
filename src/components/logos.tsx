/**
 * Era marks taken from the provided logo SVGs, cropped to the logomark so the
 * wordmark is out of frame. The originals are full colour; each is filtered to
 * grayscale here, and the 95 mark is inverted so its black line art survives on
 * the dark surface.
 */
import win2000 from "@/assets/logos/windows_95.svg";
import win11 from "@/assets/logos/windows_11.svg";
import win7 from "@/assets/logos/windows_7.svg";
import winxp from "@/assets/logos/windows_xp.svg";

type LogoProps = { className?: string };

const SOURCES: Record<string, { src: string; filter: string }> = {
  win2000: { src: win2000, filter: "grayscale(1) invert(1)" },
  winxp: { src: winxp, filter: "grayscale(1)" },
  win7: { src: win7, filter: "grayscale(1)" },
  win11: { src: win11, filter: "grayscale(1)" },
};

export function GroupLogo({ logo, className }: LogoProps & { logo: string }) {
  const source = SOURCES[logo] ?? SOURCES.win11;
  return (
    <img
      src={source.src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`object-contain ${className ?? "shrink-0"}`}
      style={{ filter: source.filter }}
    />
  );
}
