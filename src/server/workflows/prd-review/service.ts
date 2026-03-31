import OpenAI from 'openai'
import { fetchConfluencePage } from '@/server/confluence/client'
import { loadPrdReviewSkill } from '@/server/skills/skill-registry'
import type { PrdReviewSkill } from '@/server/skills/types'
import { scanMultipleRepos, formatScanResultsForPrompt } from '@/server/repos/scanner'
import { listConfiguredRepos } from '@/server/repos/registry'
import type {
  AnalyzePrdReviewInput,
  ConfluenceDocument,
  LLMAnalysisOutput,
  PrdReviewAnalysisResult,
} from './types'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
})

function buildRepoScanInputs(skill: PrdReviewSkill) {
  if (skill.repoScans?.length) {
    return skill.repoScans.map(rs => ({
      repo: rs.repo,
      scanRoots: rs.scanRoots,
    }))
  }

  return [{ repo: skill.repo, scanRoots: skill.scanRoots }]
}

function buildSystemPrompt(skill: PrdReviewSkill, codeContext: string): string {
  const repoList = skill.repoScans?.length
    ? skill.repoScans.map(rs => rs.repo).join(', ')
    : skill.repo

  return `你是一个专业的 PRD（产品需求文档）评审 AI 助手。
你负责分析以下仓库的 PRD 文档：${repoList}（${skill.team} 团队）。

## 你的职责边界
**Own（自己负责）**: ${skill.responsibilities.own.join('、')}
**Co-own（协作负责）**: ${skill.responsibilities.coOwn.join('、')}
**不负责**: ${skill.responsibilities.notOwn.join('、')}

## 必须检查的代码模块（多仓库）
${skill.moduleRules.map(r => `- **[${r.repo ?? skill.repo}] ${r.name}**: 关键词 [${r.match.join(', ')}], 路径 [${r.paths.join(', ')}]`).join('\n')}

## 必须向相关方提出的问题（满足条件时）
${skill.mustRaiseQuestions.map(q => `- [${q.priority}][${q.owner}] ${q.question}\n  触发条件: ${q.condition}`).join('\n')}

## 评审维度
${skill.requiredReviewDimensions.join('、')}

${codeContext ? `## 实际代码扫描结果（以下为各仓库扫描到的文件内容）
${codeContext}` : '## 注意：未配置仓库路径，无法扫描实际代码，请仅基于 PRD 内容进行推理分析。'}

## 输出格式
请严格以 JSON 格式输出以下结构（不要包裹在 markdown 代码块中）：
{
  "sections": [
    { "heading": "章节标题", "summary": "章节摘要" }
  ],
  "impactedModules": [
    { "module": "模块名", "repo": "仓库名", "matchedKeywords": ["关键词"], "paths": ["代码路径"] }
  ],
  "boundaryQuestions": [
    { "id": "q-1", "priority": "P0", "owner": "负责人/团队", "question": "问题内容" }
  ],
  "openIssues": [
    { "id": "issue-1", "desc": "问题描述", "priority": "P0", "owner": "负责人", "source": "prd" }
  ],
  "responsibilities": [
    { "module": "功能模块", "ucFe": "UC FE 负责内容", "ucBe": "UC BE 负责内容", "other": "其他方负责内容", "otherTeam": "其他团队名" }
  ],
  "feChanges": {
    "仓库名": [
      { "path": "文件路径", "action": "create", "desc": "变更描述", "impact": "high" }
    ]
  },
  "apiChanges": [
    { "method": "POST", "path": "/api/path", "change": "新增", "fields": "字段描述", "caller": "调用方", "status": "tbd" }
  ],
  "regression": [
    { "priority": "P0", "region": "@SG", "product": "SPL", "scenario": "场景描述", "expected": "预期结果", "note": "说明" }
  ],
  "missingInfo": ["缺失信息1"],
  "phases": [
    { "id": "p1", "name": "Phase 1", "regions": ["SG"], "products": ["SPL"], "status": "current" }
  ]
}

## 分析要求
1. 基于 PRD 内容和实际代码扫描结果，分析涉及的代码模块
2. 如果扫描到了代码，请对比 PRD 描述与现有代码结构，识别需要新增或修改的文件
3. 识别 PRD 中隐含的职责模糊地带，输出 boundaryQuestions
4. 列出所有阻塞评审的 openIssues，标注优先级
5. 推导 FE 改动全景（feChanges），按仓库分组——结合实际代码目录结构
6. 提取接口变动（apiChanges），标注确认状态
7. 生成回归测试矩阵（regression）
8. 如果 PRD 涉及多期/多地区，拆分出 phases
9. 推导职责归属表（responsibilities），区分 UC FE / UC BE / 其他方`
}

