export type MakeModelSuggestion = { value: string; kind: 'make' | 'model' }

export function getMakeModelSuggestions(
  listings: { make?: string; model?: string }[],
  query: string,
): MakeModelSuggestion[] {
  const clean = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
  const needle = clean(query)
  if (!needle) return []
  const words = needle.split(/\s+/)
  const options = new Map<string, MakeModelSuggestion>()
  listings.forEach(car => {
    const make = String(car.make || '').trim()
    const model = String(car.model || '').trim()
    if (!make) return
    const makeKey = `make:${clean(make)}`
    if (!options.has(makeKey)) options.set(makeKey, { value: make, kind: 'make' })
    if (model) {
      const value = `${make} ${model}`
      const modelKey = `model:${clean(value)}`
      if (!options.has(modelKey)) options.set(modelKey, { value, kind: 'model' })
    }
  })
  return [...options.values()]
    .filter(option => words.every(word => clean(option.value).includes(word)))
    .sort((a, b) => {
      const prefix = Number(clean(b.value).startsWith(needle)) - Number(clean(a.value).startsWith(needle))
      return prefix || Number(a.kind === 'model') - Number(b.kind === 'model') ||
        a.value.localeCompare(b.value, undefined, { numeric: true })
    })
    .slice(0, 12)
}
