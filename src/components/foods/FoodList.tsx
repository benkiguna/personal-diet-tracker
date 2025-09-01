'use client'

import React from 'react'
import { Food } from '@prisma/client'
import { Button } from '@/components/ui/Button'

interface FoodListProps {
  foods: Food[]
  onEdit: (food: Food) => void
  onDelete: (food: Food) => void
  loading?: boolean
}

export function FoodList({ foods, onEdit, onDelete, loading }: FoodListProps) {
  if (loading) {
    return (
      <div className="animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white p-4 rounded-lg shadow-sm border mb-3">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/4"></div>
          </div>
        ))}
      </div>
    )
  }
  
  if (foods.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No foods found. Add your first food to get started.</p>
      </div>
    )
  }
  
  return (
    <div className="space-y-3">
      {foods.map((food) => (
        <div
          key={food.id}
          className="bg-white p-4 rounded-lg shadow-sm border hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-900">
                {food.name}
                {food.brand && (
                  <span className="ml-2 text-xs text-gray-500">({food.brand})</span>
                )}
              </h3>
              <div className="mt-1 text-xs text-gray-500 space-x-4">
                <span>{Math.round(food.caloriesPer100g)} cal/100g</span>
                <span>{Math.round(food.proteinPer100g)}g protein</span>
                <span>{Math.round(food.carbsPer100g)}g carbs</span>
                <span>{Math.round(food.fatPer100g)}g fat</span>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onEdit(food)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => onDelete(food)}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}