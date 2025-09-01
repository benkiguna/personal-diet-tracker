'use client'

import React from 'react'
import { Recipe, RecipeItem, Food } from '@prisma/client'
import { Button } from '@/components/ui/Button'
import { calculateRecipeNutrition, formatNutritionValue } from '@/lib/nutrition'

interface RecipeWithItems extends Recipe {
  recipeItems: (RecipeItem & { food: Food })[]
}

interface RecipeListProps {
  recipes: RecipeWithItems[]
  onEdit: (recipe: RecipeWithItems) => void
  onDelete: (recipe: RecipeWithItems) => void
  loading?: boolean
}

export function RecipeList({ recipes, onEdit, onDelete, loading }: RecipeListProps) {
  if (loading) {
    return (
      <div className="animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white p-4 rounded-lg shadow-sm border mb-3">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    )
  }
  
  if (recipes.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No recipes found. Create your first recipe to get started.</p>
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      {recipes.map((recipe) => {
        const nutrition = calculateRecipeNutrition(recipe)
        const nutritionPerServing = {
          calories: nutrition.calories / recipe.servings,
          protein: nutrition.protein / recipe.servings,
          carbs: nutrition.carbs / recipe.servings,
          fat: nutrition.fat / recipe.servings,
        }
        
        return (
          <div
            key={recipe.id}
            className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {recipe.name}
                </h3>
                
                <div className="text-sm text-gray-600 space-y-1 mb-3">
                  <div className="flex items-center space-x-4">
                    <span>🍽️ {recipe.servings} servings</span>
                    {recipe.prepTimeMinutes && recipe.prepTimeMinutes > 0 && (
                      <span>⏱️ {recipe.prepTimeMinutes} min prep</span>
                    )}
                    {recipe.cookTimeMinutes && recipe.cookTimeMinutes > 0 && (
                      <span>🔥 {recipe.cookTimeMinutes} min cook</span>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <span>{formatNutritionValue(nutritionPerServing.calories, ' cal/serving')}</span>
                    <span>{formatNutritionValue(nutritionPerServing.protein, 'g protein')}</span>
                    <span>{formatNutritionValue(nutritionPerServing.carbs, 'g carbs')}</span>
                    <span>{formatNutritionValue(nutritionPerServing.fat, 'g fat')}</span>
                  </div>
                </div>
                
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-1">Ingredients:</p>
                  <div className="space-y-1">
                    {recipe.recipeItems.map((item, index) => (
                      <div key={index} className="flex items-center text-xs">
                        <span className="w-2 h-2 bg-gray-300 rounded-full mr-2"></span>
                        {item.quantity}g {item.food.name}
                        {item.food.brand && <span className="text-gray-500 ml-1">({item.food.brand})</span>}
                      </div>
                    ))}
                  </div>
                </div>
                
                {recipe.instructions && (
                  <div className="mt-3 text-sm text-gray-600">
                    <p className="font-medium mb-1">Instructions:</p>
                    <p className="text-xs bg-gray-50 p-2 rounded line-clamp-3">
                      {recipe.instructions}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex space-x-2 ml-4">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onEdit(recipe)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => onDelete(recipe)}
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}