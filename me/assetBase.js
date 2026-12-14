// Keep the document and /api on the visitor's domain. Large static responses
// can stall there, so fetch them directly from this Pages deployment instead.
export const assetBase = process.env.CF_PAGES
  ? (process.env.CF_PAGES_URL || 'https://lovlydev-me.pages.dev').replace(/\/$/, '') + '/'
  : '/'
