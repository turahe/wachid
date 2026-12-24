export const WORLD_HASH = "#/world";

export function keepWorldHash(): void {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/") return;
  const hash = window.location.hash || "";
  if (hash === WORLD_HASH || hash === "#sw-top") return;
  const next = `${window.location.pathname}${window.location.search}${WORLD_HASH}`;
  window.history.replaceState(null, "", next);
}
