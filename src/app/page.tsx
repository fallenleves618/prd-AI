'use client'

import AppLayout from '@/widgets/app-layout/AppLayout'
import WorkflowPortal from '@/features/workflow/components/WorkflowPortal'

export default function HomePage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">工作流 Portal</h1>
          <p className="text-sm text-muted-foreground mt-1">
            从需求理解到代码交付的全流程 AI 协作平台
          </p>
        </div>
        <WorkflowPortal />
      </div>
    </AppLayout>
  )
}
