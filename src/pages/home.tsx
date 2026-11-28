import { ArrowUpRightIcon } from "blode-icons-react";
import { SmoothCorners } from "@lisse/react";

import { GroupLogo } from "@/components/logos";
import { manifest } from "@/lib/cursors";

export function Home() {
  const groups = manifest.groups;

  return (
    <div className="mx-auto w-full max-w-[1080px] px-6 pb-24 md:px-10">
      <header className="pt-20 md:pt-28">
        <h1 className="max-w-[18ch] text-[clamp(2.2rem,5.4vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
          Every cursor Windows shipped.
        </h1>
        <p className="mt-5 max-w-[52ch] text-[15px] leading-[1.6] text-muted-foreground">
          {manifest.totalCursors} cursors across four eras, each with every embedded size, lossless
          animation, and SVG for the older sets.
        </p>
      </header>

      <nav className="mt-14 border-t border-border" aria-label="Windows versions">
        {groups.map((group) => (
          <a
            key={group.id}
            href={`#/${group.id}`}
            className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-5 pr-2 transition-colors hover:bg-surface/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40 md:gap-7"
          >
            <SmoothCorners
              autoEffects={false}
              corners={{ radius: 14, smoothing: 0.6 }}
              className="grid size-12 place-items-center bg-surface text-foreground transition-colors group-hover:bg-muted md:size-14"
            >
              <GroupLogo logo={group.logo} className="size-7 md:size-8" />
            </SmoothCorners>

            <div className="min-w-0">
              <h2 className="text-[17px] font-medium tracking-[-0.01em] md:text-lg">{group.label}</h2>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">
                {group.versions.join(" · ")}
              </p>
            </div>

            <div className="flex items-center gap-3 md:gap-5">
              <span className="tabular-figures text-sm text-muted-foreground">
                {group.count} cursors
              </span>
              <ArrowUpRightIcon className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
            </div>
          </a>
        ))}
      </nav>
    </div>
  );
}
