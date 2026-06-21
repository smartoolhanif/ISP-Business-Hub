---
name: Drizzle DB Push in Non-Interactive Environments
description: drizzle-kit push fails without a TTY; use executeSql() instead.
---

## Rule
Never run `pnpm --filter @workspace/db run push` from the bash tool — it hangs or errors because drizzle-kit requires an interactive TTY for confirmation prompts.

**Why:** drizzle-kit uses interactive prompts for conflict resolution. The bash tool is non-interactive.

**How to apply:** Use `executeSql({ sqlQuery: '...' })` in the code_execution tool to run raw SQL (CREATE TABLE IF NOT EXISTS, ALTER TABLE, etc.) directly. Use `DO $$ BEGIN ... EXCEPTION WHEN duplicate_object THEN NULL; END $$;` to safely create enums.
