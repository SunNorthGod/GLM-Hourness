/**
 * The shared temp-tree remover (tests/tmp-dir.ts): it takes a nested tree
 * down, and on win32 it rides out a concurrent writer re-creating entries
 * inside the tree — the shape of the guard row's late journal append
 * (src/memory/audit.ts) that produced guard-scratch-worker's ENOTEMPTY in a
 * full chain under load. A child process stands in for that writer: the
 * outer retry only fires when the writer outlasts rmSync's own budget,
 * which cannot be forced deterministically, so the pin holds the contract
 * (no error, the tree gone once the writer is done) rather than the
 * retry's firing.
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { removeRoot } from './tmp-dir.ts'

test('removeRoot takes a nested tree down; a second call on the gone root stays quiet', async () => {
  const root = mkdtempSync(join(tmpdir(), 'tmp-dir-'))
  mkdirSync(join(root, 'deep', 'deeper'), { recursive: true })
  writeFileSync(join(root, 'deep', 'deeper', 'leaf.txt'), 'x')
  await removeRoot(root)
  assert.equal(existsSync(root), false, 'the tree is gone')
  await removeRoot(root)
  assert.equal(existsSync(root), false, 'the second call stays quiet')
})

test('removeRoot rides out a concurrent writer re-creating entries inside the tree', { skip: process.platform !== 'win32' }, async () => {
  const root = mkdtempSync(join(tmpdir(), 'tmp-dir-'))
  mkdirSync(join(root, 'deep'), { recursive: true })
  // A file every 20ms for 600ms: the writer lands entries while the removal runs.
  const writer = spawn(process.execPath, ['-e', `const {mkdirSync, writeFileSync} = require('fs'); const deep = ${JSON.stringify(join(root, 'deep'))}; const leaf = ${JSON.stringify(join(root, 'deep', 'late.txt'))}; const end = Date.now() + 600; const tick = () => { if (Date.now() >= end) return; mkdirSync(deep, { recursive: true }); writeFileSync(leaf, 'x'); setTimeout(tick, 20) }; tick()`], { stdio: 'ignore' })
  await removeRoot(root)
  await new Promise(done => { writer.once('exit', done) })
  await removeRoot(root)
  assert.equal(existsSync(root), false, 'the tree is gone once the writer is done')
})
