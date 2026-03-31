import type { RepoConfig } from './types'

/**
 * Repo registry loaded from REPO_REGISTRY env var (JSON) or hardcoded defaults.
 *
 * env format (REPO_REGISTRY):
 * [
 *   { "name": "activation_h5", "source": "local", "localPath": "/Users/x/repos/activation_h5" },
 *   { "name": "user_center_admin", "source": "gitlab", "remoteUrl": "https://git.garena.com/user-center/user_center_admin.git", "branch": "master", "tokenEnv": "GITLAB_TOKEN" }
 * ]
 */

const DEFAULT_REPOS: RepoConfig[] = [
  {
    name: 'activation_h5',
    source: 'local',
    localPath: process.env.REPO_PATH_ACTIVATION_H5 || undefined,
  },
  {
    name: 'user_center_admin',
    source: 'local',
    localPath: process.env.REPO_PATH_USER_CENTER_ADMIN || undefined,
  },
  {
    name: 'promotion_loan',
    source: 'local',
    localPath: process.env.REPO_PATH_PROMOTION_LOAN || undefined,
  },
  {
    name: 'seller_center',
    source: 'local',
    localPath: process.env.REPO_PATH_SELLER_CENTER || undefined,
  },
]

let cachedRegistry: RepoConfig[] | null = null

export function loadRepoRegistry(): RepoConfig[] {
  if (cachedRegistry) return cachedRegistry

  const envJson = process.env.REPO_REGISTRY
  if (envJson) {
    try {
      cachedRegistry = JSON.parse(envJson) as RepoConfig[]
      return cachedRegistry
    } catch {
      console.warn('[repo-registry] Failed to parse REPO_REGISTRY env, using defaults')
    }
  }

  cachedRegistry = DEFAULT_REPOS.filter(r => r.localPath || r.remoteUrl)
  return cachedRegistry
}

export function getRepoConfig(repoName: string): RepoConfig | undefined {
  return loadRepoRegistry().find(r => r.name === repoName)
}

export function listConfiguredRepos(): string[] {
  return loadRepoRegistry().map(r => r.name)
}
