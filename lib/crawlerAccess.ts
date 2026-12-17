// Bulk crawlers only. Search engines, link previews and user-requested AI fetches remain allowed.
export const BLOCKED_BULK_CRAWLERS = [
  'meta-webindexer', 'meta-externalagent', 'gptbot', 'claudebot',
  'anthropic-ai', 'ccbot', 'bytespider', 'amazonbot',
  'ahrefsbot', 'semrushbot', 'mj12bot', 'dotbot', 'dataforseobot',
] as const

const bulkCrawlerPattern = new RegExp(
  `(^|[^a-z])(${BLOCKED_BULK_CRAWLERS.join('|')})([^a-z]|$)`,
  'i',
)

export function isBlockedBulkCrawler(userAgent: string | null): boolean {
  return bulkCrawlerPattern.test(userAgent ?? '')
}
