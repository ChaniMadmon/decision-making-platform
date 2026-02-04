'use client'

import { useState } from 'react'
import { submitVote, removeVote } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Vote, Loader2, Check, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { OptionWithDetails } from '@/lib/types'

interface VotingTabProps {
  decisionId: string
  options: OptionWithDetails[]
  isOpen: boolean
  userId?: string
}

export function VotingTab({ decisionId, options, isOpen, userId }: VotingTabProps) {
  const [pendingOption, setPendingOption] = useState<string | null>(null)
  const [localVotes, setLocalVotes] = useState<Record<string, number>>(() => {
    const votes: Record<string, number> = {}
    for (const option of options) {
      const userVote = option.votes.find(v => v.user_id === userId)
      if (userVote) {
        votes[option.id] = userVote.weight
      }
    }
    return votes
  })

  async function handleVote(optionId: string, weight: number) {
    if (!userId) {
      toast.error('You must be logged in to vote')
      return
    }

    setPendingOption(optionId)
    setLocalVotes(prev => ({ ...prev, [optionId]: weight }))
    
    const result = await submitVote(optionId, decisionId, weight)
    
    if (result.error) {
      toast.error(result.error)
      // Revert on error
      const originalVote = options.find(o => o.id === optionId)?.votes.find(v => v.user_id === userId)
      setLocalVotes(prev => {
        const updated = { ...prev }
        if (originalVote) {
          updated[optionId] = originalVote.weight
        } else {
          delete updated[optionId]
        }
        return updated
      })
    } else {
      toast.success('Vote recorded')
    }
    setPendingOption(null)
  }

  async function handleRemoveVote(optionId: string) {
    setPendingOption(optionId)
    
    const result = await removeVote(optionId, decisionId)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      setLocalVotes(prev => {
        const updated = { ...prev }
        delete updated[optionId]
        return updated
      })
      toast.success('Vote removed')
    }
    setPendingOption(null)
  }

  if (options.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Vote className="h-6 w-6 text-primary" />
          </div>
          <h3 className="font-medium text-foreground mb-2">No options to vote on</h3>
          <p className="text-sm text-muted-foreground">
            Options need to be added before voting can begin.
          </p>
        </CardContent>
      </Card>
    )
  }

  if (!isOpen) {
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-lg bg-muted text-center">
          <p className="text-sm text-muted-foreground">
            Voting is closed for this decision. View the summary tab for results.
          </p>
        </div>
        <VotingResults options={options} localVotes={localVotes} userId={userId} />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Cast Your Votes</h2>
          <p className="text-sm text-muted-foreground">
            Rate each option from 1 (weak) to 5 (strong).
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        {options.map((option) => {
          const currentVote = localVotes[option.id]
          const hasVoted = currentVote !== undefined
          const isPending = pendingOption === option.id

          return (
            <Card key={option.id} className={cn(
              "transition-all",
              hasVoted && "border-primary/50 bg-primary/5"
            )}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{option.title}</CardTitle>
                      {hasVoted && (
                        <Badge variant="secondary" className="shrink-0">
                          <Check className="h-3 w-3 mr-1" />
                          Voted: {currentVote}
                        </Badge>
                      )}
                    </div>
                    {option.description && (
                      <CardDescription className="mt-1">
                        {option.description}
                      </CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Your Rating</span>
                    <span className="font-medium text-foreground">
                      {currentVote || 0} / 5
                    </span>
                  </div>
                  <Slider
                    value={[currentVote || 0]}
                    min={0}
                    max={5}
                    step={1}
                    onValueCommit={(value) => {
                      if (value[0] > 0) {
                        handleVote(option.id, value[0])
                      } else if (hasVoted) {
                        handleRemoveVote(option.id)
                      }
                    }}
                    disabled={isPending}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Not voted</span>
                    <span>1 - Weak</span>
                    <span>5 - Strong</span>
                  </div>
                </div>

                {hasVoted && (
                  <div className="flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveVote(option.id)}
                      disabled={isPending}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      {isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <X className="h-4 w-4 mr-1" />
                          Remove vote
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function VotingResults({ 
  options, 
  localVotes, 
  userId 
}: { 
  options: OptionWithDetails[]
  localVotes: Record<string, number>
  userId?: string
}) {
  return (
    <div className="grid gap-4">
      {options.map((option) => {
        const userVote = localVotes[option.id]
        
        return (
          <Card key={option.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{option.title}</CardTitle>
                {userVote && (
                  <Badge variant="secondary">
                    Your vote: {userVote}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{option.totalVotes} {option.totalVotes === 1 ? 'vote' : 'votes'}</span>
                <span>Score: {option.weightedScore}</span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
