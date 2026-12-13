import { createClient } from 'npm:@supabase/supabase-js@2.120.0'

const allowedOrigin = 'https://maryna-coazt-development-project.github.io'
const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
}

function respond(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req: Request) => {
  if (req.headers.get('origin') && req.headers.get('origin') !== allowedOrigin) {
    return respond({ error: 'Origin not allowed.' }, 403)
  }

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return respond({ error: 'Method not allowed.' }, 405)
  }

  try {
    const authorization = req.headers.get('Authorization') || ''
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
    if (!token) return respond({ error: 'A valid signed-in session is required.' }, 401)

    const body = await req.json().catch(() => ({}))
    if (body?.confirmation !== 'DELETE MY ACCOUNT') {
      return respond({ error: 'Account deletion confirmation did not match.' }, 400)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const publishableKeys = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}')
    const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}')
    const publishableKey = publishableKeys.default
    const secretKey = secretKeys.default

    if (!supabaseUrl || !publishableKey || !secretKey) {
      throw new Error('Required Supabase function credentials are unavailable.')
    }

    const authClient = createClient(supabaseUrl, publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const { data: authData, error: authError } = await authClient.auth.getUser(token)
    if (authError || !authData.user) {
      return respond({ error: 'Your session could not be verified. Sign in again and retry.' }, 401)
    }

    // Verify the signed JWT claims server-side; never trust a client-supplied AAL value.
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token)
    if (claimsError || !claimsData?.claims || claimsData.claims.sub !== authData.user.id) {
      return respond({ error: 'Your access token could not be securely verified. Sign in again and retry.' }, 401)
    }
    if (claimsData.claims.aal !== 'aal2') {
      return respond({ error: 'Complete authenticator verification before deleting your account.' }, 403)
    }
    if (claimsData.claims.mcdp_identity_verified !== true) {
      return respond({ error: 'A verified Google or Discord identity is required before deleting your account.' }, 403)
    }

    const userId = authData.user.id
    const admin = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    // Revoke refresh-token sessions before deleting the account.
    const { error: revokeError } = await admin.auth.admin.signOut(token, 'global')
    if (revokeError) {
      throw new Error('Could not revoke account sessions. No account data was deleted.')
    }

    // Remove every avatar object in the member's own storage folder.
    const { data: objects, error: listError } = await admin.storage
      .from('member-avatars')
      .list(userId, { limit: 100 })

    if (listError) throw new Error('Could not inspect profile image storage. No account data was deleted.')

    const objectPaths = (objects || [])
      .filter((item) => item.id && item.name)
      .map((item) => userId + '/' + item.name)

    if (objectPaths.length) {
      const { error: removeError } = await admin.storage.from('member-avatars').remove(objectPaths)
      if (removeError) throw new Error('Could not remove profile images. No account data was deleted.')
    }

    // profiles.id references auth.users(id) with ON DELETE CASCADE.
    const { error: deleteError } = await admin.auth.admin.deleteUser(userId)
    if (deleteError) throw new Error('Supabase could not delete this account. Contact support if the problem continues.')

    return respond({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Account deletion failed.'
    return respond({ error: message }, 500)
  }
})
