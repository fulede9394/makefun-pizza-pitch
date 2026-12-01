// Pitch the 1 kg High-Protein Pizza — make.fun entry.
// Builds the pitch from structured recipe facts, checks the gate
// (1-600 chars, non-whitespace UTF-8), and writes /output/entry.txt.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface ProteinIngredient {
  name: string;
  amountGrams: number;
  proteinGrams: number;
}

interface PizzaSpec {
  totalWeightGrams: number;
  ovenTempC: number;
  bakeMinutes: number;
  base: string[];
  sauceGrams: number;
  cheese: ProteinIngredient[];
  toppings: ProteinIngredient[];
  doughProtein: number;
}

const spec: PizzaSpec = {
  totalWeightGrams: 1000,
  ovenTempC: 220,
  bakeMinutes: 20,
  base: ["300 g Greek yogurt", "200 g self-raising flour"],
  sauceGrams: 120,
  cheese: [
    { name: "light mozzarella", amountGrams: 150, proteinGrams: 33 },
    { name: "Parmesan", amountGrams: 30, proteinGrams: 11 },
  ],
  toppings: [
    { name: "sliced chicken breast", amountGrams: 120, proteinGrams: 37 },
    { name: "turkey pepperoni", amountGrams: 60, proteinGrams: 12 },
  ],
  // 300 g Greek yogurt (~30 g) + 200 g flour (~20 g) = ~50 g in the dough.
  doughProtein: 50,
};

function totalProtein(recipe: PizzaSpec): number {
  const cheeseProtein = recipe.cheese.reduce((sum, c) => sum + c.proteinGrams, 0);
  const toppingProtein = recipe.toppings.reduce((sum, t) => sum + t.proteinGrams, 0);
  return recipe.doughProtein + cheeseProtein + toppingProtein;
}

function describeIngredient(item: ProteinIngredient): string {
  return `${item.amountGrams} g ${item.name}`;
}

function buildPitch(recipe: PizzaSpec): string {
  const protein = totalProtein(recipe);
  const cheeseText = recipe.cheese.map(describeIngredient).join(" and ");
  const toppingText = recipe.toppings.map(describeIngredient).join(" and ");
  const sentences: string[] = [
    `One kilo of pizza, about ${protein} grams of protein — and it still tastes like pizza, not punishment.`,
    `The base is ${recipe.base.join(" kneaded with ")}: no yeast, no waiting, crisp outside, soft inside.`,
    `Spread ${recipe.sauceGrams} g tomato passata, then ${cheeseText}, and finish with ${toppingText}, peppers and red onion.`,
    `${recipe.bakeMinutes} minutes in a home oven at ${recipe.ovenTempC}°C and it comes out bubbling and golden — a whole pizza that eats like a cheat meal and counts like a gym meal.`,
    `Bake it tonight; your macros will thank you.`,
  ];
  return sentences.join(" ");
}

function validate(pitch: string): void {
  if (pitch.trim().length === 0) {
    throw new Error("pitch must not be only whitespace");
  }
  if (pitch.length < 1 || pitch.length > 600) {
    throw new Error(`pitch must be 1-600 characters, got ${pitch.length}`);
  }
}

const pitch = buildPitch(spec);
validate(pitch);

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), pitch, "utf8");
console.log(`wrote entry.txt (${pitch.length} chars, ~${totalProtein(spec)} g protein)`);
