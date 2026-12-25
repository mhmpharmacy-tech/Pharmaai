import { equivalentStrength } from './strictStrength';
export interface ComponentStrength { ingredientId: string; strength: string }
/** IDs must come from a reviewed ingredient dictionary, including salt identity. */
export function equivalentCombination(a: readonly ComponentStrength[], b: readonly ComponentStrength[]): boolean {
  if (a.length < 2 || a.length !== b.length || a.length > 16) return false;
  const index = new Map<string,string>();
  for (const component of a) {
    if (!component.ingredientId.trim() || index.has(component.ingredientId)) return false;
    index.set(component.ingredientId,component.strength);
  }
  const seen = new Set<string>();
  for (const component of b) {
    const expected = index.get(component.ingredientId);
    if (expected === undefined || seen.has(component.ingredientId) || !equivalentStrength(expected,component.strength)) return false;
    seen.add(component.ingredientId);
  }
  return seen.size === index.size;
}
