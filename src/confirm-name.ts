const open = `["'“„«‘]\\s?`
const close = `\\s?["'”“»’]`

/**
 * What a label says before and after the name it quotes: `Type "acme" to confirm` gives "Type" and "to confirm".
 * All of it comes before when it doesn't quote the name.
 */
export function splitLabel(label: string, name: string): [before: string, after: string] {
  const quoted = new RegExp(open + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + close).exec(label)
  if (!quoted) return [label, ""]
  return [label.slice(0, quoted.index).trim(), label.slice(quoted.index + quoted[0].length).trim()]
}
