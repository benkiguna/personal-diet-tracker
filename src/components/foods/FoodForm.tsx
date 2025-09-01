'use client'

import React, { useState } from 'react'
import { Food } from '@prisma/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { FoodInput } from '@/lib/validations'

interface FoodFormProps {
  food?: Food
  onSubmit: (data: FoodInput) => Promise<void>
  onCancel: () => void
}

export function FoodForm({ food, onSubmit, onCancel }: FoodFormProps) {
  const [formData, setFormData] = useState<FoodInput>({
    name: food?.name || '',
    brand: food?.brand || '',
    barcode: food?.barcode || '',
    caloriesPer100g: food?.caloriesPer100g || 0,
    proteinPer100g: food?.proteinPer100g || 0,
    carbsPer100g: food?.carbsPer100g || 0,
    fatPer100g: food?.fatPer100g || 0,
    fiberPer100g: food?.fiberPer100g || 0,
    sugarPer100g: food?.sugarPer100g || 0,
    sodiumPer100g: food?.sodiumPer100g || 0,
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
  
  const handleChange = (field: keyof FoodInput) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value
    setFormData(prev => ({ ...prev, [field]: value }))
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Food Name *"
        value={formData.name}
        onChange={handleChange('name')}
        error={errors.name}
        required
      />
      
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Brand"
          value={formData.brand}
          onChange={handleChange('brand')}
          error={errors.brand}
        />
        <Input
          label="Barcode"
          value={formData.barcode}
          onChange={handleChange('barcode')}
          error={errors.barcode}
        />
      </div>
      
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-900">Nutrition per 100g</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Calories *"
            type="number"
            step="0.1"
            min="0"
            value={formData.caloriesPer100g}
            onChange={handleChange('caloriesPer100g')}
            error={errors.caloriesPer100g}
            required
          />
          <Input
            label="Protein (g) *"
            type="number"
            step="0.1"
            min="0"
            value={formData.proteinPer100g}
            onChange={handleChange('proteinPer100g')}
            error={errors.proteinPer100g}
            required
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Carbs (g) *"
            type="number"
            step="0.1"
            min="0"
            value={formData.carbsPer100g}
            onChange={handleChange('carbsPer100g')}
            error={errors.carbsPer100g}
            required
          />
          <Input
            label="Fat (g) *"
            type="number"
            step="0.1"
            min="0"
            value={formData.fatPer100g}
            onChange={handleChange('fatPer100g')}
            error={errors.fatPer100g}
            required
          />
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <Input
            label="Fiber (g)"
            type="number"
            step="0.1"
            min="0"
            value={formData.fiberPer100g}
            onChange={handleChange('fiberPer100g')}
            error={errors.fiberPer100g}
          />
          <Input
            label="Sugar (g)"
            type="number"
            step="0.1"
            min="0"
            value={formData.sugarPer100g}
            onChange={handleChange('sugarPer100g')}
            error={errors.sugarPer100g}
          />
          <Input
            label="Sodium (mg)"
            type="number"
            step="0.1"
            min="0"
            value={formData.sodiumPer100g}
            onChange={handleChange('sodiumPer100g')}
            error={errors.sodiumPer100g}
          />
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
          {loading ? 'Saving...' : food ? 'Update Food' : 'Add Food'}
        </Button>
      </div>
    </form>
  )
}