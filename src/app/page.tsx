'use client'
import { useAuditForm } from '@/hooks/useAuditForm'
import { TOOLS } from '@/lib/tools/data'
import { UseCase } from '@/types/audit'
import { useRouter } from 'next/navigation'

const USE_CASES: { value: UseCase; label: string }[] = [
  { value: 'coding', label: '💻 Coding' },
  { value: 'writing', label: '✍️ Writing' },
  { value: 'data', label: '📊 Data' },
  { value: 'research', label: '🔬 Research' },
  { value: 'mixed', label: '🔀 Mixed' },
]

export default function Home() {
  const { form, setForm, updateTool, loaded } = useAuditForm()
  const router = useRouter()

  const totalMonthly = Object.values(form.tools)
    .filter(t => t.active)
    .reduce((sum, t) => sum + (t.monthlySpend || 0), 0)

  if (!loaded) return null

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-2xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-semibold mb-2">AI Spend Audit</h1>
          <p className="text-zinc-400 text-sm">
            Enter what you pay for AI tools. We'll find exactly where you're overspending.
          </p>
        </div>

        {/* Total bar */}
        <div className="bg-zinc-900 rounded-xl p-4 flex justify-between items-center mb-8 border border-zinc-800">
          <div>
            <p className="text-xs text-zinc-500 mb-1">Monthly spend entered</p>
            <p className="text-2xl font-semibold">${totalMonthly.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-zinc-500 mb-1">Per year</p>
            <p className="text-lg text-zinc-300">${(totalMonthly * 12).toLocaleString()}</p>
          </div>
        </div>

        {/* Team info */}
        <div className="mb-8">
          <h2 className="text-xs text-zinc-500 uppercase tracking-wider mb-3">About your team</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 mb-1 block">Team size</label>
              <input
                type="number"
                min={1}
                value={form.teamSize || ''}
                onChange={e => setForm(f => ({ ...f, teamSize: +e.target.value }))}
                placeholder="e.g. 5"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-600"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 mb-1 block">Company stage</label>
              <select
                value={form.companyStage}
                onChange={e => setForm(f => ({ ...f, companyStage: e.target.value as any }))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-600"
              >
                <option value="">Select stage...</option>
                <option value="solo">Solo / Freelancer</option>
                <option value="pre-seed">Pre-seed startup</option>
                <option value="seed">Seed startup</option>
                <option value="series-a">Series A+</option>
                <option value="smb">SMB (50–500)</option>
                <option value="enterprise">Enterprise (500+)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Use case */}
        <div className="mb-8">
          <h2 className="text-xs text-zinc-500 uppercase tracking-wider mb-3">Primary use case</h2>
          <div className="flex gap-2 flex-wrap">
            {USE_CASES.map(uc => (
              <button
                key={uc.value}
                onClick={() => setForm(f => ({ ...f, useCase: uc.value }))}
                className={`px-4 py-2 rounded-lg text-sm border transition-all ${
                  form.useCase === uc.value
                    ? 'bg-emerald-900 border-emerald-600 text-emerald-300'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                {uc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tools */}
        <div className="mb-8">
          <h2 className="text-xs text-zinc-500 uppercase tracking-wider mb-3">Your AI tools</h2>
          <div className="space-y-2">
            {TOOLS.map(tool => {
              const ts = form.tools[tool.id]
              const active = ts?.active ?? false
              return (
                <div
                  key={tool.id}
                  className={`rounded-xl border transition-all ${
                    active ? 'border-zinc-600 bg-zinc-900' : 'border-zinc-800 bg-zinc-950'
                  }`}
                >
                  {/* Tool header */}
                  <div
                    className="flex items-center gap-3 p-4 cursor-pointer"
                    onClick={() => updateTool(tool.id, { active: !active })}
                  >
                    <span className="text-xl">{tool.emoji}</span>
                    <span className="flex-1 text-sm font-medium">{tool.name}</span>
                    <span className={`text-xs ${active ? 'text-emerald-400' : 'text-zinc-600'}`}>
                      {active ? 'Active' : 'Not using'}
                    </span>
                    <div className={`w-8 h-4 rounded-full transition-colors relative ${active ? 'bg-emerald-600' : 'bg-zinc-700'}`}>
                      <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${active ? 'left-4' : 'left-0.5'}`} />
                    </div>
                  </div>

                  {/* Tool fields */}
                  {active && (
                    <div className="grid grid-cols-3 gap-3 px-4 pb-4">
                      <div>
                        <label className="text-xs text-zinc-500 mb-1 block">Plan</label>
                        <select
                          value={ts?.plan ?? ''}
                          onChange={e => updateTool(tool.id, { plan: e.target.value })}
                          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                        >
                          <option value="">Select...</option>
                          {tool.plans.map(p => (
                            <option key={p.label} value={p.label}>{p.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-zinc-500 mb-1 block">Monthly spend ($)</label>
                        <input
                          type="number"
                          min={0}
                          value={ts?.monthlySpend || ''}
                          onChange={e => updateTool(tool.id, { monthlySpend: +e.target.value })}
                          placeholder="0"
                          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-zinc-500 mb-1 block">Seats</label>
                        <input
                          type="number"
                          min={1}
                          value={ts?.seats || 1}
                          onChange={e => updateTool(tool.id, { seats: +e.target.value })}
                          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={() => {
            const active = Object.values(form.tools).filter(t => t.active)
            if (active.length === 0) return alert('कमीत कमी एक tool add करा!')
            if (!form.useCase) return alert('Use case select करा!')
            router.push('/audit')
          }}
          className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-medium py-3 rounded-xl transition-colors text-sm"
        >
          Run my audit →
        </button>

      </div>
    </main>
  )
}