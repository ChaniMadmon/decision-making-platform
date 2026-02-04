'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// Auth Actions
export async function signUp(formData: FormData) {
  const supabase = await createClient()
  
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const name = formData.get('name') as string

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
      emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || 
        `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/dashboard`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  redirect('/auth/sign-up-success')
}

export async function signIn(formData: FormData) {
  const supabase = await createClient()
  
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect('/dashboard')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}

// Decision Actions
export async function createDecision(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'You must be logged in to create a decision' }
  }

  const title = formData.get('title') as string
  const description = formData.get('description') as string

  const { data, error } = await supabase
    .from('decisions')
    .insert({
      title,
      description,
      created_by: user.id,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  redirect(`/decisions/${data.id}`)
}

export async function updateDecisionStatus(decisionId: string, status: 'open' | 'closed') {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('decisions')
    .update({ status })
    .eq('id', decisionId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/decisions/${decisionId}`)
  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteDecision(decisionId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('decisions')
    .delete()
    .eq('id', decisionId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  redirect('/dashboard')
}

// Option Actions
export async function createOption(decisionId: string, formData: FormData) {
  const supabase = await createClient()
  
  const title = formData.get('title') as string
  const description = formData.get('description') as string

  const { error } = await supabase
    .from('options')
    .insert({
      decision_id: decisionId,
      title,
      description,
    })

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/decisions/${decisionId}`)
  return { success: true }
}

export async function deleteOption(optionId: string, decisionId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('options')
    .delete()
    .eq('id', optionId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/decisions/${decisionId}`)
  return { success: true }
}

// Consideration Actions
export async function createConsideration(
  optionId: string, 
  decisionId: string, 
  formData: FormData
) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'You must be logged in' }
  }

  const content = formData.get('content') as string
  const type = formData.get('type') as 'pro' | 'con'

  const { error } = await supabase
    .from('considerations')
    .insert({
      option_id: optionId,
      content,
      type,
      created_by: user.id,
    })

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/decisions/${decisionId}`)
  return { success: true }
}

export async function deleteConsideration(considerationId: string, decisionId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('considerations')
    .delete()
    .eq('id', considerationId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/decisions/${decisionId}`)
  return { success: true }
}

// Vote Actions
export async function submitVote(optionId: string, decisionId: string, weight: number) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'You must be logged in to vote' }
  }

  // Upsert vote (create or update)
  const { error } = await supabase
    .from('votes')
    .upsert(
      {
        option_id: optionId,
        user_id: user.id,
        weight,
      },
      {
        onConflict: 'option_id,user_id',
      }
    )

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/decisions/${decisionId}`)
  return { success: true }
}

export async function removeVote(optionId: string, decisionId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'You must be logged in' }
  }

  const { error } = await supabase
    .from('votes')
    .delete()
    .eq('option_id', optionId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/decisions/${decisionId}`)
  return { success: true }
}
