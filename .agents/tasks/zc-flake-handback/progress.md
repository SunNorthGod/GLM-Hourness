# progress — zc/flake-handback

Lane: flake-handback (zc-1202), branch `zc/flake-handback` on local main `e4da6214`.
Status: interim handback. Per the orchestrator's order change the load batches are
stopped, the full-chain re-run and the probe wait for the quiet slot. Code is done
and committed; the numbers below are everything recorded up to the stop.

## Flake 1 — tests/execute-handback.spec.ts:914 (re-dispatch comment race)

- Repro before the fix: 0/40 (16 burners), 0/20 (28 burners, CPU ~100%).
  The original red happened in the batch's conditions (other lanes' chains and
  probes on the same machine); standalone loaded runs could not reproduce it.
- Root cause: judged a test race against a product window that is there by
  design. The dispatch writes the activation, then the register attempt, then
  the graph comment (m7 design §3.1.2 steps 8-10; "写图失败不撤销派发",
  reconcile §3.9.6 — a failed write never undoes the dispatch). The spec waited
  for `processed(childId)` and then read the graph, so the second round's
  processing could end before the comment naming it landed. Not a product
  defect, so per the brief the test now waits for the real signal.
- Fix: `5deadf93` — the spec captures the second child's id and waits for the
  re-dispatch comment `第 2 次派发 · <child> · ` on the goal itself
  (`until`, widened in tests/panel-helpers.ts to take async checks).
  `96e18da6` — the `processed()` poll deadline 4 s → 12 s: two runs of one
  40-run loaded loop died on the 4 s poll with the register entry still there,
  the processing merely slow (real git and graph writes).
- After the fix: post-hb loop 25 runs, 1 red (run 2, written before the 12 s
  bound; the failure was the 4 s poll), runs 3-25 green on the final content.

## Flake 2 — guard-scratch-worker teardown ENOTEMPTY (shared remover)

- Repro before the fix: 0/30 (16 burners). The original red was one ENOTEMPTY
  in a full chain.
- The inherited uncommitted work was judged sound and kept: one shared remover
  `tests/tmp-dir.ts` `removeRoot` (rmSync with its own retries inside, plus a
  bounded win32 outer ride-out: 8 tries, 250 ms x n backoff, ENOTEMPTY/EBUSY/
  EPERM only), its own spec `tests/tmp-dir.spec.ts`, the guard-scratch-worker
  teardown migrated, registration in package.json. Commit `e1c23286`.
- Same family, new evidence: env-checks' own teardown lost two loaded runs to
  EBUSY with every assertion passed (post-env run 57, post-env2 run 58) — the
  withProject fixture now removes through `removeRoot` too (`bf12895b`).
- Static-gate conformance (`af6c1da1`, see Gates): tests/tmp-dir.ts had two
  unnecessary type assertions (eslint), and the widened `until` made
  execute-check's local `untilAsync` a seven-line jscpd clone — the local
  helper is deleted and its three calls go through the shared one.
  package.json's tmp-dir.spec.ts entry also lacked the
  `node --experimental-strip-types` prefix every other entry carries (latent
  from the rebase resolution; it would have broken test:1 once check-lint
  passed) — fixed in the same commit.
- After the fix: post-scr 30/30 green.

## Flake 3 — tests/env-checks.spec.ts:165 sleeper (and the :402 N17 case)

- Repro before the fix: 1/60 (16 burners), the recorded form (a): the stop
  notice's elapsed at 6.1 s wall clock against the exact 5 s limit pins.
- Judgment: both forms were real. (a) The stop time is wall clock from the
  run's start to the tree's death, so under load it legitimately lands past
  5.0 — the test keeps the exact `limit 5 s` text and the journal's
  `ms: 5000, censored: true` and accepts any elapsed >= 5.0. (b) The product's
  KILL_SETTLE_MS 1.5 s was too tight for a loaded machine: observed stop
  elapsed 6.1-6.4 s in this lane's loop and two other lanes' full chains, and
  twice the settle window ran out so the report fell to a next step that never
  came (the `''` shape). Product change `e4ab2b7b`: KILL_SETTLE_MS 1.5 s → 5 s
  (about three times the realistic worst kill; the step deadline of 20 s still
  bounds the wait), with the reasoning in the constant's comment.
- The test also polls for the deferred report form (40 x 250 ms) when the
  step's window still runs out — under saturation the spec process's own
  timers starve, so no single settle window is safe. The first journal test's
  shape pins five facts in order and tolerates extra value lines (the product
  legitimately writes one when a slower measured run moves the limit).
  Commit `e8c9d174`.
- The :402 N17 case (coordinator item; dlk lane red with `undefined`): the
  drop sentence and the journal reason report the waited time observed at the
  fire (`Math.round(waitedMs / 1000)` in check-notice.ts and runner.ts). One
  loaded loop picked the sentence up as "it waited 2 s" (post-env2 run 44)
  where the pin wanted the exact "1 s". The shape is the contract, the exact
  second is the machine's: both pins take `\d+` now. Commit `925aeaa4`.
