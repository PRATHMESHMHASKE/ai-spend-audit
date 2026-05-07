import { AuditFormState, ToolEntry } from '@/types/audit'

export interface ToolRecommendation {
  toolId: string
  toolName: string
  currentPlan: string
  currentSpend: number
  seats: number
  recommendedAction: 'downgrade' | 'switch' | 'keep' | 'optimize-seats'
  recommendedPlan?: string
  recommendedTool?: string
  projectedSpend: number
  monthlySavings: number
  annualSavings: number
  reason: string
  severity: 'high' | 'medium' | 'low' | 'optimal'
}

export interface AuditResult {
  recommendations: ToolRecommendation[]
  totalMonthlySpend: number
  totalProjectedSpend: number
  totalMonthlySavings: number
  totalAnnualSavings: number
  overallVerdict: 'overspending' | 'moderate' | 'optimal'
  useCase: string
  teamSize: number
}

// ─── Pricing as of May 2026 ───────────────────────────────
// Sources in PRICING_DATA.md
const PRICING = {
  cursor: { hobby: 0, pro: 20, business: 40 },
  copilot: { individual: 10, business: 19, enterprise: 39 },
  claude: { free: 0, pro: 20, max: 100, team: 25 },
  chatgpt: { free: 0, plus: 20, team: 25 },
  gemini: { free: 0, pro: 19.99, ultra: 249.99 },
  windsurf: { free: 0, pro: 15, teams: 35 },
}

// ─── Per-tool audit logic ─────────────────────────────────

function auditCursor(entry: ToolEntry, teamSize: number, useCase: string): ToolRecommendation {
  const base = {
    toolId: 'cursor',
    toolName: 'Cursor',
    currentPlan: entry.plan,
    currentSpend: entry.monthlySpend,
    seats: entry.seats,
  }

  const expectedBusiness = entry.seats * PRICING.cursor.business
  const expectedPro = entry.seats * PRICING.cursor.pro

  // Business plan for 1-2 coders is overkill
  if (entry.plan === 'Business' && entry.seats <= 2 && useCase === 'coding') {
    return {
      ...base,
      recommendedAction: 'downgrade',
      recommendedPlan: 'Pro',
      projectedSpend: expectedPro,
      monthlySavings: entry.monthlySpend - expectedPro,
      annualSavings: (entry.monthlySpend - expectedPro) * 12,
      reason: `Business plan adds admin controls you don't need with ${entry.seats} seat(s). Pro gives full AI at half the price.`,
      severity: 'high',
    }
  }

  // Non-coders paying for Cursor
  if (useCase !== 'coding' && useCase !== 'mixed' && entry.monthlySpend > 0) {
    return {
      ...base,
      recommendedAction: 'switch',
      recommendedTool: 'Claude Pro',
      projectedSpend: PRICING.claude.pro * entry.seats,
      monthlySavings: entry.monthlySpend - PRICING.claude.pro * entry.seats,
      annualSavings: (entry.monthlySpend - PRICING.claude.pro * entry.seats) * 12,
      reason: `Cursor is an IDE-first tool. For ${useCase}, Claude Pro gives better value with broader capability.`,
      severity: 'medium',
    }
  }

  // Overpaying vs expected price
  if (entry.monthlySpend > expectedBusiness * 1.1) {
    return {
      ...base,
      recommendedAction: 'optimize-seats',
      projectedSpend: expectedBusiness,
      monthlySavings: entry.monthlySpend - expectedBusiness,
      annualSavings: (entry.monthlySpend - expectedBusiness) * 12,
      reason: `You're paying $${entry.monthlySpend} but ${entry.seats} Business seats should cost $${expectedBusiness}. Verify seat count with your team.`,
      severity: 'medium',
    }
  }

  return {
    ...base,
    recommendedAction: 'keep',
    projectedSpend: entry.monthlySpend,
    monthlySavings: 0,
    annualSavings: 0,
    reason: 'Plan is well-matched to your team size and use case.',
    severity: 'optimal',
  }
}

