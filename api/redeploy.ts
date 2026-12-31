import { handleSchedule } from '@vercel/schedules'

export const POST = handleSchedule(async ({ executionId }) => {
  const hookUrl = process.env.DEPLOY_HOOK_URL
  if (!hookUrl) throw new Error('DEPLOY_HOOK_URL est absente')
  const response = await fetch(hookUrl, { method: 'POST', signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`Redéploiement refusé (${response.status})`)
  console.log(`Redéploiement demandé, exécution ${executionId}`)
})
