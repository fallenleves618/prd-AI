import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const MCP_NODE_BIN =
  process.env.MCP_CONFLUENCE_NODE_BIN ??
  '/Users/yizhou.wu/.nvm/versions/node/v20.19.6/bin/node'

const MCP_SERVER_SCRIPT =
  process.env.MCP_CONFLUENCE_SERVER_SCRIPT ??
  '/Users/yizhou.wu/.npm/_npx/c6d5b1fbdc662db4/node_modules/@shopee/mcp-server-atlassian-confluence/dist/index.js'

const MCP_API_TOKEN = process.env.CONFLUENCE_TOKEN ?? ''

export interface ConfluencePageResult {
  pageId: string
  title: string
  body: string
  url: string
}

async function createMcpClient(): Promise<Client> {
  const transport = new StdioClientTransport({
    command: MCP_NODE_BIN,
    args: [MCP_SERVER_SCRIPT],
    env: {
      ...process.env as Record<string, string>,
      API_TOKEN: MCP_API_TOKEN,
    },
  })

  const client = new Client(
    { name: 'prd-ai-confluence-client', version: '1.0.0' },
    { capabilities: {} },
  )

  await client.connect(transport)
  return client
}

function extractMcpText(result: Record<string, unknown>): string {
  const content = (result.content ?? []) as Array<{ type: string; text?: string }>
  if (!Array.isArray(content)) return String(content)
  return content
    .filter((c) => c.type === 'text' && c.text)
    .map((c) => c.text!)
    .join('\n')
}

function extractPageId(url: string): string | null {
  const patterns = [
    /pageId=(\d+)/,
    /pages\/(\d+)/,
    /\/wiki\/spaces\/[^/]+\/pages\/(\d+)/,
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match?.[1]) return match[1]
  }

  return null
}

interface UrlParseResult {
  pageId: string | null
  spaceKey: string | null
  title: string | null
}

function parseConfluenceUrl(url: string): UrlParseResult {
  const pageId = extractPageId(url)
  if (pageId) return { pageId, spaceKey: null, title: null }

  try {
    const parsed = new URL(url)
    const spaceKey = parsed.searchParams.get('spaceKey')
    let title = parsed.searchParams.get('title')

    if (title) {
      title = title.replace(/\+/g, ' ')
    }

    return { pageId: null, spaceKey, title }
  } catch {
    return { pageId: null, spaceKey: null, title: null }
  }
}

async function resolvePageIdBySearch(
  client: Client,
  spaceKey: string,
  title: string,
): Promise<string> {
  const cql = `space = "${spaceKey}" AND title = "${title}"`

  console.log(`[confluence] Searching: ${cql}`)

  const result = await client.callTool({
      name: 'search',
      arguments: { cql, limit: 5 },
    })

  const text = extractMcpText(result as Record<string, unknown>)

  if (!text) {
    throw new Error(`No search results for space="${spaceKey}" title="${title}"`)
  }

  const idMatch = text.match(/ID:\s*(\d+)/i)
    ?? text.match(/Content ID:\s*(\d+)/i)
    ?? text.match(/pageId[=:]\s*(\d+)/i)
    ?? text.match(/\/pages\/(\d+)/i)
    ?? text.match(/\b(\d{5,})\b/)

  if (!idMatch?.[1]) {
    console.log(`[confluence] Search returned text but could not extract pageId:\n${text.slice(0, 500)}`)
    throw new Error(
      `Found results for "${title}" in space "${spaceKey}" but could not extract pageId from response`,
    )
  }

  console.log(`[confluence] Resolved pageId: ${idMatch[1]}`)
  return idMatch[1]
}

export async function fetchConfluencePage(url: string): Promise<ConfluencePageResult> {
  const parsed = parseConfluenceUrl(url)
  const client = await createMcpClient()

  try {
    let pageId = parsed.pageId

    if (!pageId) {
      if (!parsed.spaceKey || !parsed.title) {
        throw new Error(
          `Cannot parse Confluence URL: ${url}\n` +
          `Expected either pageId param or spaceKey+title params.`,
        )
      }

      pageId = await resolvePageIdBySearch(client, parsed.spaceKey, parsed.title)
    }

    const result = await client.callTool({
      name: 'get_page',
      arguments: { pageId },
    })

    const text = extractMcpText(result as Record<string, unknown>)

    if (!text) {
      throw new Error(`MCP get_page returned empty content for pageId: ${pageId}`)
    }

    const titleMatch = text.match(/^#\s+(.+)$/m) ?? text.match(/Title:\s*(.+)/i)
    const title = titleMatch?.[1]?.trim() ?? parsed.title ?? `Page ${pageId}`

    return {
      pageId,
      title,
      body: text,
      url,
    }
  } finally {
    await client.close().catch(() => {})
  }
}

export async function searchConfluence(cql: string): Promise<string> {
  const client = await createMcpClient()

  try {
    const result = await client.callTool({
      name: 'search',
      arguments: { cql },
    })

    return extractMcpText(result as Record<string, unknown>)
  } finally {
    await client.close().catch(() => {})
  }
}
