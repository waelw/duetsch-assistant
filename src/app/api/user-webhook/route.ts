import { createUser } from '@/dat/user'
import { ClerkWebhookBody } from '@/lib/clerk'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = (await req.json()) as ClerkWebhookBody
  console.log({ body })
  const activeEmail = body.data.email_addresses.find(
    (email) => (email.id = body.data.primary_email_address_id)
  )?.email_address

  if (activeEmail)
    await createUser({
      email: activeEmail,
      id: body.data.id
    })

  return NextResponse.json(200)
}
