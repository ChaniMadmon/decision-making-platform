import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft } from 'lucide-react'
import { OptionsTab } from '@/components/decision/options-tab'
import { ConsiderationsTab } from '@/components/decision/considerations-tab'
import { VotingTab } from '@/components/decision/voting-tab'
import { SummaryTab } from '@/components/decision/summary-tab'
import { DecisionHeader } from '@/components/decision/decision-header'
import type { OptionWithDetails } from '@/lib/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DecisionPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: decision, error } = await supabase
    .from('decisions')
    .select(`
      *,
      profiles:created_by (id, name, email)
    `)
    .eq('id', id)
    .single()

  if (error || !decision) {
    notFound()
  }

  const { data: options } = await supabase
    .from('options')
    .select(`
      *,
      considerations (*),
      votes (*)
    `)
    .eq('decision_id', id)
    .order('created_at', { ascending: true })

  // Calculate weighted scores for each option
  const optionsWithDetails: OptionWithDetails[] = (options || []).map((option) => ({
    ...option,
    considerations: option.considerations || [],
    votes: option.votes || [],
    totalVotes: option.votes?.length || 0,
    weightedScore: option.votes?.reduce((sum: number, v: { weight: number }) => sum + v.weight, 0) || 0,
  }))

  const isOwner = user?.id === decision.created_by
  const isOpen = decision.status === 'open'

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" asChild>
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>
      </Button>

      {/* Decision Header */}
      <DecisionHeader 
        decision={decision} 
        isOwner={isOwner} 
      />

      {/* Status Badge */}
      <div className="flex items-center gap-2">
        <Badge variant={isOpen ? 'default' : 'secondary'}>
          {decision.status}
        </Badge>
        <span className="text-sm text-muted-foreground">
          Created {new Date(decision.created_at).toLocaleDateString()}
        </span>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="options" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 max-w-lg">
          <TabsTrigger value="options">Options</TabsTrigger>
          <TabsTrigger value="considerations">Pros/Cons</TabsTrigger>
          <TabsTrigger value="voting">Voting</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="options" className="space-y-4">
          <OptionsTab 
            decisionId={id} 
            options={optionsWithDetails} 
            isOwner={isOwner}
            isOpen={isOpen}
          />
        </TabsContent>

        <TabsContent value="considerations" className="space-y-4">
          <ConsiderationsTab 
            decisionId={id} 
            options={optionsWithDetails}
            isOpen={isOpen}
            userId={user?.id}
          />
        </TabsContent>

        <TabsContent value="voting" className="space-y-4">
          <VotingTab 
            decisionId={id} 
            options={optionsWithDetails}
            isOpen={isOpen}
            userId={user?.id}
          />
        </TabsContent>

        <TabsContent value="summary" className="space-y-4">
          <SummaryTab 
            decision={decision}
            options={optionsWithDetails}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
