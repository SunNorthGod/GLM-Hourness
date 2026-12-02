/**
 * The configuration stamp of a calibration run (docs/ORCHESTRATION.md
 * §10.5.1; reading-digest 2026-11-20 ②; the model arms 2026-12-02, the
 * GLM-5.4 generation change): the profile's row composition an overlay
 * patch leaves in force and the model arms the batch ran (id, generation,
 * thinking effort), as data the batch's results.json and every run's
 * result.json carry, so a comparison refuses across configurations —
 * across prompt rows and across model generations and thinking efforts
 * alike.
 *
 * Pure functions; the patch text is the one the runner writes
 * (`calibrate.patch.yml` / the probe's patch rows), so the stamp is exactly
 * what the run booted with. The known-model table is the channel's catalog
 * (`src/glm-llm/models.ts`, read from its build output, the way the
 * calibrate scripts read glm-llm).
 */
import { GLM_DEFAULT_EFFORT, GLM_MODELS } from '../../packages/glm/dist/glm-llm/models.js'

/**
 * The rows of an overlay patch: every `- id: <row>` line with the
 * `disabled: <bool>` line that follows it when there is one (a row without
 * one is enabled). Inserted rows (`- insert:`) are indented one step deeper;
 * their ids are stamped the same way. One row is `{id, enabled}`.
 * @param {string} patchText the overlay patch as the runner wrote it
 * @returns {Array<{id: string, enabled: boolean}>}
 */
export function profileStampOf(patchText) {
  const rows = []
  for (const line of patchText.split('\n')) {
    const id = /^\s*-\s+id:\s*(\S+)\s*$/.exec(line)?.[1]
    if (id !== undefined) {
      rows.push({ id, enabled: true })
      continue
    }
    const disabled = /^\s*disabled:\s*(true|false)\s*$/.exec(line)?.[1]
    if (disabled !== undefined && rows.length > 0) {
      const last = rows[rows.length - 1]
      rows[rows.length - 1] = { id: last.id, enabled: disabled === 'false' }
    }
  }
  return rows
}

/**
 * The generation of one model id, from the channel's catalog:
 * `glm-5.3-flash` -> `5.3`. The match is case-insensitive like the
 * channel's own (`glmInputModalities`), and the generation is read from the
 * catalog's id — so an id the catalog does not know reads as `null`. The
 * stamp never guesses a generation the catalog does not vouch for; a reader
 * treats `null` as not recorded.
 * @param {string} model the model id as the arm's config named it
 * @returns {string | null}
 */
export function generationOf(model) {
  const known = GLM_MODELS.find(entry => entry.id === model.toLowerCase())?.id
  return known === undefined ? null : (/^glm-(\d+\.\d+)/.exec(known)?.[1] ?? null)
}

/**
 * The stamp of one model arm: the id as the arm's config named it, its
 * generation (`generationOf`), and the thinking effort the arm's requests
 * actually carry — the channel declares one default effort
 * (`GLM_DEFAULT_EFFORT`, `resolveModel`'s `defaultEffort`, DESIGN.md §4.6)
 * and the runner sets none, so every request goes out with it as
 * `output_config.effort`.
 * @param {string} model the model id as the arm's config named it
 * @returns {{id: string, generation: string | null, effort: string}}
 */
export function modelArmStampOf(model) {
  return { id: model, generation: generationOf(model), effort: GLM_DEFAULT_EFFORT }
}

/**
 * The configuration of one batch's results.json, as the comparison reads it:
 * the commit and its dirtiness, what was run, the row stamp and the model
 * arms. Fields an older batch never wrote read as `null`, so a comparison
 * against one refuses on every difference it cannot vouch for.
 * @param {Record<string, unknown>} results a parsed results.json
 * @returns {Record<string, unknown>}
 */
export function configOf(results) {
  const options = typeof results.options === 'object' && results.options !== null ? results.options : {}
  return {
    commit: results.commit ?? null,
    dirty: results.dirty ?? null,
    arm: options.arm ?? null,
    permission: options.permission ?? null,
    tasks: [...(Array.isArray(options.tasks) ? options.tasks : [])].sort(),
    models: [...(Array.isArray(options.models) ? options.models : [])].sort(),
    repeat: options.repeat ?? null,
    bounds: options.bounds ?? null,
    rows: Array.isArray(results.profile?.rows) ? results.profile.rows : null,
    modelArms: Array.isArray(results.profile?.models) ? results.profile.models : null,
  }
}

/** One difference the comparison refuses on, with both sides in it. */
const field = (key, a, b) => `${key}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`

/** Rows and model arms compare by id regardless of order; not recorded reads as null. */
const byId = entries => Array.isArray(entries) ? [...entries].sort((x, y) => String(x.id).localeCompare(String(y.id))) : null

/**
 * The differences that make two batches incomparable (reading-digest
 * 2026-11-20 ②): every key of the configuration that differs, the row stamp
 * and the model arms compared by id regardless of order. An empty list means
 * the two stand on the same configuration and their numbers may be laid
 * side by side. Two batches that both predate a field compare as equal on
 * it; a batch that has it against one that does not is a difference.
 * @param {Record<string, unknown>} a configOf of one batch
 * @param {Record<string, unknown>} b configOf of the other
 * @returns {readonly string[]}
 */
export function configDiff(a, b) {
  const differences = []
  for (const key of ['commit', 'dirty', 'arm', 'permission', 'repeat', 'bounds']) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) differences.push(field(key, a[key], b[key]))
  }
  for (const key of ['tasks', 'models']) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) differences.push(field(key, a[key], b[key]))
  }
  if (JSON.stringify(byId(a.rows)) !== JSON.stringify(byId(b.rows))) differences.push(field('rows (profile 行组合)', a.rows, b.rows))
  if (JSON.stringify(byId(a.modelArms)) !== JSON.stringify(byId(b.modelArms))) differences.push(field('modelArms (模型臂)', a.modelArms, b.modelArms))
  return differences
}
