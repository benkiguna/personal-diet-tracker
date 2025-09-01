'use client'

import { useState, useEffect } from 'react'
import { Food } from '@prisma/client'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { FoodForm } from '@/components/foods/FoodForm'
import { FoodList } from '@/components/foods/FoodList'
import { FoodInput } from '@/lib/validations'

export default function FoodsPage() {
  const [foods, setFoods] = useState<Food[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingFood, setEditingFood] = useState<Food | undefined>()

  const fetchFoods = async () => {
    try {
      const response = await fetch('/api/foods')
      if (response.ok) {
        const data = await response.json()
        setFoods(data)
      }
    } catch (error) {
      console.error('Error fetching foods:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFoods()
  }, [])

  const handleSubmit = async (data: FoodInput) => {
    const url = editingFood ? `/api/foods/${editingFood.id}` : '/api/foods'
    const method = editingFood ? 'PUT' : 'POST'
    
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to save food')
    }

    setShowModal(false)
    setEditingFood(undefined)
    fetchFoods()
  }

  const handleEdit = (food: Food) => {
    setEditingFood(food)
    setShowModal(true)
  }

  const handleDelete = async (food: Food) => {
    if (!confirm(`Are you sure you want to delete "${food.name}"?`)) return

    try {
      const response = await fetch(`/api/foods/${food.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        fetchFoods()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to delete food')
      }
    } catch (error) {
      console.error('Error deleting food:', error)
      alert('Failed to delete food')
    }
  }

  const openAddModal = () => {
    setEditingFood(undefined)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingFood(undefined)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Foods</h1>
          <p className="text-gray-600">Manage your food database with nutritional information</p>
        </div>
        <Button onClick={openAddModal}>Add Food</Button>
      </div>

      <FoodList 
        foods={foods} 
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
      />

      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingFood ? 'Edit Food' : 'Add Food'}
      >
        <FoodForm
          food={editingFood}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  )
}