function auditCopilot(entry: ToolEntry, teamSize: number, useCase: string): ToolRecommendation {
  const base = {
    toolId: 'copilot',
    toolName: 'GitHub Copilot',
    currentPlan: entry.plan,
    currentSpend: entry.monthlySpend,
    seats: entry.seats,
  }

  // Non-coding teams
  if (useCase !== 'coding' && useCase !== 'mixed') {
    return {
      ...base,
      recommendedAction: 'switch',
      recommendedTool: 'Claude Pro',
      projectedSpend: PRICING.claude.pro,
      monthlySavings: entry.monthlySpend - PRICING.claude.pro,
      annualSavings: (entry.monthlySpend - PRICING.claude.pro) * 12,
      reason: `Copilot is built for code completion. Your primary use case is ${useCase} — Claude or ChatGPT will serve you better at lower cost.`,
      severity: 'high',
    }
  }

  // Enterprise for small teams
  if (entry.plan === 'Enterprise' && entry.seats < 10) {
    const businessCost = entry.seats * PRICING.copilot.business
    return {
      ...base,
      recommendedAction: 'downgrade',
      recommendedPlan: 'Business',
      projectedSpend: businessCost,
      monthlySavings: entry.monthlySpend - businessCost,
      annualSavings: (entry.monthlySpend - businessCost) * 12,
      reason: `Enterprise adds policy controls designed for 10+ seat orgs. Business plan covers your ${entry.seats} devs at $${PRICING.copilot.business}/seat.`,
      severity: 'high',
    }
  }

  // Copilot + Cursor overlap (both IDE tools)
  return {
    ...base,
    recommendedAction: 'keep',
    projectedSpend: entry.monthlySpend,
    monthlySavings: 0,
    annualSavings: 0,
    reason: 'Spend is appropriate for team size and coding use case.',
    severity: 'optimal',
  }
}

function auditClaude(entry: ToolEntry, teamSize: number, useCase: string): ToolRecommendation {
  const base = {
    toolId: 'claude',
    toolName: 'Claude',
    currentPlan: entry.plan,
    currentSpend: entry.monthlySpend,
    seats: entry.seats,
  }

  // Max plan for non-power users
  if (entry.plan === 'Max' && entry.seats <= 2) {
    return {
      ...base,
      recommendedAction: 'downgrade',
      recommendedPlan: 'Pro',
      projectedSpend: PRICING.claude.pro * entry.seats,
      monthlySavings: entry.monthlySpend - PRICING.claude.pro * entry.seats,
      annualSavings: (entry.monthlySpend - PRICING.claude.pro * entry.seats) * 12,
      reason: `Max is for extremely heavy users (researchers, daily power users hitting limits). Pro includes 5× more usage than most teams need.`,
      severity: 'high',
    }
  }

  // Team plan cheaper than individual Pros
  if (entry.plan === 'Pro' && entry.seats >= 3) {
    const teamCost = entry.seats * PRICING.claude.team
    const proCost = entry.seats * PRICING.claude.pro
    if (teamCost < proCost) {
      return {
        ...base,
        recommendedAction: 'downgrade',
        recommendedPlan: 'Team',
        projectedSpend: teamCost,
        monthlySavings: proCost - teamCost,
        annualSavings: (proCost - teamCost) * 12,
        reason: `Team plan ($${PRICING.claude.team}/seat) is cheaper than ${entry.seats}× Pro ($${PRICING.claude.pro}/seat) and adds shared workspace + admin.`,
        severity: 'medium',
      }
    }
  }

  return {
    ...base,
    recommendedAction: 'keep',
    projectedSpend: entry.monthlySpend,
    monthlySavings: 0,
    annualSavings: 0,
    reason: 'Plan fits your team size and usage pattern.',
    severity: 'optimal',
  }
}

