import type { Ingredient, Meal } from '../store/useDietStore';

export type Macros = { calories: number; protein: number; carbs: number; fat: number };

export const r1 = (n: number) => Math.round(n * 10) / 10;

/** Macros of `grams` of an ingredient (its values are per 100 g). */
export const ingredientMacros = (ing: Ingredient, grams: number): Macros => {
  const f = grams / 100;
  return { calories: ing.calories * f, protein: ing.protein * f, carbs: ing.carbs * f, fat: ing.fat * f };
};

export const sumMacros = (list: Macros[]): Macros =>
  list.reduce(
    (t, m) => ({
      calories: t.calories + m.calories,
      protein: t.protein + m.protein,
      carbs: t.carbs + m.carbs,
      fat: t.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

/**
 * Macros of one serving of a dish. Ingredient-based dishes are computed from the
 * current ingredient data; manual dishes use their typed totals. A field is
 * undefined only for manual dishes where the user left it empty.
 */
export function mealMacros(meal: Meal, ingredients: Ingredient[]): Partial<Macros> {
  if (meal.snapshotMacros) return meal.snapshotMacros;
  if (!meal.items) {
    return { calories: meal.calories, protein: meal.protein, carbs: meal.carbs, fat: meal.fat };
  }
  return sumMacros(
    meal.items.flatMap((it) => {
      const ing = ingredients.find((i) => i.id === it.ingredientId);
      return ing ? [ingredientMacros(ing, it.grams)] : [];
    }),
  );
}
