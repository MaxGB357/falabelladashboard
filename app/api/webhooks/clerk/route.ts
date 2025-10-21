import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { Database } from '@/types/database'

// Clerk webhook event types
interface ClerkWebhookEvent {
  type: string
  data: {
    id: string
    email_addresses?: Array<{ email_address: string }>
    first_name?: string
    last_name?: string
  }
}

/**
 * Webhook handler for Clerk user events.
 * Syncs user data from Clerk to Supabase database.
 *
 * Events handled:
 * - user.created: Create new user in Supabase
 * - user.updated: Update existing user in Supabase
 * - user.deleted: Delete user from Supabase
 *
 * Setup:
 * 1. Go to Clerk Dashboard > Webhooks
 * 2. Add endpoint: https://your-domain.com/api/webhooks/clerk
 * 3. Subscribe to user.created, user.updated, user.deleted events
 * 4. Copy signing secret to .env.local as CLERK_WEBHOOK_SECRET
 */
export async function POST(req: Request) {
  // CRITICAL: Verify webhook signature to ensure request is from Clerk
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET

  if (!WEBHOOK_SECRET) {
    console.error('Missing CLERK_WEBHOOK_SECRET environment variable')
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    )
  }

  // Get headers for webhook verification
  const headerPayload = await headers()
  const svix_id = headerPayload.get('svix-id')
  const svix_timestamp = headerPayload.get('svix-timestamp')
  const svix_signature = headerPayload.get('svix-signature')

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return NextResponse.json(
      { error: 'Missing svix headers' },
      { status: 400 }
    )
  }

  // Get the request body
  const payload = await req.json()
  const body = JSON.stringify(payload)

  // Verify webhook signature
  const wh = new Webhook(WEBHOOK_SECRET)
  let evt: ClerkWebhookEvent

  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as ClerkWebhookEvent
  } catch (err) {
    console.error('Error verifying webhook:', err)
    return NextResponse.json(
      { error: 'Webhook verification failed' },
      { status: 400 }
    )
  }

  // PATTERN: Use Supabase Admin client with service role key
  // This bypasses RLS policies so we can create/update/delete users
  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        persistSession: false,
      },
    }
  )

  const eventType = evt.type

  try {
    if (eventType === 'user.created') {
      const { id, email_addresses, first_name, last_name } = evt.data

      // Get primary email address
      const email = email_addresses?.[0]?.email_address

      if (!email) {
        console.error('No email address found for user:', id)
        return NextResponse.json(
          { error: 'No email address found' },
          { status: 400 }
        )
      }

      // CRITICAL: Insert user into Supabase users table
      const { error } = await supabase.from('users').insert({
        clerk_user_id: id,
        email: email,
        name: `${first_name || ''} ${last_name || ''}`.trim() || null,
      })

      if (error) {
        console.error('Error creating user in Supabase:', error)
        return NextResponse.json(
          { error: 'Failed to create user' },
          { status: 500 }
        )
      }

      console.log(`User created: ${id} (${email})`)
    } else if (eventType === 'user.updated') {
      const { id, email_addresses, first_name, last_name } = evt.data

      // Get primary email address
      const email = email_addresses?.[0]?.email_address

      if (!email) {
        console.error('No email address found for user:', id)
        return NextResponse.json(
          { error: 'No email address found' },
          { status: 400 }
        )
      }

      // Update user in Supabase
      const { error } = await supabase
        .from('users')
        .update({
          email: email,
          name: `${first_name || ''} ${last_name || ''}`.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('clerk_user_id', id)

      if (error) {
        console.error('Error updating user in Supabase:', error)
        return NextResponse.json(
          { error: 'Failed to update user' },
          { status: 500 }
        )
      }

      console.log(`User updated: ${id} (${email})`)
    } else if (eventType === 'user.deleted') {
      const { id } = evt.data

      // Delete user from Supabase (cascade will remove associated metrics)
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('clerk_user_id', id)

      if (error) {
        console.error('Error deleting user from Supabase:', error)
        return NextResponse.json(
          { error: 'Failed to delete user' },
          { status: 500 }
        )
      }

      console.log(`User deleted: ${id}`)
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('Unexpected error processing webhook:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
