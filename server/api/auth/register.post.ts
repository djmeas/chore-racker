import { db, schema } from '../../database'
import { hashPassword, createToken, setAuthCookie } from '../../utils/auth'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.username || !body.password) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Username and password are required',
    })
  }

  if (body.username.length < 3) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Username must be at least 3 characters',
    })
  }

  if (body.password.length < 6) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Password must be at least 6 characters',
    })
  }

  // Check if user exists
  const existingUser = await db.query.users.findFirst({
    where: eq(schema.users.username, body.username),
  })

  if (existingUser) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Username already taken',
    })
  }

  const passwordHash = await hashPassword(body.password)

  const result = db.insert(schema.users).values({
    username: body.username,
    passwordHash,
    createdAt: new Date().toISOString(),
  }).returning().get()

  const token = createToken(result.id)
  setAuthCookie(event, token)

  return {
    user: {
      id: result.id,
      username: result.username,
    },
  }
})

