'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { SimpleMealItemInput } from '@/lib/validations'

interface SimpleMealFormProps {
  onAddMeal: (mealItems: SimpleMealItemInput[]) => Promise<void>
  onCancel: () => void
}

export function SimpleMealForm({ onAddMeal, onCancel }: SimpleMealFormProps) {
  const [mealType, setMealType] = useState<'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK'>('LUNCH')
  const [items, setItems] = useState<SimpleMealItemInput[]>([
    { mealType: 'LUNCH', itemName: '', estimatedCalories: undefined, notes: '' }
  ])
  const [loading, setLoading] = useState(false)

  const addItem = () => {
    setItems([...items, { mealType, itemName: '', estimatedCalories: undefined, notes: '' }])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index))
    }
  }

  const updateItem = (index: number, field: keyof SimpleMealItemInput, value: any) => {
    const updatedItems = [...items]
    if (field === 'estimatedCalories') {
      updatedItems[index][field] = value === '' ? undefined : Number(value)
    } else {
      updatedItems[index][field] = value
    }
    setItems(updatedItems)
  }

  const updateAllMealTypes = (newMealType: typeof mealType) => {
    setMealType(newMealType)
    setItems(items.map(item => ({ ...item, mealType: newMealType })))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const validItems = items.filter(item => item.itemName.trim() !== '')
    if (validItems.length === 0) {
      alert('Please add at least one meal item')
      return
    }

    setLoading(true)
    try {
      await onAddMeal(validItems)
    } catch (error) {
      console.error('Error adding meal:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Meal Type
        </label>
        <select
          value={mealType}
          onChange={(e) => updateAllMealTypes(e.target.value as typeof mealType)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="BREAKFAST">Breakfast</option>
          <option value="LUNCH">Lunch</option>
          <option value="DINNER">Dinner</option>
          <option value="SNACK">Snack</option>
        </select>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700">
            What did you eat?
          </label>
          <Button type="button" size="sm" variant="secondary" onClick={addItem}>
            + Add Item
          </Button>
        </div>

        {items.map((item, index) => (
          <div key={index} className="grid grid-cols-12 gap-2 p-3 bg-gray-50 rounded-lg">
            <div className="col-span-5">
              <Input
                placeholder="e.g., Burger"
                value={item.itemName}
                onChange={(e) => updateItem(index, 'itemName', e.target.value)}
                required
              />
            </div>
            <div className="col-span-3">
              <Input
                type="number"
                placeholder="Calories (optional)"
                value={item.estimatedCalories || ''}
                onChange={(e) => updateItem(index, 'estimatedCalories', e.target.value)}
                min="0"
              />
            </div>
            <div className="col-span-3">
              <Input
                placeholder="Notes (optional)"
                value={item.notes || ''}
                onChange={(e) => updateItem(index, 'notes', e.target.value)}
              />
            </div>
            <div className="col-span-1 flex items-center">
              {items.length > 1 && (
                <Button 
                  type="button" 
                  size="sm" 
                  variant="secondary"
                  onClick={() => removeItem(index)}
                  className="text-red-600 hover:text-red-800 p-1"
                >
                  ×
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 p-3 rounded-lg">
        <p className="text-sm text-blue-700">
          <strong>💡 Tip:</strong> Start simple! Just add what you ate. You can always add detailed nutritional info later.
        </p>
      </div>

      <div className="flex space-x-3 pt-4">
        <Button type="submit" disabled={loading}>
          {loading ? 'Adding...' : 'Add Meal'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}