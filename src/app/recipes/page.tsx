'use client'

import { useState, useEffect } from 'react'
import { Food, Recipe, RecipeItem } from '@prisma/client'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { RecipeForm } from '@/components/recipes/RecipeForm'
import { RecipeList } from '@/components/recipes/RecipeList'
import { RecipeInput } from '@/lib/validations'

interface RecipeWithItems extends Recipe {
  recipeItems: (RecipeItem & { food: Food })[]
}

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<RecipeWithItems[]>([])
  const [foods, setFoods] = useState<Food[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingRecipe, setEditingRecipe] = useState<RecipeWithItems | undefined>()

  const fetchData = async () => {
    try {
      const [recipesResponse, foodsResponse] = await Promise.all([
        fetch('/api/recipes'),
        fetch('/api/foods'),
      ])
      
      if (recipesResponse.ok) {
        const recipesData = await recipesResponse.json()
        setRecipes(recipesData)
      }
      
      if (foodsResponse.ok) {
        const foodsData = await foodsResponse.json()
        setFoods(foodsData)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSubmit = async (data: RecipeInput) => {
    const url = editingRecipe ? `/api/recipes/${editingRecipe.id}` : '/api/recipes'
    const method = editingRecipe ? 'PUT' : 'POST'
    
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to save recipe')
    }

    setShowModal(false)
    setEditingRecipe(undefined)
    fetchData()
  }

  const handleEdit = (recipe: RecipeWithItems) => {
    setEditingRecipe(recipe)
    setShowModal(true)
  }

  const handleDelete = async (recipe: RecipeWithItems) => {
    if (!confirm(`Are you sure you want to delete "${recipe.name}"?`)) return

    try {
      const response = await fetch(`/api/recipes/${recipe.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        fetchData()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to delete recipe')
      }
    } catch (error) {
      console.error('Error deleting recipe:', error)
      alert('Failed to delete recipe')
    }
  }

  const openAddModal = () => {
    if (foods.length === 0) {
      alert('You need to add some foods before creating recipes. Please add foods first.')
      return
    }
    setEditingRecipe(undefined)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingRecipe(undefined)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recipes</h1>
          <p className="text-gray-600">Create and manage your custom recipes</p>
        </div>
        <Button onClick={openAddModal}>Add Recipe</Button>
      </div>

      {foods.length === 0 && !loading && (
        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
          <p className="text-yellow-800">
            You need to add some foods to your database before you can create recipes.{' '}
            <a href="/foods" className="underline font-medium">Add foods here</a>.
          </p>
        </div>
      )}

      <RecipeList 
        recipes={recipes} 
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
      />

      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingRecipe ? 'Edit Recipe' : 'Add Recipe'}
      >
        <RecipeForm
          recipe={editingRecipe}
          foods={foods}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  )
}