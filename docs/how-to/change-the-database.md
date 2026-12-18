# How to change the database schema

User data exists **only** on users' devices. A mistake here can't be fixed with a server-side migration — it
loses someone's training history. Go slowly.

## Rules

1. **Never edit an existing `this.version(n)` block** in [`src/db/database.ts`](../../src/db/database.ts).
   Add a new one below it. Dexie upgrades each user from whatever version they have.
2. Only declare **indexed** fields in `stores()`. Adding a non-indexed field to a record needs no new version.
3. Transform existing data in `.upgrade()`; keep it idempotent and defensive (old records may miss fields).
4. If the shape of exported data changes, bump `BACKUP_SCHEMA_VERSION` in
   [`src/db/backup.ts`](../../src/db/backup.ts) and keep `parseBackup` able to read older backups.
5. Add a test in `src/db/*.test.ts` that writes data the old way and reads it the new way.

## Example: add an indexed `rpe` field to sets

```ts
this.version(1).stores({
  sessions: 'id, status, startedAt',
  sets: 'id, sessionId, exerciseId, completedAt, [sessionId+exerciseId+setIndex]',
})

this.version(2)
  .stores({
    sets: 'id, sessionId, exerciseId, completedAt, rpe, [sessionId+exerciseId+setIndex]',
  })
  .upgrade(async (tx) => {
    await tx
      .table('sets')
      .toCollection()
      .modify((set) => {
        set.rpe ??= undefined
      })
  })
```

Then update the `SetRecord` type, `isSetRecord` in `backup.ts`, and document the change in
[docs/architecture.md](../architecture.md).
