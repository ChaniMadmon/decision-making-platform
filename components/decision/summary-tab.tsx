import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Trophy, Vote, ThumbsUp, ThumbsDown, TrendingUp, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Decision, OptionWithDetails } from '@/lib/types'

interface SummaryTabProps {
  decision: Decision
  options: OptionWithDetails[]
}

export function SummaryTab({ decision, options }: SummaryTabProps) {
  // Sort options by weighted score
  const sortedOptions = [...options].sort((a, b) => b.weightedScore - a.weightedScore)
  const leadingOption = sortedOptions[0]
  const maxScore = Math.max(...options.map(o => o.weightedScore), 1)
  const totalVotes = options.reduce((sum, o) => sum + o.totalVotes, 0)

  // Get top pros and cons from the leading option
  const topPros = leadingOption?.considerations.filter(c => c.type === 'pro').slice(0, 3) || []
  const topCons = leadingOption?.considerations.filter(c => c.type === 'con').slice(0, 3) || []

  if (options.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="font-medium text-foreground mb-2">No data to summarize</h3>
          <p className="text-sm text-muted-foreground">
            Add options and collect votes to see the decision summary.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          icon={<Vote className="h-5 w-5" />}
          label="Total Votes"
          value={totalVotes}
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5" />}
          label="Options"
          value={options.length}
        />
        <StatCard
          icon={<ThumbsUp className="h-5 w-5" />}
          label="Total Pros"
          value={options.reduce((sum, o) => sum + o.considerations.filter(c => c.type === 'pro').length, 0)}
        />
        <StatCard
          icon={<ThumbsDown className="h-5 w-5" />}
          label="Total Cons"
          value={options.reduce((sum, o) => sum + o.considerations.filter(c => c.type === 'con').length, 0)}
        />
      </div>

      {/* Leading Option */}
      {leadingOption && totalVotes > 0 && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Trophy className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardDescription>Leading Option</CardDescription>
                <CardTitle className="text-xl">{leadingOption.title}</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Badge variant="default" className="text-sm">
                Score: {leadingOption.weightedScore}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {leadingOption.totalVotes} {leadingOption.totalVotes === 1 ? 'vote' : 'votes'}
              </span>
            </div>

            {(topPros.length > 0 || topCons.length > 0) && (
              <div className="grid md:grid-cols-2 gap-4 pt-2">
                {topPros.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-emerald-600 mb-2 flex items-center gap-1">
                      <ThumbsUp className="h-4 w-4" />
                      Key Advantages
                    </h4>
                    <ul className="space-y-1">
                      {topPros.map((pro) => (
                        <li key={pro.id} className="text-sm text-muted-foreground">
                          {pro.content}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {topCons.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-red-600 mb-2 flex items-center gap-1">
                      <ThumbsDown className="h-4 w-4" />
                      Key Concerns
                    </h4>
                    <ul className="space-y-1">
                      {topCons.map((con) => (
                        <li key={con.id} className="text-sm text-muted-foreground">
                          {con.content}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* All Options Ranking */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Options Ranking</CardTitle>
          <CardDescription>
            All options sorted by weighted vote score
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {sortedOptions.map((option, index) => {
            const percentage = maxScore > 0 ? (option.weightedScore / maxScore) * 100 : 0
            const isLeading = index === 0 && option.weightedScore > 0

            return (
              <div key={option.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                      isLeading 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-muted text-muted-foreground"
                    )}>
                      {index + 1}
                    </span>
                    <span className={cn(
                      "font-medium",
                      isLeading ? "text-foreground" : "text-muted-foreground"
                    )}>
                      {option.title}
                    </span>
                    {isLeading && (
                      <Badge variant="default" className="ml-2">Leading</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-muted-foreground">
                      {option.totalVotes} {option.totalVotes === 1 ? 'vote' : 'votes'}
                    </span>
                    <span className="font-medium text-foreground min-w-[60px] text-right">
                      Score: {option.weightedScore}
                    </span>
                  </div>
                </div>
                <Progress 
                  value={percentage} 
                  className={cn(
                    "h-2",
                    isLeading && "[&>div]:bg-primary"
                  )}
                />
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Decision Status */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Decision Status:</span>
              <Badge variant={decision.status === 'open' ? 'default' : 'secondary'}>
                {decision.status === 'open' ? 'Open for voting' : 'Voting closed'}
              </Badge>
            </div>
            <span className="text-sm text-muted-foreground">
              Created {new Date(decision.created_at).toLocaleDateString()}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ 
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
      <CardContent className="flex items-center gap-3 py-4">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}
