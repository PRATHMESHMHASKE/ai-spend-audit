export interface ToolPlan {
  label: string
  pricePerSeat: number | null
}

export interface ToolDefinition {
  id: string
  name: string
  emoji: string
  category: 'ide' | 'chat' | 'api'
  plans: ToolPlan[]
}

export const TOOLS: ToolDefinition[] = [
  {
    id: 'cursor', name: 'Cursor', emoji: '🖱️', category: 'ide',
    plans: [
      { label: 'Hobby (Free)', pricePerSeat: 0 },
      { label: 'Pro', pricePerSeat: 20 },
      { label: 'Business', pricePerSeat: 40 },
      { label: 'Enterprise', pricePerSeat: null },
    ],
  },
  {
    id: 'copilot', name: 'GitHub Copilot', emoji: '🐙', category: 'ide',
    plans: [
      { label: 'Individual', pricePerSeat: 10 },
      { label: 'Business', pricePerSeat: 19 },
      { label: 'Enterprise', pricePerSeat: 39 },
    ],
  },
  {
    id: 'claude', name: 'Claude', emoji: '🟠', category: 'chat',
    plans: [
      { label: 'Free', pricePerSeat: 0 },
      { label: 'Pro', pricePerSeat: 20 },
      { label: 'Max', pricePerSeat: 100 },
      { label: 'Team', pricePerSeat: 25 },
      { label: 'Enterprise', pricePerSeat: null },
      { label: 'API Direct', pricePerSeat: null },
    ],
  },
  {
    id: 'chatgpt', name: 'ChatGPT', emoji: '🤖', category: 'chat',
    plans: [
      { label: 'Free', pricePerSeat: 0 },
      { label: 'Plus', pricePerSeat: 20 },
      { label: 'Team', pricePerSeat: 25 },
      { label: 'Enterprise', pricePerSeat: null },
      { label: 'API Direct', pricePerSeat: null },
    ],
  },
  {
    id: 'anthropic_api', name: 'Anthropic API', emoji: '⚡', category: 'api',
    plans: [
      { label: 'Pay-as-you-go', pricePerSeat: null },
      { label: 'Committed use', pricePerSeat: null },
    ],
  },
  {
    id: 'openai_api', name: 'OpenAI API', emoji: '🔷', category: 'api',
    plans: [
      { label: 'Pay-as-you-go', pricePerSeat: null },
      { label: 'Committed use', pricePerSeat: null },
    ],
  },
  {
    id: 'gemini', name: 'Gemini', emoji: '💎', category: 'chat',
    plans: [
      { label: 'Free', pricePerSeat: 0 },
      { label: 'Pro', pricePerSeat: 19.99 },
      { label: 'Ultra', pricePerSeat: 249.99 },
      { label: 'API Direct', pricePerSeat: null },
    ],
  },
  {
    id: 'windsurf', name: 'Windsurf', emoji: '🏄', category: 'ide',
    plans: [
      { label: 'Free', pricePerSeat: 0 },
      { label: 'Pro', pricePerSeat: 15 },
      { label: 'Teams', pricePerSeat: 35 },
      { label: 'Enterprise', pricePerSeat: null },
    ],
  },
]