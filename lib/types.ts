export interface Profile {
  id: string
  name: string | null
  email: string | null
  created_at: string
}

export interface Decision {
  id: string
  title: string
  description: string | null
  status: 'open' | 'closed'
  created_at: string
  created_by: string
  profiles?: Profile
}

export interface Option {
  id: string
  decision_id: string
  title: string
  description: string | null
  created_at: string
}

export interface Consideration {
  id: string
  option_id: string
  content: string
  type: 'pro' | 'con'
  created_at: string
  created_by: string
}

export interface Vote {
  id: string
  option_id: string
  user_id: string
  weight: number
  created_at: string
}

export interface OptionWithDetails extends Option {
  considerations: Consideration[]
  votes: Vote[]
  totalVotes: number
  weightedScore: number
}

export interface DecisionWithDetails extends Decision {
  options: OptionWithDetails[]
}
