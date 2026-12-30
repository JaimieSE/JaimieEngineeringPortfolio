"use client";

import { useSyncExternalStore } from "react";

const subscribe = (notify: () => void) => {
  window.addEventListener("popstate", notify);
  window.addEventListener("querychange", notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener("querychange", notify);
  };
};

/** A filter kept in the URL. Static HTML renders unfiltered, so the page works without JavaScript. */
export function useQuery(key: string): [string, (value: string) => void] {
  const value = useSyncExternalStore(subscribe, () => new URLSearchParams(location.search).get(key) ?? "", () => "");
  const set = (next: string) => {
    const url = new URL(location.href);
    if (next) url.searchParams.set(key, next);
    else url.searchParams.delete(key);
    url.hash = "";
    history.replaceState(history.state, "", url);
    window.dispatchEvent(new Event("querychange"));
  };
  return [value, set];
}
