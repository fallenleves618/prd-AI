'use client'

import {
  AlertTriangle,
  ClipboardCheck,
  Cpu,
  FileCode,
  FolderTree,
  Globe,
  Plug,
  TestTube,
} from 'lucide-react'
import type {
  ChangeItem,
  ChecklistItem,
  RegressionMatrixItem,
  TDFileItem,
  TDTabConfig,
} from './types'

export const TD_TABS: TDTabConfig[] = [
  { id: 'scope', label: '范围速览', icon: Globe },
  { id: 'files', label: '改动文件', icon: FolderTree },
  { id: 'changes', label: '具体方案', icon: FileCode },
  { id: 'types', label: '类型/常量', icon: Cpu },
  { id: 'api', label: 'BE 接口', icon: Plug },
  { id: 'regression', label: '回归矩阵', icon: TestTube },
  { id: 'risks', label: 'TD Risk', icon: AlertTriangle },
  { id: 'checklist', label: '上线 Checklist', icon: ClipboardCheck },
]

export const MOCK_FILES: TDFileItem[] = [
  { id: 1, path: 'src/pages/contract@SG/index.tsx', region: '@SG', product: 'SPL', action: '新增', desc: 'SG 合同签署页面' },
  { id: 2, path: 'src/pages/otp@SG/index.tsx', region: '@SG', product: 'SPL', action: '新增', desc: 'SG PIN 验证页面' },
  { id: 3, path: 'src/container/flowManager/steps/pinVerify.ts', region: '全地区', product: 'SPL', action: '新增', desc: 'PIN_VERIFY 状态机 Step' },
  { id: 4, path: 'src/container/flowManager/guards/pinGuard.ts', region: '@SG/@MX', product: 'SPL', action: '新增', desc: 'PIN 验证 Guard 逻辑' },
  { id: 5, path: 'src/services/apis/sg.ts', region: '@SG', product: 'SPL', action: '新增', desc: 'SG API 服务函数' },
  { id: 6, path: 'src/container/userInfo/checkUserPermission/index.ts', region: '@SG/@MX', product: 'SPL', action: '修改', desc: '新增 SG/MX 权限分支' },
  { id: 7, path: 'client/src/config/types/contract.ts', region: '全地区', product: 'Admin', action: '修改', desc: '新增 ContractType 枚举' },
  { id: 8, path: 'src/pages/sellerloan/sg/contract/index.tsx', region: '@SG', product: 'SCL', action: '新增', desc: 'PC 端合同签署页' },
]

