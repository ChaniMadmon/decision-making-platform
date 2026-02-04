'use client'

import { useState } from 'react'
import { createConsideration, deleteConsideration } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Trash2, Loader2, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'
import type { OptionWithDetails } from '@/lib/types'

interface ConsiderationsTabProps {
  decisionId: string
  options: OptionWithDetails[]
  isOpen: boolean
  userId?: string
}

export function ConsiderationsTab({ decisionId, options, isOpen, userId }: ConsiderationsTabProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedOption, setSelectedOption] = useState<string>('')
  const [isPending, setIsPending] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleCreate(formData: FormData) {
    if (!selectedOption) {
      toast.error('Please select an option')
      return
    }
    
    setIsPending(true)
    const result = await createConsideration(selectedOption, decisionId, formData)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Consideration added')
      setIsDialogOpen(false)
      setSelectedOption('')
    }
    setIsPending(false)
  }

  async function handleDelete(considerationId: string) {
    setDeletingId(considerationId)
    const result = await deleteConsideration(considerationId, decisionId)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Consideration removed')
    }
    setDeletingId(null)
  }

  if (options.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="h-6 w-6 text-primary" />
          </div>
          <h3 className="font-medium text-foreground mb-2">No options available</h3>
          <p className="text-sm text-muted-foreground">
            Add options first before adding pros and cons.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Pros & Cons</h2>
          <p className="text-sm text-muted-foreground">
            Add advantages and disadvantages for each option.
          </p>
        </div>
        {isOpen && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Pro/Con
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form action={handleCreate}>
                <DialogHeader>
                  <DialogTitle>Add Consideration</DialogTitle>
                  <DialogDescription>
                    Add a pro or con for one of the options.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Select Option</Label>
                    <Select value={selectedOption} onValueChange={setSelectedOption}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose an option" />
                      </SelectTrigger>
                      <SelectContent>
                        {options.map((option) => (
                          <SelectItem key={option.id} value={option.id}>
                            {option.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Type</Label>
                    <Select name="type" defaultValue="pro">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pro">
                          <span className="flex items-center gap-2">
                            <ThumbsUp className="h-4 w-4 text-emerald-500" />
                            Pro (Advantage)
                          </span>
                        </SelectItem>
                        <SelectItem value="con">
                          <span className="flex items-center gap-2">
                            <ThumbsDown className="h-4 w-4 text-red-500" />
                            Con (Disadvantage)
                          </span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content">Description</Label>
                    <Input
                      id="content"
                      name="content"
                      placeholder="Describe the pro or con..."
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending || !selectedOption}>
                    {isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      'Add Consideration'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="space-y-6">
        {options.map((option) => {
          const pros = option.considerations.filter(c => c.type === 'pro')
          const cons = option.considerations.filter(c => c.type === 'con')

          return (
            <Card key={option.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{option.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Pros Column */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-emerald-600">
                      <ThumbsUp className="h-4 w-4" />
                      Pros ({pros.length})
                    </div>
                    {pros.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-2">No pros added yet</p>
                    ) : (
                      <ul className="space-y-2">
                        {pros.map((consideration) => (
                          <li 
                            key={consideration.id}
                            className="flex items-start gap-2 p-2 rounded-md bg-emerald-50 dark:bg-emerald-950/30 group"
                          >
                            <span className="flex-1 text-sm text-foreground">
                              {consideration.content}
                            </span>
                            {userId === consideration.created_by && isOpen && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => handleDelete(consideration.id)}
                                disabled={deletingId === consideration.id}
                              >
                                {deletingId === consideration.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3 w-3 text-muted-foreground" />
                                )}
                              </Button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Cons Column */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-red-600">
                      <ThumbsDown className="h-4 w-4" />
                      Cons ({cons.length})
                    </div>
                    {cons.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-2">No cons added yet</p>
                    ) : (
                      <ul className="space-y-2">
                        {cons.map((consideration) => (
                          <li 
                            key={consideration.id}
                            className="flex items-start gap-2 p-2 rounded-md bg-red-50 dark:bg-red-950/30 group"
                          >
                            <span className="flex-1 text-sm text-foreground">
                              {consideration.content}
                            </span>
                            {userId === consideration.created_by && isOpen && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => handleDelete(consideration.id)}
                                disabled={deletingId === consideration.id}
                              >
                                {deletingId === consideration.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3 w-3 text-muted-foreground" />
                                )}
                              </Button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
