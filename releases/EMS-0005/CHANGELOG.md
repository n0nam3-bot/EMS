# EMS-0005 — Versioned Release Inbox Bootstrap

**Release:** EMS-0005  
**Sequence:** 5  
**HANDOFF revision:** 5  
**Database migration:** None  
**Application source changes:** None

## Files delivered

| Repository path | Change |
|---|---|
| `HANDOFF.md` | Advances HANDOFF revision 4 → 5, records the working versioned-upload process and keeps the handoff at root |
| `.gitignore` | Keeps global ZIP ignore while allowing release ZIPs directly under `uploads/` |
| `releases/EMS-0005/` | Stores this release's changelog, pipeline audit and metadata |

The `uploads/` folder and `.gitkeep` already exist in the live repository, so this release does not recreate or replace them. The installed `.github/workflows/uploads-intake.yml` is preserved. Protected workflow changes are installed separately through the GitHub editor.

## Validation status

ZIP CRC, manifest schema, payload hashes and reconstructed source-base hashes are checked before delivery. Runtime tests, PostgreSQL/PostGIS tests, live Actions and browser checks are not claimed as run. This release does not close R7/R8; their actual CI failure artifacts are required before further feature work.
