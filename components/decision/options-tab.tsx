'use client'

import { useState } from 'react'
import { createOption, deleteOption } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Trash2, Loader2, Vote, ThumbsUp, ThumbsDown } from 'lucide-react'
import { toast } from 'sonner'
import type { OptionWithDetails } from '@/lib/types'

interface OptionsTabProps {
  decisionId: string
  options: OptionWithDetails[]
  isOwner: boolean
  isOpen: boolean
}

export function OptionsTab({ decisionId, options, isOwner, isOpen }: OptionsTabProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleCreate(formData: FormData) {
    setIsPending(true)
    const result = await createOption(decisionId, formData)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Option added')
      setIsDialogOpen(false)
    }
    setIsPending(false)
  }

  async function handleDelete(optionId: string) {
    setDeletingId(optionId)
    const result = await deleteOption(optionId, decisionId)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Option removed')
    }
    setDeletingId(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Options</h2>
          <p className="text-sm text-muted-foreground">
            Define the choices available for this decision.
          </p>
        </div>
        {isOwner && isOpen && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Option
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form action={handleCreate}>
                <DialogHeader>
                  <DialogTitle>Add New Option</DialogTitle>
                  <DialogDescription>
                    Add a new option for people to consider and vote on.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Option Title</Label>
                    <Input
                      id="title"
                      name="title"
                      placeholder="e.g., Option A: Use Asana"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="Describe this option in more detail..."
                      rows={3}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      'Add Option'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {options.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Vote className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-medium text-foreground mb-2">No options yet</h3>
            <p className="text-sm text-muted-foreground">
              {isOwner && isOpen
                ? 'Add options for your team to evaluate and vote on.'
                : 'Options will appear here once added.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {options.map((option) => {
            const pros = option.considerations.filter(c => c.type === 'pro').length
            const cons = option.considerations.filter(c => c.type === 'con').length

            return (
              <Card key={option.id} className="group">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base">{option.title}</CardTitle>
                      {option.description && (
                        <CardDescription className="mt-1">
                          {option.description}
                        </CardDescription>
                      )}
                    </div>
                    {isOwner && isOpen && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(option.id)}
                        disabled={deletingId === option.id}
                        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {deletingId === option.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-destructive" />
                        )}
                        <span className="sr-only">Delete option</span>
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="h-4 w-4 text-emerald-500" />
                      {pros} {pros === 1 ? 'pro' : 'pros'}
                    </span>
                    <span className="flex items-center gap-1">
                      <ThumbsDown className="h-4 w-4 text-red-500" />
                      {cons} {cons === 1 ? 'con' : 'cons'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Vote className="h-4 w-4" />
                      {option.totalVotes} {option.totalVotes === 1 ? 'vote' : 'votes'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
