import db from '@/drizzle/db'
import { usersTable } from '@/drizzle/schema'

export function createUser({ email, id }: { email: string; id: string }) {
  return db.insert(usersTable).values({
    email,
    id
  })
}
