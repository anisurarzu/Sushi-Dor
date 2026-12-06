/** Public grand opening day (Europe/Paris calendar date). */
export const GRAND_OPENING_DATE = "2026-12-08";

/** French label for public copy. */
export const GRAND_OPENING_LABEL_FR = "8 décembre 2026";

/**
 * Temporary: allow cart/checkout before official opening (print / kitchen tests).
 * Set back to `false` after testing.
 */
export const FORCE_ORDERING_OPEN = true;

function parisDateString(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** True once the restaurant is open (from opening day inclusive). */
export function isRestaurantOpen(now = new Date()) {
  return parisDateString(now) >= GRAND_OPENING_DATE;
}

/** True when customers can place online orders (may be forced open for tests). */
export function isOrderingOpen(now = new Date()) {
  return FORCE_ORDERING_OPEN || isRestaurantOpen(now);
}

/** True while we should tease the grand opening (before opening day). */
export function showGrandOpeningBanner(now = new Date()) {
  return !isRestaurantOpen(now);
}

/** Message shown when online ordering is not yet available. */
export function orderingClosedMessage() {
  return `Les commandes en ligne ouvrent le ${GRAND_OPENING_LABEL_FR}.`;
}
