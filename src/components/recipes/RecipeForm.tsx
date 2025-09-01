'use client'

import React, { useState } from 'react'
import { Food, Recipe, RecipeItem } from '@prisma/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { RecipeInput } from '@/lib/validations'

interface RecipeWithItems extends Recipe {
  recipeItems: (RecipeItem & { food: Food })[]
}

interface RecipeFormProps {
  recipe?: RecipeWithItems
  foods: Food[]
  onSubmit: (data: RecipeInput) => Promise<void>
  onCancel: () => void
}

export function RecipeForm({ recipe, foods, onSubmit, onCancel }: RecipeFormProps) {
  const [formData, setFormData] = useState<RecipeInput>({
    name: recipe?.name || '',
    instructions: recipe?.instructions || '',
    servings: recipe?.servings || 1,
    prepTimeMinutes: recipe?.prepTimeMinutes || 0,
    cookTimeMinutes: recipe?.cookTimeMinutes || 0,
    recipeItems: recipe?.recipeItems.map(item => ({
      foodId: item.foodId,
      quantity: item.quantity
    })) || [{ foodId: '', quantity: 0 }]
  })
  
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})
    
    try {
      await onSubmit(formData)
    } catch (error) {
      if (error instanceof Error) {
        setErrors({ general: error.message })
      }
    } finally {
      setLoading(false)
    }
  }
  
  const handleChange = (field: keyof Omit<RecipeInput, 'recipeItems'>) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const value = e.target.type === 'number' ? parseInt(e.target.value) || 0 : e.target.value
    setFormData(prev => ({ ...prev, [field]: value }))
  }
  
  const addIngredient = () => {
    setFormData(prev => ({
      ...prev,
      recipeItems: [...prev.recipeItems, { foodId: '', quantity: 0 }]
    }))
  }
  
  const removeIngredient = (index: number) => {
    setFormData(prev => ({
      ...prev,
      recipeItems: prev.recipeItems.filter((_, i) => i !== index)
    }))
  }
  
  const updateIngredient = (index: number, field: 'foodId' | 'quantity', value: string | number) => {
    setFormData(prev => ({
      ...prev,
      recipeItems: prev.recipeItems.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }))
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Recipe Name *"
        value={formData.name}
        onChange={handleChange('name')}
        error={errors.name}
        required
      />
      
      <div className="grid grid-cols-3 gap-4">
        <Input
          label="Servings *"
          type="number"
          min="1"
          value={formData.servings}
          onChange={handleChange('servings')}
          error={errors.servings}
          required
        />
        <Input
          label="Prep Time (min)"
          type="number"
          min="0"
          value={formData.prepTimeMinutes}
          onChange={handleChange('prepTimeMinutes')}
          error={errors.prepTimeMinutes}
        />
        <Input
          label="Cook Time (min)"
          type="number"
          min="0"
          value={formData.cookTimeMinutes}
          onChange={handleChange('cookTimeMinutes')}
          error={errors.cookTimeMinutes}
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Instructions
        </label>
        <textarea
          value={formData.instructions}
          onChange={handleChange('instructions')}
          rows={4}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          placeholder="Enter cooking instructions..."
        />
      </div>
      
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-900">Ingredients</h3>
          <Button type="button" size="sm" onClick={addIngredient}>
            Add Ingredient
          </Button>
        </div>
        
        <div className="space-y-3">
          {formData.recipeItems.map((item, index) => (
            <div key={index} className="flex items-end space-x-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Food
                </label>
                <select
                  value={item.foodId}
                  onChange={(e) => updateIngredient(index, 'foodId', e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  required
                >
                  <option value="">Select a food...</option>
                  {foods.map((food) => (
                    <option key={food.id} value={food.id}>
                      {food.name} {food.brand && `(${food.brand})`}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="w-24">
                <Input
                  label="Quantity (g)"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={item.quantity}
                  onChange={(e) => updateIngredient(index, 'quantity', parseFloat(e.target.value) || 0)}
                  required
                />
              </div>
              
              {formData.recipeItems.length > 1 && (
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() => removeIngredient(index)}
                >
                  Remove
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {errors.general && (
        <p className="text-sm text-red-600">{errors.general}</p>
      )}
      
      <div className="flex justify-end space-x-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : recipe ? 'Update Recipe' : 'Add Recipe'}
        </Button>
      </div>
    </form>
  )
}