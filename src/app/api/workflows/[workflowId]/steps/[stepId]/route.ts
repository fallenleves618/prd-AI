import { NextRequest, NextResponse } from 'next/server'
import { runPrdReviewAnalysis } from '@/server/workflows/prd-review/service'

interface RouteContext {
  params: Promise<{
    workflowId: string
    stepId: string
  }>
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { workflowId, stepId } = await context.params
  const body = await request.json().catch(() => null)

  if (stepId === 'prd-review' && body?.action === 'analyze') {
    if (!body?.prdUrl || !body?.skillId) {
      return NextResponse.json(
        { message: '`prdUrl` and `skillId` are required for PRD review analysis.' },
        { status: 400 }
      )
    }

    try {
      const result = await runPrdReviewAnalysis({
        workflowId,
        stepId,
        prdUrl: body.prdUrl,
        figmaUrl: body.figmaUrl,
        jiraTicket: body.jiraTicket,
        relatedDocs: body.relatedDocs,
        repoContext: body.repoContext,
        skillId: body.skillId,
      })

      return NextResponse.json(
        { accepted: true, action: 'analyze', result },
        { status: 200 }
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      console.error('[prd-review] Analysis failed:', message)
      return NextResponse.json(
        { accepted: false, error: message },
        { status: 500 }
      )
    }
  }

  return NextResponse.json(
    {
      workflowId,
      stepId,
      accepted: true,
      payload: body,
      message: 'Step execution endpoint scaffolded.',
    },
    { status: 202 }
  )
}