function auditChatGPT(entry: ToolEntry, teamSize: number, useCase: string): ToolRecommendation {
  const base = {
    toolId: 'chatgpt',
    toolName: 'ChatGPT',
    currentPlan: entry.plan,
    currentSpend: entry.monthlySpend,
    seats: entry.seats,
  }

  // Plus × multiple seats — Team is cheaper
  if (entry.plan === 'Plus' && entry.seats >= 2) {
    const teamCost = entry.seats * PRICING.chatgpt.team
    const plusCost = entry.seats * PRICING.chatgpt.plus
    if (teamCost <= plusCost) {
      return {
        ...base,
        recommendedAction: 'downgrade',
        recommendedPlan: 'Team',
        projectedSpend: teamCost,
        monthlySavings: plusCost - teamCost,
        annualSavings: (plusCost - teamCost) * 12,
        reason: `${entry.seats}× Plus = $${plusCost}/mo. Team plan = $${teamCost}/mo with shared workspace and higher limits.`,
        severity: entry.seats >= 3 ? 'high' : 'medium',
      }
    }
  }

  // Coding use case — Cursor is better
  if (useCase === 'coding' && entry.plan !== 'API Direct') {
    return {
      ...base,
      recommendedAction: 'switch',
      recommendedTool: 'Cursor Pro',
      projectedSpend: PRICING.cursor.pro * entry.seats,
      monthlySavings: entry.monthlySpend - PRICING.cursor.pro * entry.seats,
      annualSavings: (entry.monthlySpend - PRICING.cursor.pro * entry.seats) * 12,
      reason: `For coding, Cursor Pro offers inline code generation, tab completion, and codebase context at $${PRICING.cursor.pro}/seat — purpose-built vs ChatGPT's general UI.`,
      severity: 'medium',
    }
  }

  return {
    ...base,
    recommendedAction: 'keep',
    projectedSpend: entry.monthlySpend,
    monthlySavings: 0,
    annualSavings: 0,
    reason: 'Spend is reasonable for current plan and use case.',
    severity: 'optimal',
  }
}

function auditGemini(entry: ToolEntry, teamSize: number, useCase: string): ToolRecommendation {
  const base = {
    toolId: 'gemini',
    toolName: 'Gemini',
    currentPlan: entry.plan,
    currentSpend: entry.monthlySpend,
    seats: entry.seats,
  }

  // Ultra is extremely expensive — most teams don't need it
  if (entry.plan === 'Ultra') {
    return {
      ...base,
      recommendedAction: 'downgrade',
      recommendedPlan: 'Pro',
      projectedSpend: PRICING.gemini.pro * entry.seats,
      monthlySavings: entry.monthlySpend - PRICING.gemini.pro * entry.seats,
      annualSavings: (entry.monthlySpend - PRICING.gemini.pro * entry.seats) * 12,
      reason: `Gemini Ultra at $249.99/seat is rarely justified. Pro handles most tasks at $19.99/seat — 12× cheaper.`,
      severity: 'high',
    }
  }

  return {
    ...base,
    recommendedAction: 'keep',
    projectedSpend: entry.monthlySpend,
    monthlySavings: 0,
    annualSavings: 0,
    reason: 'Gemini Pro is reasonably priced for current usage.',
    severity: 'optimal',
  }
}

function auditWindsurf(entry: ToolEntry, teamSize: number, useCase: string): ToolRecommendation {
  const base = {
    toolId: 'windsurf',
    toolName: 'Windsurf',
    currentPlan: entry.plan,
    currentSpend: entry.monthlySpend,
    seats: entry.seats,
  }

  // Non-coders paying for Windsurf
  if (useCase !== 'coding' && useCase !== 'mixed') {
    return {
      ...base,
      recommendedAction: 'switch',
      recommendedTool: 'Claude Pro',
      projectedSpend: PRICING.claude.pro,
      monthlySavings: entry.monthlySpend - PRICING.claude.pro,
      annualSavings: (entry.monthlySpend - PRICING.claude.pro) * 12,
      reason: `Windsurf is an AI code editor. For ${useCase} tasks, Claude Pro at $20/mo is more capable and cost-effective.`,
      severity: 'high',
    }
  }

  // Windsurf + Cursor overlap warning
  return {
    ...base,
    recommendedAction: 'keep',
    projectedSpend: entry.monthlySpend,
    monthlySavings: 0,
    annualSavings: 0,
    reason: 'Spend aligns with coding use case.',
    severity: 'optimal',
  }
}

