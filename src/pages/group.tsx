import { ChevronLeftIcon, SearchIcon } from "blode-icons-react";
import { useMemo, useState } from "react";
import { SmoothCorners } from "@lisse/react";

import { CursorDialog } from "@/components/cursor-dialog";
import { CursorTile } from "@/components/cursor-tile";
import { GroupLogo } from "@/components/logos";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import type { Cursor, Group } from "@/lib/cursors";

export function GroupPage({
  group,
  activeCursor,
  onOpenCursor,
  onCloseCursor,
}: {
  group: Group;
  activeCursor: string | null;
  onOpenCursor: (name: string) => void;
  onCloseCursor: () => void;
}) {
  const [query, setQuery] = useState("");
  const [size, setSize] = useState("any");
  const [animatedOnly, setAnimatedOnly] = useState(false);

  const sizes = useMemo(() => {
    const seen = new Set<number>();
    group.cursors.forEach((c) => c.variants.forEach((v) => seen.add(v.w)));
    return [...seen].sort((a, b) => a - b);
  }, [group]);

  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return group.cursors.filter((c) => {
      if (animatedOnly && !c.animated) return false;
      if (size !== "any" && !c.variants.some((v) => String(v.w) === size)) return false;
      if (!terms.length) return true;
      const haystack = `${c.title} ${c.name}`.toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }, [group, query, size, animatedOnly]);

  const openCursor = activeCursor ? group.cursors.find((c) => c.name === activeCursor) ?? null : null;
  const filteredByAnything = Boolean(query || size !== "any" || animatedOnly);
  const animated = group.cursors.filter((c) => c.animated).length;

  return (
    <div className="mx-auto w-full max-w-[1180px] px-6 pb-28 md:px-10">
      <div className="pt-8">
        <a
          href="#/"
          className="inline-flex items-center gap-1.5 rounded-lg py-1 pr-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <ChevronLeftIcon className="size-4" />
          All groups
        </a>
      </div>

      <header className="mt-7 border-b border-border pb-7">
        <div className="flex items-center gap-3">
          <SmoothCorners
            autoEffects={false}
            corners={{ radius: 10, smoothing: 0.6 }}
            className="grid size-11 place-items-center bg-surface text-foreground"
          >
            <GroupLogo logo={group.logo} className="size-6" />
          </SmoothCorners>
          <h1 className="text-[clamp(1.8rem,3.6vw,2.4rem)] font-semibold leading-none tracking-[-0.03em]">
            {group.label}
          </h1>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          {group.latest} · {group.count} cursors
          {animated ? ` · ${animated} animated` : ""}
        </p>
      </header>

      <div className="sticky top-0 z-20 -mx-6 bg-background/85 px-6 py-4 backdrop-blur md:-mx-10 md:px-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={query}
            onValueChange={setQuery}
            placeholder="Search cursors"
            aria-label="Search cursors"
            className="w-full sm:w-auto sm:min-w-[200px] sm:flex-1 md:max-w-xs"
          />

          <Select
            value={size}
            onValueChange={(v) => setSize(String(v))}
            items={[
              { value: "any", label: "Any size" },
              ...sizes.map((s) => ({ value: String(s), label: `${s} px` })),
            ]}
          >
            <SelectTrigger size="sm" className="w-[118px]" aria-label="Size">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any size</SelectItem>
              {sizes.map((s) => (
                <SelectItem key={s} value={String(s)}>
                  {s} px
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Toggle
            pressed={animatedOnly}
            onPressedChange={setAnimatedOnly}
            size="lg"
            variant="outline"
            className="px-3 text-sm"
            aria-label="Animated only"
          >
            Animated
          </Toggle>
        </div>
      </div>

      {filteredByAnything && (
        <div className="mt-1 flex items-baseline justify-between gap-4">
          <p className="tabular-figures text-[13px] text-muted-foreground">
            {filtered.length} of {group.count}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSize("any");
              setAnimatedOnly(false);
            }}
            className="rounded-md text-[13px] text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            Clear
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <Empty className="mt-8 border border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>{query ? `Nothing matches “${query}”` : "Nothing here"}</EmptyTitle>
            <EmptyDescription>
              {query ? "Try a shorter word, or clear the filters." : "Clear the filters to see everything."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filtered.map((cursor) => (
            <CursorTile
              key={cursor.name}
              cursor={cursor}
              group={group}
              onOpen={() => onOpenCursor(cursor.name)}
            />
          ))}
        </ul>
      )}

      <CursorDialog
        cursor={openCursor}
        group={group}
        onClose={onCloseCursor}
        onPrev={sibling(group, openCursor, -1, onOpenCursor)}
        onNext={sibling(group, openCursor, 1, onOpenCursor)}
      />
    </div>
  );
}

function sibling(
  group: Group,
  cursor: Cursor | null,
  delta: number,
  open: (n: string) => void,
): (() => void) | undefined {
  if (!cursor) return undefined;
  const i = group.cursors.findIndex((c) => c.name === cursor.name);
  const target = group.cursors[i + delta];
  return target ? () => open(target.name) : undefined;
}
