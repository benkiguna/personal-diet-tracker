'use client'

import React from 'react'
import { DailyMenu, MealItem, Food, Recipe, RecipeItem, MealType } from '@prisma/client'
import { Button } from '@/components/ui/Button'
import { calculateMealItemNutrition, calculateDailyNutrition, formatNutritionValue, MealItemWithRelations } from '@/lib/nutrition'
import { MealPlanSkeleton } from './MealPlanSkeleton'

interface RecipeWithItems extends Recipe {
  recipeItems: (RecipeItem & { food: Food })[]
}

interface MealItemWithRelations extends MealItem {
  food?: Food
  recipe?: RecipeWithItems
  itemName: string
  estimatedCalories?: number | null
  notes?: string | null
}

interface DailyMenuWithItems extends DailyMenu {
  mealItems: MealItemWithRelations[]
}

interface MealPlanViewProps {
  dailyMenu: DailyMenuWithItems | null
  onDeleteMealItem: (mealItemId: string) => void
  loading?: boolean
}

const mealTypeConfig = {
  BREAKFAST: { name: 'Breakfast', icon: '🌅', color: 'bg-yellow-50 border-yellow-200' },
  LUNCH: { name: 'Lunch', icon: '🌞', color: 'bg-blue-50 border-blue-200' },
  DINNER: { name: 'Dinner', icon: '🌆', color: 'bg-purple-50 border-purple-200' },
  SNACK: { name: 'Snack', icon: '🍎', color: 'bg-green-50 border-green-200' },
}

export function MealPlanView({ dailyMenu, onDeleteMealItem, loading = false }: MealPlanViewProps) {
  if (loading) {
    return <MealPlanSkeleton />
  }

  if (!dailyMenu || dailyMenu.mealItems.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No meals planned for this day. Add your first meal to get started.</p>
      </div>
    )
  }
  
  const groupedMeals = dailyMenu.mealItems.reduce((acc, item) => {
    if (!acc[item.mealType]) {
      acc[item.mealType] = []
    }
    acc[item.mealType].push(item)
    return acc
  }, {} as Record<MealType, MealItemWithRelations[]>)
  
  const dailyNutrition = calculateDailyNutrition(dailyMenu.mealItems)
  
  return (
    <div className="space-y-6">
      {/* Daily Summary */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Nutrition Summary</h3>
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {formatNutritionValue(dailyNutrition.calories, '')}
            </div>
            <div className="text-sm text-red-500">Calories</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {formatNutritionValue(dailyNutrition.protein, '')}g
            </div>
            <div className="text-sm text-blue-500">Protein</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {formatNutritionValue(dailyNutrition.carbs, '')}g
            </div>
            <div className="text-sm text-green-500">Carbs</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">
              {formatNutritionValue(dailyNutrition.fat, '')}g
            </div>
            <div className="text-sm text-yellow-500">Fat</div>
          </div>
        </div>
      </div>
      
      {/* Meals by Type */}
      {Object.entries(mealTypeConfig).map(([mealType, config]) => {
        const mealItems = groupedMeals[mealType as MealType] || []
        if (mealItems.length === 0) return null
        
        const mealNutrition = calculateDailyNutrition(mealItems)
        
        return (
          <div key={mealType} className={`rounded-lg border-2 ${config.color}`}>
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <span className="mr-2">{config.icon}</span>
                  {config.name}
                </h3>
                <div className="text-sm text-gray-600 space-x-4">
                  <span>{formatNutritionValue(mealNutrition.calories, ' cal')}</span>
                  <span>{formatNutritionValue(mealNutrition.protein, 'g protein')}</span>
                  <span>{formatNutritionValue(mealNutrition.carbs, 'g carbs')}</span>
                  <span>{formatNutritionValue(mealNutrition.fat, 'g fat')}</span>
                </div>
              </div>
            </div>
            
            <div className="p-4 space-y-3">
              {mealItems.map((item) => {
                const nutrition = calculateMealItemNutrition(item)
                const itemName = item.itemName || item.food?.name || item.recipe?.name || 'Unknown'
                const itemBrand = item.food?.brand
                
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-white p-3 rounded-md shadow-sm"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {itemName}
                        {itemBrand && <span className="ml-1 text-sm text-gray-500">({itemBrand})</span>}
                      </div>
                      <div className="text-sm text-gray-600 mt-1 space-x-3">
                        {item.quantity && (
                          <span>
                            {item.quantity}{item.food ? 'g' : ' serving' + (item.quantity > 1 ? 's' : '')}
                          </span>
                        )}
                        {item.estimatedCalories && (
                          <span>{item.estimatedCalories} cal (estimated)</span>
                        )}
                        {item.notes && (
                          <span className="text-gray-500">• {item.notes}</span>
                        )}
                        {item.food || item.recipe ? (
                          <>
                            <span>{formatNutritionValue(nutrition.calories, ' cal')}</span>
                            <span>{formatNutritionValue(nutrition.protein, 'g protein')}</span>
                            <span>{formatNutritionValue(nutrition.carbs, 'g carbs')}</span>
                            <span>{formatNutritionValue(nutrition.fat, 'g fat')}</span>
                          </>
                        ) : null}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => onDeleteMealItem(item.id)}
                    >
                      Remove
                    </Button>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}