export type RepoSourceType = 'local' | 'gitlab' | 'github'

export interface RepoConfig {
  name: string
  source: RepoSourceType
  localPath?: string
  remoteUrl?: string
  branch?: string
  /** env var name that holds the access token, e.g. "GITLAB_TOKEN_UC" */
  tokenEnv?: string
}

export interface ScannedFile {
  repo: string
  path: string
  content: string
  /** truncated = full file too large, only partial content included */
  truncated: boolean
}

export interface RepoScanResult {
  repo: string
  root: string
  files: ScannedFile[]
  error?: string
}
