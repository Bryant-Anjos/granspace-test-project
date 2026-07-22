// Artificial install step for testing Granspace's install UI.
//
// - Prints progress in several steps so you can watch the live install log.
// - Takes INSTALL_DELAY_MS total (default 30s) so the install is visibly slow
//   (raise it toward 60000 to stress the UI).
// - Exits non-zero when INSTALL_SHOULD_FAIL is truthy, so you can test both the
//   success and the error feedback paths just by flipping one env var.
//
// Both env vars are injected by Granspace (from granspace.json, or edited in the
// project's Environment tab), which is exactly what we're verifying.

const delayMs = Number(process.env.INSTALL_DELAY_MS ?? 30000)
const shouldFail = /^(1|true|yes|on)$/i.test(process.env.INSTALL_SHOULD_FAIL ?? '')
const steps = 6
const per = Math.max(0, Math.floor((Number.isFinite(delayMs) ? delayMs : 30000) / steps))

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function main() {
  console.log(`[install] starting — total delay ~${delayMs}ms, simulate failure = ${shouldFail}`)
  for (let i = 1; i <= steps; i++) {
    await sleep(per)
    console.log(`[install] step ${i}/${steps} complete`)
  }
  if (shouldFail) {
    console.error('[install] SIMULATED FAILURE — set by INSTALL_SHOULD_FAIL')
    process.exit(1)
  }
  console.log('[install] all steps completed successfully')
}

main()
