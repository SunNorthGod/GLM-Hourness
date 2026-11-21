/**
 * Client half of the GLM channel package (the client face of dsh-glm-zcode,
 * docs/DESIGN.md §2.3): the settings section and the composer pill
 * (./channel.js).
 * scripts/build-ui.mjs bundles this entry into packages/glm/ui/client.js
 * for window.__ModuleLoader__; React and ui-primitives come from the DSH
 * client module table (docs/DEVELOPMENT.md §5.6).
 */
import { installChannel } from './channel.js'

/**
 * Client services the channel uses; the nested Remote namespace is declared
 * with its root and its members (docs/DEVELOPMENT.md §5.7). `sessions` reads
 * the memory row's `hournessMemory` projection — the userJournal pointer the
 * quota facts hang beside; `remote.workspaceFiles` reads that journal
 * (ui/src/glm-quota.ts).
 */
export const inject = ['slots', 'sessions', 'remote', 'remote.commands', 'remote.workspaceFiles']

export function apply(ctx) {
  return installChannel(ctx)
}