function buildUserPrompt(
  pageContent: string,
  pageTitle: string,
  input: AnalyzePrdReviewInput
): string {
  let prompt = `## PRD 文档
**标题**: ${pageTitle}
**来源**: ${input.prdUrl}

**正文内容**:
${pageContent}
`

  if (input.figmaUrl) {
    prompt += `\n**Figma 设计稿**: ${input.figmaUrl}`
  }

  if (input.jiraTicket) {
    prompt += `\n**Jira Ticket**: ${input.jiraTicket}`
  }

  if (input.relatedDocs?.length) {
    prompt += `\n**关联文档**:\n${input.relatedDocs.map(d => `- ${d}`).join('\n')}`
  }

  prompt += `\n\n请根据上述 PRD 内容，结合系统提示中的职责边界、模块规则和代码扫描结果，进行完整分析并输出 JSON 结果。`
  return prompt
}

function parseAnalysisOutput(raw: string): LLMAnalysisOutput {
  const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
  const parsed = JSON.parse(cleaned)

  return {
    sections: parsed.sections ?? [],
    impactedModules: parsed.impactedModules ?? [],
    boundaryQuestions: parsed.boundaryQuestions ?? [],
    openIssues: parsed.openIssues ?? [],
    responsibilities: parsed.responsibilities ?? [],
    feChanges: parsed.feChanges ?? {},
    apiChanges: parsed.apiChanges ?? [],
    regression: parsed.regression ?? [],
    missingInfo: parsed.missingInfo ?? [],
    phases: parsed.phases ?? [],
  }
}

export async function runPrdReviewAnalysis(
  input: AnalyzePrdReviewInput
): Promise<PrdReviewAnalysisResult> {
  const skill = loadPrdReviewSkill(input.skillId)

  const confluencePage = await fetchConfluencePage(input.prdUrl)

  // Multi-repo code scan
  const scanInputs = buildRepoScanInputs(skill)
  const configuredRepos = listConfiguredRepos()
  const validScanInputs = scanInputs.filter(si => configuredRepos.includes(si.repo))

  let codeContext = ''
  if (validScanInputs.length > 0) {
    console.log(`[prd-review] Scanning ${validScanInputs.length} repos: ${validScanInputs.map(s => s.repo).join(', ')}`)
    const scanResults = scanMultipleRepos(validScanInputs)
    codeContext = formatScanResultsForPrompt(scanResults)
    const totalFiles = scanResults.reduce((sum, r) => sum + r.files.length, 0)
    console.log(`[prd-review] Scanned ${totalFiles} files across ${scanResults.length} roots`)
  } else {
    console.log('[prd-review] No repos configured for scanning, running PRD-only analysis')
  }

  const prd: ConfluenceDocument = {
    sourceUrl: input.prdUrl,
    pageId: confluencePage.pageId,
    title: confluencePage.title,
    body: confluencePage.body,
    sections: [],
    linkedDocs: [
      ...(input.figmaUrl ? [{ title: 'Figma', url: input.figmaUrl, type: 'figma' as const }] : []),
      ...(input.jiraTicket ? [{ title: input.jiraTicket, url: input.jiraTicket, type: 'jira' as const }] : []),
      ...((input.relatedDocs ?? []).map((url, i) => ({
        title: `Related Doc ${i + 1}`,
        url,
        type: 'confluence' as const,
      }))),
    ],
  }

  const systemPrompt = buildSystemPrompt(skill, codeContext)
  const userPrompt = buildUserPrompt(confluencePage.body, confluencePage.title, input)

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL ?? 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.2,
    max_tokens: 8000,
  })

  const content = completion.choices[0]?.message?.content ?? '{}'
  const analysis = parseAnalysisOutput(content)

  prd.sections = analysis.sections

  return {
    workflowId: input.workflowId,
    stepId: input.stepId,
    skill: {
      id: skill.id,
      version: skill.version,
      repo: skill.repo,
      team: skill.team,
    },
    prd,
    ownership: {
      own: skill.responsibilities.own,
      coOwn: skill.responsibilities.coOwn,
      notOwn: skill.responsibilities.notOwn,
    },
    repoScan: {
      repo: skill.repo,
      scanRoots: skill.scanRoots,
      impactedModules: analysis.impactedModules,
    },
    boundaryQuestions: analysis.boundaryQuestions.map(q => ({
      ...q,
      reason: '',
    })),
    openIssues: analysis.openIssues,
    report: {
      scope: {
        repo: skill.repo,
        team: skill.team,
        dimensions: skill.requiredReviewDimensions,
      },
      responsibilities: analysis.responsibilities,
      feChanges: analysis.feChanges,
      apiChanges: analysis.apiChanges,
      regression: analysis.regression,
      scanSummary: analysis.impactedModules,
      missingInfo: analysis.missingInfo,
      phases: analysis.phases,
    },
  }
}