function auditAPITool(
  entry: ToolEntry,
  toolId: string,
  toolName: string
): ToolRecommendation {
  const base = {
    toolId,
    toolName,
    currentPlan: entry.plan,
    currentSpend: entry.monthlySpend,
    seats: entry.seats,
  }

  // Very high API spend — credits could help
  if (entry.monthlySpend > 500) {
    return {
      ...base,
      recommendedAction: 'optimize-seats',
      projectedSpend: entry.monthlySpend * 0.75,
      monthlySavings: entry.monthlySpend * 0.25,
      annualSavings: entry.monthlySpend * 0.25 * 12,
      reason: `At $${entry.monthlySpend}/mo you qualify for committed-use discounts or credits that typically cut API costs 20–30%.`,
      severity: 'high',
    }
  }

  if (entry.monthlySpend > 200) {
    return {
      ...base,
      recommendedAction: 'optimize-seats',
      projectedSpend: entry.monthlySpend * 0.85,
      monthlySavings: entry.monthlySpend * 0.15,
      annualSavings: entry.monthlySpend * 0.15 * 12,
      reason: `Review model selection — switching some calls to a smaller/cheaper model (e.g. Haiku vs Sonnet) often cuts spend 15–20% with no quality loss for simple tasks.`,
      severity: 'medium',
    }
  }

  return {
    ...base,
    recommendedAction: 'keep',
    projectedSpend: entry.monthlySpend,
    monthlySavings: 0,
    annualSavings: 0,
    reason: 'API spend is within efficient range for your usage.',
    severity: 'optimal',
  }
}

// ─── Overlap detection ────────────────────────────────────

function detectOverlaps(
  entries: Record<string, ToolEntry>,
  recs: ToolRecommendation[]
): ToolRecommendation[] {
  const active = Object.values(entries).filter(t => t.active)
  const hasIDETool = active.some(t => ['cursor', 'windsurf'].includes(t.toolId))
  const hasBothIDEs =
    active.some(t => t.toolId === 'cursor' && t.active) &&
    active.some(t => t.toolId === 'windsurf' && t.active)

  if (hasBothIDEs) {
    return recs.map(r => {
      if (r.toolId === 'windsurf' && r.severity === 'optimal') {
        const windsurfSpend = entries['windsurf']?.monthlySpend ?? 0
        return {
          ...r,
          recommendedAction: 'switch' as const,
          recommendedTool: 'Cursor (consolidate)',
          projectedSpend: 0,
          monthlySavings: windsurfSpend,
          annualSavings: windsurfSpend * 12,
          reason: 'You are paying for both Cursor and Windsurf — two overlapping AI code editors. Pick one; Cursor has broader plugin ecosystem.',
          severity: 'high' as const,
        }
      }
      return r
    })
  }

  return recs
}

// ─── Main export ──────────────────────────────────────────

export function runAudit(formState: AuditFormState): AuditResult {
  const { tools, teamSize, useCase } = formState
  const activeTools = Object.values(tools).filter(t => t.active)

  const recommendations: ToolRecommendation[] = activeTools.map(entry => {
    switch (entry.toolId) {
      case 'cursor':       return auditCursor(entry, teamSize, useCase)
      case 'copilot':      return auditCopilot(entry, teamSize, useCase)
      case 'claude':       return auditClaude(entry, teamSize, useCase)
      case 'chatgpt':      return auditChatGPT(entry, teamSize, useCase)
      case 'gemini':       return auditGemini(entry, teamSize, useCase)
      case 'windsurf':     return auditWindsurf(entry, teamSize, useCase)
      case 'anthropic_api': return auditAPITool(entry, 'anthropic_api', 'Anthropic API')
      case 'openai_api':   return auditAPITool(entry, 'openai_api', 'OpenAI API')
      default:             return auditAPITool(entry, entry.toolId, entry.toolId)
    }
  })

  const finalRecs = detectOverlaps(tools, recommendations)

  const totalMonthlySpend = activeTools.reduce((s, t) => s + t.monthlySpend, 0)
  const totalProjectedSpend = finalRecs.reduce((s, r) => s + r.projectedSpend, 0)
  const totalMonthlySavings = totalMonthlySpend - totalProjectedSpend
  const totalAnnualSavings = totalMonthlySavings * 12

  const savingsRatio = totalMonthlySpend > 0 ? totalMonthlySavings / totalMonthlySpend : 0
  const overallVerdict =
    savingsRatio > 0.25 ? 'overspending' :
    savingsRatio > 0.1  ? 'moderate'     : 'optimal'

  return {
    recommendations: finalRecs,
    totalMonthlySpend,
    totalProjectedSpend,
    totalMonthlySavings,
    totalAnnualSavings,
    overallVerdict,
    useCase,
    teamSize,
  }
}