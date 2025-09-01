'use client'

import React, { useState } from 'react'
import { Food, Recipe, RecipeItem, MealType } from '@prisma/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { MealItemInput } from '@/lib/validations'

interface RecipeWithItems extends Recipe {
  recipeItems: (RecipeItem & { food: Food })[]
}

interface MealPlanFormProps {
  foods: Food[]
  recipes: RecipeWithItems[]
  onAddMealItem: (mealItem: MealItemInput) => void
  onCancel: () => void
}

export function MealPlanForm({ foods, recipes, onAddMealItem, onCancel }: MealPlanFormProps) {
  const [mealType, setMealType] = useState<MealType>('BREAKFAST')
  const [itemType, setItemType] = useState<'food' | 'recipe'>('food')
  const [selectedId, setSelectedId] = useState('')
  const [quantity, setQuantity] = useState(0)
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const mealItem: MealItemInput = {
      mealType,
      quantity,
      ...(itemType === 'food' ? { foodId: selectedId } : { recipeId: selectedId })
    }
    
    onAddMealItem(mealItem)
    
    // Reset form
    setSelectedId('')
    setQuantity(0)
  }
  
  const selectedItem = itemType === 'food' 
    ? foods.find(f => f.id === selectedId)
    : recipes.find(r => r.id === selectedId)
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Meal Type
          </label>
          <select
            value={mealType}
            onChange={(e) => setMealType(e.target.value as MealType)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="BREAKFAST">🌅 Breakfast</option>
            <option value="LUNCH">🌞 Lunch</option>
            <option value="DINNER">🌆 Dinner</option>
            <option value="SNACK">🍎 Snack</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Item Type
          </label>
          <select
            value={itemType}
            onChange={(e) => {
              setItemType(e.target.value as 'food' | 'recipe')
              setSelectedId('')
            }}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="food">Food</option>
            <option value="recipe">Recipe</option>
          </select>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select {itemType === 'food' ? 'Food' : 'Recipe'}
        </label>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          required
        >
          <option value="">Choose a {itemType}...</option>
          {itemType === 'food' ? (
            foods.map((food) => (
              <option key={food.id} value={food.id}>
                {food.name} {food.brand && `(${food.brand})`}
              </option>
            ))
          ) : (
            recipes.map((recipe) => (
              <option key={recipe.id} value={recipe.id}>
                {recipe.name} ({recipe.servings} servings)
              </option>
            ))
          )}
        </select>
      </div>
      
      <Input
        label={itemType === 'food' ? 'Quantity (g)' : 'Serving Size'}
        type="number"
        step="0.1"
        min="0.1"
        value={quantity}
        onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
        placeholder={itemType === 'food' ? 'Enter weight in grams' : 'Enter serving size (e.g., 1 for one serving)'}
        required
      />
      
      {selectedItem && (
        <div className="bg-gray-50 p-3 rounded-md text-sm">
          <h4 className="font-medium text-gray-900">{selectedItem.name}</h4>
          {itemType === 'food' && quantity > 0 && (
            <div className="mt-1 text-gray-600 space-x-2">
              <span>{Math.round((selectedItem as Food).caloriesPer100g * quantity / 100)} cal</span>
              <span>{Math.round((selectedItem as Food).proteinPer100g * quantity / 100)}g protein</span>
              <span>{Math.round((selectedItem as Food).carbsPer100g * quantity / 100)}g carbs</span>
              <span>{Math.round((selectedItem as Food).fatPer100g * quantity / 100)}g fat</span>
            </div>
          )}
        </div>
      )}
      
      <div className="flex justify-end space-x-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!selectedId || quantity <= 0}>
          Add to Meal
        </Button>
      </div>
    </form>
  )
}