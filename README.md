# granspace-test-project

A **disposable** fixture to test [Granspace](https://github.com) end-to-end on each
OS. Zero dependencies (Node built-ins only). Delete it and its GitHub repo when done.

It's a tiny web app whose only job is to **show the environment variables it
received**, plus a **fake, slow install** you can make succeed or fail — so you can
verify Granspace's add → auto-config → install → auto-start → env-injection flow.

## What it checks

1. **granspace.json is applied on add.** After adding/cloning this repo in
   Granspace, the project detail should reflect the values from
   [`granspace.json`](./granspace.json):
   - stage `in_development`, purpose `local_only`, tags `granspace-test, fixture`
   - web URL `http://localhost:3000`, start command `npm start`
   - install commands (3 of them) + **auto-start ON**
   - env: `TEST_PUBLIC`, `INSTALL_DELAY_MS`, `INSTALL_SHOULD_FAIL`
2. **Install runs with feedback.** Run **🔧 Install** (Config / granspace.json tab).
   The commands run in order:
   `npm install` → `node scripts/slow-install.js` → `node scripts/done.js`.
   - `slow-install.js` prints 6 steps over ~`INSTALL_DELAY_MS` (default **30s**) so
     you can watch a **slow** install and judge the UI feedback.
   - On success you should see the `done.js` line and the app **auto-starts**.
3. **Env injection.** Open the running app (web URL / "open in browser"). The page
   lists the env vars and whether they're set. **`TEST_PUBLIC` must show
   `hello-from-granspace-json`** — that proves injection.
4. **Success vs error feedback.** In the **Environment** tab, set
   `INSTALL_SHOULD_FAIL=true` and run Install again — it should **fail on step
   `slow-install.js`**, you should **not** see the `done.js` line (stops on first
   failure), and it should **not** auto-start. Flip it back to `false` to succeed.
5. **Secret injection (vault).** In the Environment tab add `TEST_SECRET` marked
   **secret** (set a master password first). Start the app — the page should show
   `TEST_SECRET` set when the vault is unlocked, and you should get the unlock
   prompt when it's locked.

## Run it manually (without Granspace)

```bash
npm install        # no deps — instant
node scripts/slow-install.js   # the fake install (respects the env vars)
npm start          # serves http://localhost:3000
```

## Env vars

See [`.env.example`](./.env.example). All are injected by Granspace during the test;
you don't need a `.env` file.