export const MOCK_CHANGES: ChangeItem[] = [
  {
    id: 'chg-1',
    file: 'src/container/flowManager/steps/index.ts',
    region: '@SG/@MX SPL',
    nature: '修改现有逻辑',
    before: `// src/container/flowManager/steps/index.ts (L42-L58)
export const FLOW_STEPS: Record<Region, StepConfig[]> = {
  ID: [LANDING, KYC, CONTRACT, RESULT],
  MY: [LANDING, KYC, CONTRACT, RESULT],
  BR: [LANDING, KYC, CONTRACT, RESULT],
  // ... 其他地区
}`,
    after: `// src/container/flowManager/steps/index.ts (L42-L62)
import { PIN_VERIFY } from './pinVerify'  // 新增

export const FLOW_STEPS: Record<Region, StepConfig[]> = {
  ID: [LANDING, KYC, CONTRACT, RESULT],
  MY: [LANDING, KYC, CONTRACT, RESULT],
  BR: [LANDING, KYC, CONTRACT, RESULT],
  SG: [LANDING, KYC, PIN_VERIFY, CONTRACT, RESULT],  // 新增 SG，含 PIN
  MX: [LANDING, KYC, PIN_VERIFY, CONTRACT, RESULT],  // 新增 MX，含 PIN
}`,
    notes: '新增 SG/MX 地区的激活流程配置，PIN_VERIFY step 插入在 KYC 和 CONTRACT 之间',
  },
  {
    id: 'chg-2',
    file: 'src/services/apis/sg.ts',
    region: '@SG SPL',
    nature: '新增文件',
    before: `// (新文件，无原始内容)`,
    after: `// src/services/apis/sg.ts
import { request } from '@/utils/request'

export const verifyPin = (pin: string) =>
  request.post('/api/v2/security/pin-verify', { pin })

export const getPinStatus = () =>
  request.get<{ has_pin: boolean; pin_type: string }>(
    '/api/v2/user/pin-status'
  )`,
    notes: '新增 @SG 地区的 PIN 验证 API 服务函数，遵循现有 API 文件命名规范',
  },
  {
    id: 'chg-3',
    file: 'src/container/userInfo/checkUserPermission/index.ts',
    region: '@SG/@MX',
    nature: '修改现有逻辑',
    before: `// checkUserPermission/index.ts (L88-L95)
const getRegionPermissions = (region: Region) => {
  switch (region) {
    case 'ID': return ID_PERMISSIONS
    case 'MY': return MY_PERMISSIONS
    case 'BR': return BR_PERMISSIONS
    default: return DEFAULT_PERMISSIONS
  }
}`,
    after: `// checkUserPermission/index.ts (L88-L99)
const getRegionPermissions = (region: Region) => {
  switch (region) {
    case 'ID': return ID_PERMISSIONS
    case 'MY': return MY_PERMISSIONS
    case 'BR': return BR_PERMISSIONS
    case 'SG': return SG_PERMISSIONS  // 新增
    case 'MX': return MX_PERMISSIONS  // 新增
    default: return DEFAULT_PERMISSIONS
  }
}`,
    notes: '在权限控制层新增 SG/MX 分支，SG_PERMISSIONS 和 MX_PERMISSIONS 需单独定义',
  },
]

export const MOCK_REGRESSION_MATRIX: RegressionMatrixItem[] = [
  { priority: 'P0', region: '@SG', product: 'SPL', scenario: '新用户 → KYC → PIN 设置 → 合同签署 → 完成', expected: '全流程通过', note: '核心新功能' },
  { priority: 'P0', region: '@SG', product: 'SPL', scenario: '已有 PIN 用户 → 跳过 PIN 设置', expected: '直接进入合同页', note: '分支逻辑' },
  { priority: 'P0', region: '@MX', product: 'SPL', scenario: '新用户全流程', expected: '全流程通过', note: '新地区' },
  { priority: 'P0', region: '@SG', product: 'SPL', scenario: 'PIN 验证失败重试', expected: '展示错误提示，允许重试', note: '异常路径' },
  { priority: 'P1', region: '@ID', product: 'SPL', scenario: '现有激活流程回归', expected: '不受 PIN_VERIFY 影响', note: '回归' },
  { priority: 'P1', region: '@MY', product: 'SPL', scenario: '现有激活流程回归', expected: '不受 PIN_VERIFY 影响', note: '回归' },
  { priority: 'P1', region: '@BR', product: 'SPL', scenario: '现有激活流程回归', expected: '不受影响', note: '回归' },
  { priority: 'P1', region: '@SG', product: 'SCL', scenario: 'PC 端合同签署页', expected: '正常签署', note: '新页面' },
]

export const MOCK_CHECKLIST: ChecklistItem[] = [
  { item: 'FE 代码改动 CR 通过', scope: '全地区', status: false, owner: '—' },
  { item: 'BE 接口变更上线', scope: '@SG/@MX', status: false, owner: 'UC BE' },
  { item: 'Admin 合同模板配置', scope: '@SG/@MX', status: false, owner: '运营' },
  { item: 'QA 验证（P0 用例全部通过）', scope: '@SG/@MX', status: false, owner: 'QA' },
  { item: 'TD Risk 全部关闭', scope: '—', status: false, owner: '—' },
  { item: 'Seller Center PC 同步验证', scope: '@SG', status: false, owner: 'UC FE' },
]
