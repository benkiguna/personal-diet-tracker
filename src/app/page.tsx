'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

interface DashboardStats {
  totalFoods: number
  totalRecipes: number
  recentMeals: number
}

export default function HomePage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalFoods: 0,
    totalRecipes: 0,
    recentMeals: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [foodsResponse, recipesResponse] = await Promise.all([
          fetch('/api/foods'),
          fetch('/api/recipes'),
        ])
        
        const foods = await foodsResponse.json()
        const recipes = await recipesResponse.json()
        
        setStats({
          totalFoods: Array.isArray(foods) ? foods.length : 0,
          totalRecipes: Array.isArray(recipes) ? recipes.length : 0,
          recentMeals: 0, // TODO: Calculate from daily menus
        })
      } catch (error) {
        console.error('Error fetching dashboard stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Welcome to Diet Tracker</h1>
        <p className="mt-2 text-lg text-gray-600">
          Track your nutrition and build healthy eating habits
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="text-3xl mr-3">🥗</div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? '-' : stats.totalFoods}
              </p>
              <p className="text-sm text-gray-600">Foods in Database</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="text-3xl mr-3">📝</div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? '-' : stats.totalRecipes}
              </p>
              <p className="text-sm text-gray-600">Recipes Created</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="text-3xl mr-3">🍽️</div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? '-' : stats.recentMeals}
              </p>
              <p className="text-sm text-gray-600">Recent Meals</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-8 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/foods">
            <Button className="w-full h-20 flex-col space-y-2">
              <span className="text-2xl">🥗</span>
              <span>Manage Foods</span>
            </Button>
          </Link>
          
          <Link href="/recipes">
            <Button className="w-full h-20 flex-col space-y-2">
              <span className="text-2xl">📝</span>
              <span>Create Recipe</span>
            </Button>
          </Link>
          
          <Link href="/daily-meals">
            <Button className="w-full h-20 flex-col space-y-2">
              <span className="text-2xl">🍽️</span>
              <span>Plan Today's Meals</span>
            </Button>
          </Link>
          
          <Button className="w-full h-20 flex-col space-y-2" variant="secondary">
            <span className="text-2xl">📊</span>
            <span>View Reports</span>
          </Button>
        </div>
      </div>

      {/* Getting Started */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 p-6 rounded-lg">
        <h3 className="text-xl font-semibold text-blue-900 mb-2">🍽️ Start Tracking Today!</h3>
        <p className="text-blue-800 mb-4">
          The easiest way to track your diet - no setup required! Just start logging what you eat.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">🚀 Quick Start (Recommended)</h4>
            <p className="text-sm text-blue-700 mb-3">
              Jump right in! Add meals as simple text entries like "Pizza slice", "Coffee", "Salad"
            </p>
            <Link href="/daily-meals">
              <Button className="w-full">Start Tracking Meals</Button>
            </Link>
          </div>
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">📊 Detailed Setup</h4>
            <p className="text-sm text-blue-700 mb-3">
              Add foods and recipes first for precise nutritional tracking
            </p>
            <Link href="/foods">
              <Button variant="secondary" className="w-full">Manage Foods</Button>
            </Link>
          </div>
        </div>
        <div className="text-xs text-blue-600">
          💡 <strong>Pro tip:</strong> Start simple and add nutritional details later when you need them!
        </div>
      </div>
    </div>
  )
}
