import { db, schema } from '../../database'
import { verifyPassword, createToken, setAuthCookie } from '../../utils/auth'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.username || !body.password) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Username and password are required',
    })
  }

  const user = await db.query.users.findFirst({
    where: eq(schema.users.username, body.username),
  })

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid username or password',
    })
  }

  const isValid = await verifyPassword(body.password, user.passwordHash)

  if (!isValid) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid username or password',
    })
  }

  const token = createToken(user.id)
  setAuthCookie(event, token)

  return {
    user: {
      id: user.id,
      username: user.username,
    },
  }
})

