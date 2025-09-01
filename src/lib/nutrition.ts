import { Food, Recipe, RecipeItem, MealItem } from '@prisma/client'

export interface NutritionInfo {
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber?: number
  sugar?: number
  sodium?: number
}

export interface MealItemWithRelations extends MealItem {
  food?: Food
  recipe?: Recipe & {
    recipeItems: (RecipeItem & {
      food: Food
    })[]
  }
  itemName: string
  estimatedCalories?: number | null
  notes?: string | null
}

export function calculateFoodNutrition(food: Food, quantity: number): NutritionInfo {
  const factor = quantity / 100 // quantity is in grams, nutrition is per 100g
  
  return {
    calories: food.caloriesPer100g * factor,
    protein: food.proteinPer100g * factor,
    carbs: food.carbsPer100g * factor,
    fat: food.fatPer100g * factor,
    fiber: food.fiberPer100g ? food.fiberPer100g * factor : undefined,
    sugar: food.sugarPer100g ? food.sugarPer100g * factor : undefined,
    sodium: food.sodiumPer100g ? food.sodiumPer100g * factor : undefined,
  }
}

export function calculateRecipeNutrition(recipe: Recipe & {
  recipeItems: (RecipeItem & { food: Food })[]
}): NutritionInfo {
  const totalNutrition = recipe.recipeItems.reduce((total, item) => {
    const itemNutrition = calculateFoodNutrition(item.food, item.quantity)
    
    return {
      calories: total.calories + itemNutrition.calories,
      protein: total.protein + itemNutrition.protein,
      carbs: total.carbs + itemNutrition.carbs,
      fat: total.fat + itemNutrition.fat,
      fiber: (total.fiber || 0) + (itemNutrition.fiber || 0),
      sugar: (total.sugar || 0) + (itemNutrition.sugar || 0),
      sodium: (total.sodium || 0) + (itemNutrition.sodium || 0),
    }
  }, {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0,
  })
  
  return {
    ...totalNutrition,
    fiber: totalNutrition.fiber || undefined,
    sugar: totalNutrition.sugar || undefined,
    sodium: totalNutrition.sodium || undefined,
  }
}

export function calculateMealItemNutrition(mealItem: MealItemWithRelations): NutritionInfo {
  if (mealItem.food && mealItem.quantity) {
    return calculateFoodNutrition(mealItem.food, mealItem.quantity)
  } else if (mealItem.recipe && mealItem.quantity) {
    const recipeNutrition = calculateRecipeNutrition(mealItem.recipe)
    const servingFactor = mealItem.quantity // quantity represents serving size for recipes
    
    return {
      calories: recipeNutrition.calories * servingFactor / mealItem.recipe.servings,
      protein: recipeNutrition.protein * servingFactor / mealItem.recipe.servings,
      carbs: recipeNutrition.carbs * servingFactor / mealItem.recipe.servings,
      fat: recipeNutrition.fat * servingFactor / mealItem.recipe.servings,
      fiber: recipeNutrition.fiber ? recipeNutrition.fiber * servingFactor / mealItem.recipe.servings : undefined,
      sugar: recipeNutrition.sugar ? recipeNutrition.sugar * servingFactor / mealItem.recipe.servings : undefined,
      sodium: recipeNutrition.sodium ? recipeNutrition.sodium * servingFactor / mealItem.recipe.servings : undefined,
    }
  } else if (mealItem.estimatedCalories) {
    // Simple meal with estimated calories
    return {
      calories: mealItem.estimatedCalories,
      protein: 0,
      carbs: 0,
      fat: 0
    }
  }
  
  // Simple meal without nutrition info
  return { calories: 0, protein: 0, carbs: 0, fat: 0 }
}

export function calculateDailyNutrition(mealItems: MealItemWithRelations[]): NutritionInfo {
  return mealItems.reduce((total, mealItem) => {
    const itemNutrition = calculateMealItemNutrition(mealItem)
    
    return {
      calories: total.calories + itemNutrition.calories,
      protein: total.protein + itemNutrition.protein,
      carbs: total.carbs + itemNutrition.carbs,
      fat: total.fat + itemNutrition.fat,
      fiber: (total.fiber || 0) + (itemNutrition.fiber || 0),
      sugar: (total.sugar || 0) + (itemNutrition.sugar || 0),
      sodium: (total.sodium || 0) + (itemNutrition.sodium || 0),
    }
  }, {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0,
  })
}

export function formatNutritionValue(value: number | undefined, unit: string): string {
  if (value === undefined) return '-'
  return `${Math.round(value * 10) / 10}${unit}`
}