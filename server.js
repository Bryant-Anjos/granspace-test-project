// Tiny zero-dependency web server whose only job is to SHOW the environment
// variables it received, so you can confirm at a glance that Granspace injected
// them into the run. Open the page (Granspace's "open in browser" / the webUrl)
// and check the table.

import http from 'node:http'

const PORT = Number(process.env.PORT ?? 3000)

// The vars this fixture cares about:
// - TEST_PUBLIC     : set by granspace.json (public value).
// - TEST_SECRET     : add it yourself in the project's Environment tab, marked
//                     "secret", to test the master-password/vault injection.
// - INSTALL_*       : drive the fake install (also injected into install steps).
const WATCHED = ['TEST_PUBLIC', 'TEST_SECRET', 'INSTALL_DELAY_MS', 'INSTALL_SHOULD_FAIL', 'PORT', 'NODE_ENV']

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

function rows() {
  return WATCHED.map((key) => {
    const raw = process.env[key]
    const isSet = raw !== undefined && raw !== ''
    const value = isSet ? `<strong>${escapeHtml(raw)}</strong>` : '<em>(not set / empty)</em>'
    return `<tr><td><code>${key}</code></td><td>${value}</td><td style="text-align:center">${isSet ? '✅' : '—'}</td></tr>`
  }).join('')
}

function page() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Granspace test project</title>
  <style>
    :root { color-scheme: light dark; }
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 2.5rem auto; padding: 0 1rem; line-height: 1.5; }
    h1 { margin-bottom: .2rem; }
    p.sub { color: #888; margin-top: 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 1.2rem; }
    th, td { text-align: left; padding: .55rem .6rem; border-bottom: 1px solid #8883; }
    code { background: #8882; padding: .1rem .35rem; border-radius: 4px; }
    .ok { color: #16a34a; }
    footer { margin-top: 2rem; color: #888; font-size: .9rem; }
  </style>
</head>
<body>
  <h1>Granspace test project <span class="ok">is running ✅</span></h1>
  <p class="sub">If you can read this, the app started. The table below shows the
     environment variables this process received — that's how you verify Granspace
     injected them.</p>
  <table>
    <thead><tr><th>Variable</th><th>Value</th><th>Set?</th></tr></thead>
    <tbody>${rows()}</tbody>
  </table>
  <footer>
    <p>Expected on a correct run: <code>TEST_PUBLIC</code> = <code>hello-from-granspace-json</code>
       (from <code>granspace.json</code>). Add <code>TEST_SECRET</code> yourself as a
       <em>secret</em> env to test the vault. Served at <code>:${PORT}</code> ·
       ${new Date().toISOString()}</p>
  </footer>
</body>
</html>`
}

http
  .createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(page())
  })
  .listen(PORT, () => {
    console.log(`granspace-test-project listening on http://localhost:${PORT}`)
    for (const key of WATCHED) console.log(`  ${key} = ${process.env[key] ?? '(unset)'}`)
  })
