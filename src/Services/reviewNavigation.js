// Ozon's standalone player persists quest progress through its backend only.
// The platform's iframe review protocol is intentionally absent from this branch.
export function createReviewNavigation() {
  return { start() {}, stop() {}, announce() {} }
}
