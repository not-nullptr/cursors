import { useEffect, useState } from "react";

import { GroupPage } from "@/pages/group";
import { Home } from "@/pages/home";
import { groupById } from "@/lib/cursors";

type Route = { group: string | null; cursor: string | null };

function parseHash(): Route {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [group, cursor] = raw.split("/").filter(Boolean);
  return { group: group ?? null, cursor: cursor ? decodeURIComponent(cursor) : null };
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash());

  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  useEffect(() => {
    if (!route.cursor) window.scrollTo({ top: 0 });
  }, [route.group, route.cursor]);

  const group = route.group ? groupById(route.group) : undefined;

  if (route.group && !group) {
    return (
      <div className="mx-auto max-w-xl px-6 py-32">
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">No such group</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          <a href="#/" className="text-foreground underline underline-offset-4">
            Back to all groups
          </a>
        </p>
      </div>
    );
  }

  if (!group) return <Home />;

  return (
    <GroupPage
      key={group.id}
      group={group}
      activeCursor={route.cursor}
      onOpenCursor={(name) => {
        window.location.hash = `/${group.id}/${encodeURIComponent(name)}`;
      }}
      onCloseCursor={() => {
        window.location.hash = `/${group.id}`;
      }}
    />
  );
}
