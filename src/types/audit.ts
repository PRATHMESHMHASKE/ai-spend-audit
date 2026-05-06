export type UseCase = 'coding' | 'writing' | 'data' | 'research' | 'mixed'

export type CompanyStage =
  | 'solo' | 'pre-seed' | 'seed' | 'series-a' | 'smb' | 'enterprise'

export interface ToolEntry {
  toolId: string
  plan: string
  monthlySpend: number
  seats: number
  active: boolean
}

export interface AuditFormState {
  tools: Record<string, ToolEntry>
  teamSize: number
  companyStage: CompanyStage | ''
  useCase: UseCase | ''
}

export const EMPTY_FORM: AuditFormState = {
  tools: {},
  teamSize: 1,
  companyStage: '',
  useCase: '',
}