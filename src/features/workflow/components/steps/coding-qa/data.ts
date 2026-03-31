'use client'

import {
  Code2,
  Diff,
  Pencil,
  TestTube,
} from 'lucide-react'
import type {
  CodingPhaseOption,
  CodingTask,
  QAResultItem,
} from './types'

export const PHASES: CodingPhaseOption[] = [
  { id: 'design', label: 'Design', icon: Pencil },
  { id: 'diff-preview', label: 'Diff Preview', icon: Diff },
  { id: 'coding', label: 'Coding', icon: Code2 },
  { id: 'qa-review', label: 'QA Review', icon: TestTube },
]

export const MOCK_TASKS: CodingTask[] = [
  { id: 'CT-001', title: '创建 CreateOrder 页面骨架', status: 'pending' },
  { id: 'CT-002', title: '实现订单表单校验逻辑', status: 'pending' },
  { id: 'CT-003', title: '对接 POST /api/v2/orders', status: 'pending' },
  { id: 'CT-005', title: '实现 PaymentCountdown 组件', status: 'pending' },
]

export const MOCK_DESIGN_PLAN = `## 修改方案: CT-001 创建 CreateOrder 页面骨架

### 核心方案描述
创建订单页面采用多步表单模式（Stepper Form），分为：
1. 基本信息填写（商品选择、数量）
2. 收货地址确认
3. 支付方式选择
4. 订单确认与提交

### 技术选型
- 表单管理：React Hook Form + Zod 校验
- 状态管理：组件内 useState，不引入全局状态
- 路由：/orders/create，使用 Next.js App Router

### 组件结构
\`\`\`
CreateOrder/
├── page.tsx              (入口，Stepper 容器)
├── StepBasicInfo.tsx     (基本信息表单)
├── StepAddress.tsx       (地址选择)
├── StepPayment.tsx       (支付方式)
└── StepConfirm.tsx       (确认提交)
\`\`\``

export const MOCK_DIFF = `--- a/src/pages/orders/CreateOrder.tsx
+++ b/src/pages/orders/CreateOrder.tsx
@@ -0,0 +1,48 @@
+'use client'
+
+import React, { useState } from 'react'
+import { StepBasicInfo } from './StepBasicInfo'
+import { StepAddress } from './StepAddress'
+import { StepPayment } from './StepPayment'
+import { StepConfirm } from './StepConfirm'
+
+const STEPS = ['基本信息', '收货地址', '支付方式', '确认提交']
+
+export default function CreateOrder() {
+  const [currentStep, setCurrentStep] = useState(0)
+  const [formData, setFormData] = useState({
+    items: [],
+    address: null,
+    paymentMethod: '',
+  })
+
+  const handleNext = () => {
+    if (currentStep < STEPS.length - 1) {
+      setCurrentStep(prev => prev + 1)
+    }
+  }
+
+  const handlePrev = () => {
+    if (currentStep > 0) {
+      setCurrentStep(prev => prev - 1)
+    }
+  }
+
+  const renderStep = () => {
+    switch (currentStep) {
+      case 0: return <StepBasicInfo data={formData} onChange={setFormData} />
+      case 1: return <StepAddress data={formData} onChange={setFormData} />
+      case 2: return <StepPayment data={formData} onChange={setFormData} />
+      case 3: return <StepConfirm data={formData} onSubmit={handleSubmit} />
+    }
+  }
+
+  const handleSubmit = async () => {
+    // Submit order logic
+  }
+
+  return (
+    <div className="max-w-2xl mx-auto p-6">
+      <h1 className="text-2xl font-bold mb-6">创建订单</h1>
+      {renderStep()}
+    </div>
+  )
+}`

export const MOCK_QA_RESULTS: QAResultItem[] = [
  { id: 'TC-001', name: '创建订单 - 正常流程', url: 'https://qa.example.com/case/001', status: 'pass', detail: '所有步骤正常通过，订单创建成功' },
  { id: 'TC-002', name: '创建订单 - 必填校验', url: 'https://qa.example.com/case/002', status: 'pass', detail: '空字段提交时正确显示校验错误' },
  { id: 'TC-003', name: '支付超时倒计时', url: 'https://qa.example.com/case/003', status: 'fail', detail: '倒计时在 Tab 切换后暂停，未持续计时' },
  { id: 'TC-004', name: '订单列表筛选', url: 'https://qa.example.com/case/004', status: 'pass', detail: '多维度筛选结果正确' },
  { id: 'TC-005', name: '批量操作上限', url: 'https://qa.example.com/case/005', status: 'pass', detail: '超过 100 条时正确提示限制' },
]