- Teardown: `bf12895b` (above).
- After the fix (content evolved across these loops): post-env 60 runs / 5
  fails and post-env2 60 runs / 3 fails are on intermediate content — the
  fails are the ones the later commits fix (sleeper deferred form, N17 count,
  EBUSY teardown). post-env3 cut at 23 runs green; post-env4 on the final
  content reached 45 runs with 1 red: run 34 lost two tests to exit code
  3221225794 (0xC0000142, process-init failure) while ~90+ node processes from
  nine lanes were on the machine — a spawn under saturation failed to
  initialize, not a logic failure, and no code change follows from it.

## Fourth item — tests/rules-tickets.spec.ts:874 unload bound (rules-host.ts:184)

- Original red: `took 3688 ms` in another lane's full chain under two probes
  (.llm/logs/zc1202-gate9-test2.log around line 2234).
- Measured here: fifteen isolated runs of the single test under sixteen
  burners — greens at 2226-2977 ms (subtest duration including fixture setup),
  one red reproducing the flake at `took 3833 ms`.
- Judgment: the write-down budget on the way out is two seconds (UNLOAD_MS,
  src/rules/tickets.ts:780) enforced with an in-process setTimeout, and a
  saturated machine fires that timer late and drags the surrounding fs work
  with it. The 3.5 s wall-clock bound sits inside that starvation band, so it
  measured the machine's speed, not the row's contract. The contract — the
  goals resume before and regardless of the board write, the write gives up
  while someone else holds the lock for the next hour, and the unload still
  resolves — is pinned by the two assertions that were already there.
- Fix `ba2e14a6`: the bound widens to 15 s purely as a hang guard, the title
  says what is pinned now, the comment carries the measured numbers.
- After the fix: post-rt 12/12 green on the new content; the supplementary
  rt-full loop finished 15/15 green (its later runs crossed the edit, so mixed
  content — counted as supplementary only).

## Every case touched

- tests/execute-handback.spec.ts: the :914 test (comment wait), `processed()`
  poll deadline.
- tests/panel-helpers.ts: `until` accepts async checks.
- tests/tmp-dir.ts (new), tests/tmp-dir.spec.ts (new), package.json
  (registration and its runner prefix).
- tests/guard-scratch-worker.spec.ts: teardown through `removeRoot`.
- tests/env-checks.spec.ts: sleeper stop-elapsed regex + deferred-form poll
  (:169-176), first journal test's five-facts shape (:159-166), N17 drop
  sentence and queue-reason shapes (:417-427), withProject teardown (:106).
- src/env/runner.ts: KILL_SETTLE_MS 1.5 s → 5 s (the only src change; the full
  probe is required and still owed).
- tests/rules-tickets.spec.ts: the unload-bound test (:867-877).

## Gates and probe

- `npm run build`: exit 0 (.llm/logs/fkb-gate-build.log).
- `npm run preflight`: exit 0 (.llm/logs/fkb-gate-preflight.log).
- `npm test`: exit 1 (.llm/logs/fkb-gate-test.log) — every spec test passed
  (zero `not ok` in the whole chain); the only red was check-lint: the eslint
  assertion and the jscpd clone named above, both fixed and check-lint green
  again in `af6c1da1`. The full chain has not been re-run: per the
  orchestrator's order it waits for the quiet slot, together with the probe.
- Probe: not run. Owed once (src/env/runner.ts changed), in the later slot.
- Log copies to %TEMP%\glm-hourness-logs-1202\ with SHA-256: done for the
  fkb-* set at handback time.

## Loop record (all under .llm/logs/, main checkout)

- pre-fix: fkb-pre-hb 40/40 green, fkb-pre28-hb 20/20 green, fkb-pre-env
  60 runs 1 red, fkb-pre-scr 30/30 green (16-burner batches; 28-burner for
  pre28).
- post-fix: fkb-post-scr 30/30, fkb-post-hb 25 runs 1 red (pre-12s content),
  fkb-post-env 60/5 and fkb-post-env2 60/3 (intermediate content, fails
  fixed by later commits), fkb-post-env3 23 green (cut), fkb-post-env4 45
  runs 1 red (0xC0000142 spawn-init), fkb-rt-full 15/15 (mixed content),
  fkb-post-rt 12/12.

## Commits (branch zc/flake-handback, on local main e4da6214)

1. `5deadf93` flake 1: wait for the re-dispatch comment; until async-capable
2. `e1c23286` flake 2: shared removeRoot + tmp-dir.spec + guard migration + registration
3. `e8c9d174` flake 3: sleeper elapsed regex, deferred-form poll, journal shape
4. `e4ab2b7b` flake 3 (product): KILL_SETTLE_MS 1.5 s → 5 s
5. `96e18da6` flake 1: processed poll 4 s → 12 s
6. `bf12895b` flake 2 family: env-checks teardown through removeRoot
7. `925aeaa4` flake 3 (N17): drop sentence and queue-reason shapes
8. `ba2e14a6` fourth item: unload ordering + hang guard, not the 3.5 s clock
9. `af6c1da1` static-gate conformance (eslint assertion, jscpd dedup, runner prefix)

## Owed in the later slot

1. Full `npm test` chain re-run on this branch, expected fully green (the
   single red class it had is fixed; specs alone were green in the same run).
2. One full probe (src/env/runner.ts changed).
3. Optional fresh load batches on the final content if the orchestrator wants
   fuller post-fix numbers; the current post-fix loops are partial cuts
   (25/40, 45/60, 12/12) taken while nine lanes shared the machine.
