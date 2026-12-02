/**
 * The native channel's model catalog. GLM models: thinking efforts
 * low/high/max per the ZCode training distribution (GLM-5.3 folds "off" into
 * low), default max_tokens 32000.
 */
import { OFFICIAL_GLM_MODEL_IDS } from './zcode-wire.ts'

/** GLM thinking efforts in the ZCode distribution: low / high / max. */
export const GLM_REASONING_EFFORTS = [
  { id: 'low', name: 'Low', description: 'Routine or latency-sensitive tasks; also the floor when thinking cannot be disabled.' },
  { id: 'high', name: 'High', description: 'The default balance for most tasks.' },
  { id: 'max', name: 'Max', description: 'Reserve for the hardest quality-first tasks.' },
] as const

/** The effort a request runs when neither the session nor the request names one (`resolveModel` declares it to DSH as `defaultEffort`, DESIGN.md §4.6). */
export const GLM_DEFAULT_EFFORT = 'high' as const

/** The output cap the channel declares to DSH (DSH's own budget input; the coding-plan wire value follows ZCodeModelRule). */
export const GLM_DEFAULT_MAX_TOKENS = 32000

export interface GlmModelEntry {
  readonly id: string
  readonly name: string
  readonly inputModalities: readonly ('text' | 'image')[]
}

/**
 * Shared GLM model catalog: both Coding Plan and Start Plan expose GLM-5.4
 * (multimodal), GLM-5.3 (text-only) and GLM-5.3-Flash (multimodal), in the
 * order the upstream package list shows (GLM-5.4 first, ZCode 4.1.2).
 */
export const GLM_MODELS: readonly GlmModelEntry[] = [
  { id: 'glm-5.4', name: 'GLM-5.4', inputModalities: ['text', 'image'] },
  { id: 'glm-5.3', name: 'GLM-5.3', inputModalities: ['text'] },
  { id: 'glm-5.3-flash', name: 'GLM-5.3-Flash', inputModalities: ['text', 'image'] },
]

/** Declared input modalities of one model id; ids outside the catalog are text-only. */
export function glmInputModalities(model: string): ReadonlyArray<'text' | 'image'> {
  const lower = model.toLowerCase()
  return GLM_MODELS.find(entry => entry.id === lower)?.inputModalities ?? ['text']
}

/** What the ZCode built-in catalog says about one model, as far as the request needs it. */
export interface ZcodeModelRule {
  /** `properties.contextWindow`. */
  readonly contextWindow: number
  /** `optionSpecs.maxOutputTokens.max`. */
  readonly maxOutputTokens: number
  /** `optionSpecs.reasoningLevel.values`; the first is the auxiliary level (3.16.3 `PP`). */
  readonly reasoningLevels: readonly string[]
  /** The anthropic-messages option map for one reasoning level (`modelApiRules[].optionSpecs.reasoningLevel.map`). */
  optionPatch(reasoningLevel: string): Readonly<Record<string, unknown>>
}

/**
 * The request rule of the GLM-5.3 family and of GLM-5.4 — one table, two
 * sources. GLM-5.3: the ZCode built-in catalog's model rule
 * `.*glm-5\.3.*` (revision 33 open-source tree; the installed 3.17.2
 * catalog revision 43 is identical, docs/FACTS.md §1). GLM-5.4: the
 * official model page and the official Coding Plan "how to switch models"
 * page (docs.bigmodel.cn, live 2026-11-23): context 1,000,000, output
 * 128K, effort levels low/high/max, the same parameter names
 * (`thinking.type`, `output_config.effort`). This differs from the
 * upstream catalog on purpose: ZCode 4.1.2 (revision 47) has no model rule
 * for GLM-5.4, so a request for it would fall to the DSH defaults — no
 * thinking map, no 128,000 output cap. The channel carries its rules
 * itself and does not depend on the host catalog, the established
 * `zcode-3171-follow` practice.
 */
const GLM_RULE: ZcodeModelRule = {
  contextWindow: 1_000_000,
  maxOutputTokens: 128_000,
  reasoningLevels: ['low', 'high', 'max'],
  optionPatch: reasoningLevel => ({ thinking: { type: 'enabled' }, output_config: { effort: reasoningLevel } }),
}
const GLM_53_MATCH = /^.*glm-5\.3.*$/iu
const GLM_54_MATCH = /^.*glm-5\.4.*$/iu

/**
 * The context window the channel declares to DSH, from the glm-llm row's
 * config `contextWindow` (docs/DESIGN.md §4.6): default 512000 (the person,
 * 2026-11-05), at least the catalog's output maximum of one step and at most
 * the catalog's window. A step's output budget takes the smaller of this
 * window and the catalog's.
 */
export const GLM_CONTEXT_WINDOW = { default: 512_000, min: GLM_RULE.maxOutputTokens, max: GLM_RULE.contextWindow } as const

/** The catalog rule of one model id; undefined outside the GLM-5.3 family and GLM-5.4 (the request then keeps the DSH values). */
export function zcodeModelRule(model: string): ZcodeModelRule | undefined {
  return GLM_53_MATCH.test(model) || GLM_54_MATCH.test(model) ? GLM_RULE : undefined
}

const OFFICIAL_IDS = new Map(OFFICIAL_GLM_MODEL_IDS.map(id => [id.toLowerCase(), id]))

/** The model id on the wire: the official casing of a known GLM id (3.16.3 `normalizeOfficialGlmModelId` `GZt` @526265), else unchanged. */
export function zcodeWireModelId(model: string): string {
  return OFFICIAL_IDS.get(model.toLowerCase()) ?? model
}
