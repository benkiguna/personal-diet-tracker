import { z } from 'zod'

export const foodSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  brand: z.string().optional(),
  barcode: z.string().optional(),
  caloriesPer100g: z.number().min(0, 'Calories must be positive'),
  proteinPer100g: z.number().min(0, 'Protein must be positive'),
  carbsPer100g: z.number().min(0, 'Carbs must be positive'),
  fatPer100g: z.number().min(0, 'Fat must be positive'),
  fiberPer100g: z.number().min(0, 'Fiber must be positive').optional(),
  sugarPer100g: z.number().min(0, 'Sugar must be positive').optional(),
  sodiumPer100g: z.number().min(0, 'Sodium must be positive').optional(),
})

export const recipeItemSchema = z.object({
  foodId: z.string(),
  quantity: z.number().min(0.1, 'Quantity must be at least 0.1g'),
})

export const recipeSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  instructions: z.string().optional(),
  servings: z.number().min(1, 'Servings must be at least 1'),
  prepTimeMinutes: z.number().min(0, 'Prep time must be positive').optional(),
  cookTimeMinutes: z.number().min(0, 'Cook time must be positive').optional(),
  recipeItems: z.array(recipeItemSchema).min(1, 'At least one ingredient is required'),
})

// Simple meal item schema (meal-first approach)
export const simpleMealItemSchema = z.object({
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']),
  itemName: z.string().min(1, 'Item name is required'),
  estimatedCalories: z.number().min(0, 'Calories must be positive').optional(),
  notes: z.string().optional(),
})

// Detailed meal item schema (for when linking to foods/recipes)
export const detailedMealItemSchema = z.object({
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']),
  itemName: z.string().min(1, 'Item name is required'),
  estimatedCalories: z.number().min(0, 'Calories must be positive').optional(),
  notes: z.string().optional(),
  foodId: z.string().optional(),
  recipeId: z.string().optional(),
  quantity: z.number().min(0.1, 'Quantity must be at least 0.1').optional(),
}).refine(data => {
  // If foodId or recipeId is provided, quantity is required
  if (data.foodId || data.recipeId) {
    return data.quantity !== undefined && data.quantity > 0;
  }
  return true;
}, {
  message: 'Quantity is required when linking to food or recipe',
})

// Union type for flexibility
export const mealItemSchema = z.union([simpleMealItemSchema, detailedMealItemSchema])

export const dailyMenuSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  mealItems: z.array(mealItemSchema),
})

export type FoodInput = z.infer<typeof foodSchema>
export type RecipeInput = z.infer<typeof recipeSchema>
export type SimpleMealItemInput = z.infer<typeof simpleMealItemSchema>
export type DetailedMealItemInput = z.infer<typeof detailedMealItemSchema>
export type MealItemInput = z.infer<typeof mealItemSchema>
export type DailyMenuInput = z.infer<typeof dailyMenuSchema>