import React from "react"
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, ArrowRight, Vote, Users, CheckCircle2 } from 'lucide-react'
import type { Decision } from '@/lib/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const { data: decisions } = await supabase
    .from('decisions')
    .select(`
      *,
      profiles:created_by (name, email),
      options:options (
        id,
        votes:votes (id)
      )
    `)
    .order('created_at', { ascending: false })

  const openDecisions = decisions?.filter((d: Decision) => d.status === 'open') || []
  const closedDecisions = decisions?.filter((d: Decision) => d.status === 'closed') || []

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage your team&apos;s decisions and track progress.
          </p>
        </div>
        <Button asChild>
          <Link href="/decisions/new">
            <Plus className="h-4 w-4 mr-2" />
            New Decision
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          icon={<Vote className="h-5 w-5" />}
          label="Active Decisions"
          value={openDecisions.length}
        />
        <StatsCard
          icon={<CheckCircle2 className="h-5 w-5" />}
          label="Closed Decisions"
          value={closedDecisions.length}
        />
        <StatsCard
          icon={<Users className="h-5 w-5" />}
          label="Total Options"
          value={decisions?.reduce((acc: number, d: { options?: { id: string }[] }) => 
            acc + (d.options?.length || 0), 0) || 0}
        />
      </div>

      {/* Open Decisions */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Open Decisions</h2>
          {openDecisions.length > 0 && (
            <Badge variant="secondary">{openDecisions.length} active</Badge>
          )}
        </div>
        {openDecisions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Vote className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-medium text-foreground mb-2">No open decisions</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first decision to get started.
              </p>
              <Button asChild>
                <Link href="/decisions/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Decision
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {openDecisions.map((decision: Decision & { options?: { id: string; votes?: { id: string }[] }[] }) => (
              <DecisionCard key={decision.id} decision={decision} />
            ))}
          </div>
        )}
      </section>

      {/* Closed Decisions */}
      {closedDecisions.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Closed Decisions</h2>
            <Badge variant="outline">{closedDecisions.length} closed</Badge>
          </div>
          <div className="grid gap-4">
            {closedDecisions.map((decision: Decision & { options?: { id: string; votes?: { id: string }[] }[] }) => (
              <DecisionCard key={decision.id} decision={decision} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function StatsCard({ 
  icon, 
  label, 
  value 
}: { 
  icon: React.ReactNode
  label: string
  value: number 
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 py-4">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function DecisionCard({ 
  decision 
}: { 
  decision: Decision & { 
    options?: { id: string; votes?: { id: string }[] }[]
    profiles?: { name: string | null; email: string | null }
  } 
}) {
  const totalVotes = decision.options?.reduce(
    (acc, opt) => acc + (opt.votes?.length || 0), 
    0
  ) || 0
  const optionCount = decision.options?.length || 0

  return (
    <Card className="group hover:border-primary/50 transition-colors">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={decision.status === 'open' ? 'default' : 'secondary'}>
                {decision.status}
              </Badge>
            </div>
            <CardTitle className="text-lg truncate">{decision.title}</CardTitle>
            {decision.description && (
              <CardDescription className="line-clamp-2 mt-1">
                {decision.description}
              </CardDescription>
            )}
          </div>
          <Button variant="ghost" size="icon" asChild className="shrink-0">
            <Link href={`/decisions/${decision.id}`}>
              <ArrowRight className="h-4 w-4" />
              <span className="sr-only">View decision</span>
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4" />
            {optionCount} {optionCount === 1 ? 'option' : 'options'}
          </span>
          <span className="flex items-center gap-1">
            <Vote className="h-4 w-4" />
            {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
          </span>
          <span className="text-xs">
            Created {new Date(decision.created_at).toLocaleDateString()}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
