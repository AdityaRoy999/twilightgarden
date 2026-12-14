# Partner routing and performance verification

The December audit used local commit 36d5c83. This branch starts at d25d97c, 50 commits later. The newer baseline already contains private vaults, generated Supabase types, native calls, independent admin tooling and additional migrations. Do not apply the old setup files to this schema.

## Routing and synchronization

- Signed-out partner links open partner login. Verified partner accounts keep the partner shell for shared routes, notifications and games. A tracker using partner login must explicitly choose its own space or switch accounts. Only an explicit, recent partner signup can request the initial role. The server still decides eligibility.
- Initial account selection runs before the privacy and vault setup screens. An empty, loading, unavailable or paused health feed must not suggest that the tracker missed a log.
- Partner health updates use one encrypted-record subscription. Chat history and health reads can finish independently. History uses an ordered ID cursor and shared reads recheck access. No new persistent cache stores decrypted health data.

## Database rollout

Apply the two migrations beginning with 20261214 through the normal Supabase process after testing on a staging copy. Check for equivalent indexes and schedule an appropriate write window for index creation. Confirm clients use signed media reads before closing public access. The migration preserves objects and does not remove historical plaintext or rotate keys.

The following observations come from PostgreSQL 17.12 in a disposable, network-isolated container. Two synthetic tables held 200,000 rows each. The comparison retained existing user/date and game indexes. Values are the second execution of EXPLAIN ANALYZE on each side, measured in milliseconds. These are query samples without network, production RLS or concurrent writes.

| Query | Before | After | Rows returned or counted |
|---|---:|---:|---:|
| Count unread for one account | 1.943 | 0.043 | 40 |
| Waiting games for a couple and host | 2.784 | 0.032 | 4 |
| Latest open room for a couple and game | 0.302 | 0.029 | 0 |

Both migrations ran twice on isolated fixtures. The policy test verified private chat storage, unchanged unrelated storage, removal of the three legacy policies and retention of ordinary SELECT privileges. It did not recreate the full historical Supabase deployment. See [migration history limits](../supabase/legacy/README.md).

## Release requirements

- Use Node 22.12 or newer. Production builds require VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Build-only placeholders validate compilation without connecting to a live account.
- For the local Android updater, prepare the native project, configure Gradle release signing and set ANDROID_APKSIGNER_JAR and ANDROID_RELEASE_CERT_SHA256. The publisher expects app-release.apk. The separate GitHub test distribution workflow still produces test builds.
- Desktop packages bundle the built frontend. Provision TAURI_SIGNING_PRIVATE_KEY and TAURI_SIGNING_PRIVATE_KEY_PASSWORD outside Git. Verify public-key compatibility before shipping an updater. Previous Git history includes sensitive material. Confirm Firebase and desktop key replacement with the credential owners.
- Before deployment, exercise Google login and recovery on devices, two-account sharing and revocation, device sign-out, push delivery, native upgrades and real workload latency. Account-level and provider checks cannot be inferred from synthetic tests.
