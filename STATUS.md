# NOOS Mobile — STATUS

**Surface:** `app-mobile-noos.iai.one` (Expo Super App shell)  
**Role:** Mobile experience layer (Ask → Intent → Consent → Evidence)  
**Updated:** 2026-11-30  
**Verdict:** LICH30 **machine gates closed** on `cursor/lich30-e2e-audit-1dfb` — **không** Founder GO / **không** deploy store / **không** đụng secrets / **không** self-GO. Ecosystem `*.iai.one` handoff vẫn chưa GO toàn hệ.

**Baseline audited:** `main@780c0df` → audit branch (this STATUS).  
**Local LICH30 2026-11-30:** `npm ci` ✓ · `tsc --noEmit` ✓ · `e2e:local` **4/4** ✓ · secrets scan (repo source) ✓ no hardcoded credentials · `npm audit --omit=dev` còn **22** (1 critical / 5 high / 16 moderate; phần lớn transitive Expo/`tar`/`uuid` — `audit fix --force` sẽ kéo Expo 58, **không** áp trong LICH30).

_Checked 2026-11-30 (chỉ đọc + local): `https://noos.iai.one/` → **200** (brand site live); `https://noos-iai-one-75v.pages.dev/` → **200**; `https://noos.iai.one/version.json` → **200 HTML** (SPA fallback, không có commit marker); `api.noos.iai.one` → **NXDOMAIN** (client default `NOOS_BASE_URL=https://api.noos.iai.one/v1` chưa có DNS — app vẫn degraded/local offline path)._

## Path lock (QA)

- Client base: `expo.extra.NOOS_BASE_URL` → default `https://api.noos.iai.one/v1`
- Ask path: `POST /intents` + `POST /evidence-records` (via `noosClient.submitAsk`)
- Consent: `POST /intents/:id/{approve,reject,rollback}`
- Offline: in-memory queue + local `intent_local_*` / `ev_local_*` placeholders

## Machine gates (LICH30)

| Gate | Result | Notes |
|------|--------|-------|
| Install (`npm ci`) | ✓ | lockfile present |
| Typecheck (`npm run lint` = `tsc --noEmit`) | ✓ | was ❌ on `main` |
| Local E2E (`npm run e2e:local`) | ✓ 4/4 | offline queue + local intent/rollback shape; no network |
| CI workflow | ✓ added | `.github/workflows/ci.yml` — typecheck + harness; **no deploy** |
| Secrets in tree | ✓ | `.env*` gitignored; no live tokens in source |
| Prod dependency audit | ⚠ 22 open | safe `npm audit fix` applied; remaining need Expo major or Dependabot |
| Live API DNS | ❌ | `api.noos.iai.one` NXDOMAIN |
| Store / EAS release | — | out of scope (máy only; no deploy) |

## Safe fixes in this branch

- Restore missing `src/types/noosContract.ts` (blocked typecheck on `main`)
- Dedupe accidental double-paste in `src/state/NoosSessionProvider.tsx`
- Fix `expo-constants` default import (`expoConfig` typing)
- Declare non-secret `expo.extra` defaults in `app.json`
- Add `scripts/e2e-local-harness.ts`, `npm run e2e:local` / `npm run ci`, GitHub Actions typecheck gate
- Lockfile refresh via non-breaking `npm audit fix`

## Open / human next

- [ ] Provision DNS (or Workers) for `api.noos.iai.one` matching client contract — **Founder / platform**
- [ ] Review & merge open Dependabot PRs (#1–#5) after CI green — **Founder** (not self-GO)
- [ ] Wire EAS/store release pipeline + crash reporting when Founder GO mobile R1
- [ ] Persist offline queue (AsyncStorage) — currently in-memory only
- [ ] Remaining npm audit (Expo-transitive `tar`/`uuid`) without `--force` Expo bump
