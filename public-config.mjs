// This is a public Firebase Web SDK identifier. Never return other env vars.
export function firebaseConfig() {
  const apiKey = process.env.FIREBASE_API_KEY?.trim()
  return /^AIza[\w-]{35}$/.test(apiKey || '') ? {apiKey} : null
}

export default async function handler() {
  const config = firebaseConfig()
  return Response.json(config || {error:'Missing Firebase web configuration'}, {
    status: config ? 200 : 503,
    headers: {'Cache-Control':'no-store'}
  })
}

export const config = {path:'/firebase-config.json'}
