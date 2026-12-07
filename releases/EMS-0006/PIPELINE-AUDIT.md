# EMS-0006 pipeline and verification record

- **Source provenance HEAD:** `75d3318bb58a88c11a6b9d744eb779474c9eae0d`
- **Previous release:** EMS-0005 / sequence 5 / HANDOFF revision 5
- **Target release:** EMS-0006 / sequence 6 / HANDOFF revision 6
- **Current protocol:** installed Protocol-v2.2; one direct-child versioned ZIP under `uploads/` is validated, staged as `ems-update.zip`, then the updater applies it.
- **Database:** `requires_database: false`; do not enable database setup or either account-reset option.
- **EMS CI #35 evidence on base HEAD:** backend/PostgreSQL 16 + PostGIS job passed; web tests failed at `web/src/__tests__/render.test.jsx:777` because a singular text query matched two intentional `Critical` labels. The production build was not reached.
- **EMS-0006 code correction:** expect both Reports labels; omit arbitrary audit `detail.reason`; add a synthetic redaction regression test.
- **Source base checks:** exact SHA-256 preconditions are recorded in `.ems-update-manifest.json` for every update target except `.ems-project.json`, which uses the installed `merge_current` signal contract.
- **Local validation status:** archive/manifest/member/hash/base-precondition/CRC checks will be performed before delivery. Vitest, full backend/PostGIS tests, production build, live GitHub Actions and browser QA are not claimed as run locally. Hosted EMS CI after publication is required.
- **Protected workflow policy:** no `.github/workflows/*` files are included in this routine package. Install the prepared Protocol-v3 updater separately only after R7/R8 CI and acceptance gates are green.
