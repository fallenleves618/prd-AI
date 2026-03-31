import { NextResponse } from 'next/server'

const mockWorkflowRuns = [
  {
    id: 'wf-demo-001',
    name: 'PRD Review Demo',
    status: 'draft',
    currentStep: 'prd-review',
  },
]

export async function GET() {
  return NextResponse.json({
    items: mockWorkflowRuns,
  })
}

export async function POST() {
  return NextResponse.json(
    {
      message: 'Workflow creation endpoint scaffolded. Persist to DB and enqueue agent jobs here.',
    },
    { status: 202 }
  )
}
