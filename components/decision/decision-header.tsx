'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateDecisionStatus, deleteDecision } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { MoreHorizontal, Lock, Unlock, Trash2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import type { Decision } from '@/lib/types'

interface DecisionHeaderProps {
  decision: Decision
  isOwner: boolean
}

export function DecisionHeader({ decision, isOwner }: DecisionHeaderProps) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  async function handleStatusChange() {
    setIsPending(true)
    const newStatus = decision.status === 'open' ? 'closed' : 'open'
    const result = await updateDecisionStatus(decision.id, newStatus)
    
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success(`Decision ${newStatus === 'open' ? 'reopened' : 'closed'}`)
    }
    setIsPending(false)
  }

  async function handleDelete() {
    setIsPending(true)
    const result = await deleteDecision(decision.id)
    
    if (result?.error) {
      toast.error(result.error)
      setIsPending(false)
    }
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div className="flex-1 min-w-0">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground text-balance">
          {decision.title}
        </h1>
        {decision.description && (
          <p className="mt-2 text-muted-foreground text-pretty">
            {decision.description}
          </p>
        )}
      </div>

      {isOwner && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0 bg-transparent">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Decision actions</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem 
              onClick={handleStatusChange}
              disabled={isPending}
            >
              {decision.status === 'open' ? (
                <>
                  <Lock className="mr-2 h-4 w-4" />
                  Close Decision
                </>
              ) : (
                <>
                  <Unlock className="mr-2 h-4 w-4" />
                  Reopen Decision
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => setShowDeleteDialog(true)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Decision
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Decision</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this decision? This action cannot be undone
              and will remove all options, considerations, and votes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
