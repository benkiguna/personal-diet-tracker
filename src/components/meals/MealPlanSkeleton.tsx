'use client'

import React from 'react'
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton'

export function DailyNutritionSkeleton() {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <Skeleton className="h-6 w-48 mb-4" />
      <div className="grid grid-cols-4 gap-4 text-center">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-gray-50 p-4 rounded-lg">
            <Skeleton className="h-8 w-12 mx-auto mb-2" />
            <Skeleton className="h-4 w-16 mx-auto" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function MealItemSkeleton() {
  return (
    <div className="flex items-center justify-between bg-white p-3 rounded-md shadow-sm animate-pulse">
      <div className="flex-1">
        <Skeleton className="h-5 w-32 mb-2" />
        <div className="flex space-x-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <Skeleton className="h-8 w-16" />
    </div>
  )
}

export function MealTypeSkeleton() {
  return (
    <div className="rounded-lg border-2 bg-gray-50 border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Skeleton className="h-6 w-6 mr-2 rounded" />
            <Skeleton className="h-6 w-20" />
          </div>
          <div className="flex space-x-4">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-18" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
      </div>
      
      <div className="p-4 space-y-3">
        <MealItemSkeleton />
        <MealItemSkeleton />
      </div>
    </div>
  )
}

export function MealPlanSkeleton() {
  return (
    <div className="space-y-6">
      <DailyNutritionSkeleton />
      <MealTypeSkeleton />
      <MealTypeSkeleton />
    </div>
  )
}