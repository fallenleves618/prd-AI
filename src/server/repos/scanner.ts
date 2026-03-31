import { existsSync, readdirSync, readFileSync, statSync } from 'fs'
import { join, relative, extname } from 'path'
import { execSync } from 'child_process'
import { tmpdir } from 'os'
import { getRepoConfig } from './registry'
import type { RepoConfig, RepoScanResult, ScannedFile } from './types'

const MAX_FILE_SIZE = 8_000
const MAX_FILES_PER_ROOT = 30

const SCAN_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.vue', '.json',
  '.css', '.scss', '.less',
])

const IGNORE_DIRS = new Set([
  'node_modules', '.next', 'dist', 'build', '.git',
  'coverage', '__snapshots__', '.turbo', '.cache',
])

function resolveRepoPath(config: RepoConfig): string {
  if (config.localPath) {
    if (!existsSync(config.localPath)) {
      throw new Error(`Local repo path not found: ${config.localPath}`)
    }
    return config.localPath
  }

  if (config.remoteUrl) {
    return cloneRepo(config)
  }

  throw new Error(`Repo "${config.name}" has no localPath or remoteUrl configured`)
}

function cloneRepo(config: RepoConfig): string {
  const cloneDir = join(tmpdir(), 'prd-ai-repos', config.name)

  if (existsSync(join(cloneDir, '.git'))) {
    try {
      execSync('git fetch origin && git reset --hard origin/' + (config.branch ?? 'master'), {
        cwd: cloneDir,
        timeout: 30_000,
        stdio: 'pipe',
        env: buildGitEnv(),
      })
      return cloneDir
    } catch {
      execSync(`rm -rf "${cloneDir}"`, { stdio: 'pipe' })
    }
  }

  const branch = config.branch ?? 'master'
  const url = injectTokenIntoUrl(config)

  execSync(
    `git clone --depth 1 --single-branch --branch "${branch}" "${url}" "${cloneDir}"`,
    { timeout: 60_000, stdio: 'pipe', env: buildGitEnv() },
  )

  return cloneDir
}

function buildGitEnv(): NodeJS.ProcessEnv {
  return { ...process.env, GIT_TERMINAL_PROMPT: '0' }
}

function injectTokenIntoUrl(config: RepoConfig): string {
  if (!config.tokenEnv || !config.remoteUrl) return config.remoteUrl ?? ''

  const token = process.env[config.tokenEnv]
  if (!token) return config.remoteUrl

  try {
    const url = new URL(config.remoteUrl)

    if (config.source === 'gitlab') {
      url.username = 'oauth2'
      url.password = token
    } else if (config.source === 'github') {
      url.username = token
      url.password = 'x-oauth-basic'
    }

    return url.toString()
  } catch {
    return config.remoteUrl
  }
}

function walkDir(
  dir: string,
  baseDir: string,
  files: ScannedFile[],
  repoName: string,
  maxFiles: number,
): void {
  if (files.length >= maxFiles) return

  let entries: string[]
  try {
    entries = readdirSync(dir)
  } catch {
    return
  }

  for (const entry of entries) {
    if (files.length >= maxFiles) return
    if (IGNORE_DIRS.has(entry)) continue

    const fullPath = join(dir, entry)
    let stat
    try {
      stat = statSync(fullPath)
    } catch {
      continue
    }

    if (stat.isDirectory()) {
      walkDir(fullPath, baseDir, files, repoName, maxFiles)
    } else if (stat.isFile() && SCAN_EXTENSIONS.has(extname(entry))) {
      try {
        const raw = readFileSync(fullPath, 'utf-8')
        const truncated = raw.length > MAX_FILE_SIZE
        files.push({
          repo: repoName,
          path: relative(baseDir, fullPath),
          content: truncated ? raw.slice(0, MAX_FILE_SIZE) : raw,
          truncated,
        })
      } catch {
        // skip unreadable files
      }
    }
  }
}

export function scanRepoRoot(repoName: string, scanRoot: string): RepoScanResult {
  const config = getRepoConfig(repoName)

  if (!config) {
    return {
      repo: repoName,
      root: scanRoot,
      files: [],
      error: `Repo "${repoName}" not found in registry. Configure it via REPO_PATH_${repoName.toUpperCase()} env var or REPO_REGISTRY JSON.`,
    }
  }

  try {
    const repoPath = resolveRepoPath(config)
    const targetDir = join(repoPath, scanRoot)

    if (!existsSync(targetDir)) {
      return {
        repo: repoName,
        root: scanRoot,
        files: [],
        error: `Path "${scanRoot}" does not exist in repo "${repoName}" (${repoPath})`,
      }
    }

    const files: ScannedFile[] = []
    walkDir(targetDir, repoPath, files, repoName, MAX_FILES_PER_ROOT)

    return { repo: repoName, root: scanRoot, files }
  } catch (err) {
    return {
      repo: repoName,
      root: scanRoot,
      files: [],
      error: err instanceof Error ? err.message : String(err),
    }
  }
}

export interface MultiRepoScanInput {
  repo: string
  scanRoots: string[]
}

export function scanMultipleRepos(inputs: MultiRepoScanInput[]): RepoScanResult[] {
  const results: RepoScanResult[] = []

  for (const input of inputs) {
    for (const root of input.scanRoots) {
      results.push(scanRepoRoot(input.repo, root))
    }
  }

  return results
}

export function formatScanResultsForPrompt(results: RepoScanResult[]): string {
  const sections: string[] = []

  for (const result of results) {
    if (result.error) {
      sections.push(`### [${result.repo}] ${result.root} — ERROR\n${result.error}`)
      continue
    }

    if (result.files.length === 0) {
      sections.push(`### [${result.repo}] ${result.root} — empty (no matching files)`)
      continue
    }

    const fileEntries = result.files.map(f => {
      const header = `#### ${f.repo}/${f.path}${f.truncated ? ' (truncated)' : ''}`
      return `${header}\n\`\`\`\n${f.content}\n\`\`\``
    })

    sections.push(
      `### [${result.repo}] ${result.root} — ${result.files.length} files\n${fileEntries.join('\n\n')}`,
    )
  }

  return sections.join('\n\n')
}
