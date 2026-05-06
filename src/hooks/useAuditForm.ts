'use client'
import { useState, useEffect } from 'react'
import { AuditFormState, EMPTY_FORM } from '@/types/audit'

const STORAGE_KEY = 'credex_audit_v1'

export function useAuditForm() {
  const [form, setForm] = useState<AuditFormState>(EMPTY_FORM)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setForm(JSON.parse(saved))
    } catch {}
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
    } catch {}
  }, [form, loaded])

  const updateTool = (
    toolId: string,
    updates: Partial<AuditFormState['tools'][string]>
  ) => {
    setForm(prev => ({
      ...prev,
      tools: {
        ...prev.tools,
        [toolId]: {
          toolId,
          plan: '',
          monthlySpend: 0,
          seats: 1,
          active: false,
          ...prev.tools[toolId],
          ...updates,
        },
      },
    }))
  }

  const resetForm = () => {
    setForm(EMPTY_FORM)
    localStorage.removeItem(STORAGE_KEY)
  }

  return { form, setForm, updateTool, resetForm, loaded }
}