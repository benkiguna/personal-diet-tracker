import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { simpleMealItemSchema } from '@/lib/validations'
import { z } from 'zod'

const createSimpleMealSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  mealItems: z.array(simpleMealItemSchema).min(1, 'At least one meal item is required')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createSimpleMealSchema.parse(body)
    
    const { mealItems, date } = validatedData
    
    // Find or create daily menu for the date
    const dailyMenu = await prisma.dailyMenu.upsert({
      where: { date: new Date(date) },
      update: {},
      create: {
        date: new Date(date)
      }
    })
    
    // Add meal items
    const createdMealItems = await prisma.mealItem.createMany({
      data: mealItems.map(item => ({
        ...item,
        dailyMenuId: dailyMenu.id,
        // Ensure optional fields are handled properly
        estimatedCalories: item.estimatedCalories || null,
        notes: item.notes || null,
        quantity: null, // Simple meals don't have quantity
        foodId: null,
        recipeId: null
      }))
    })
    
    // Fetch the complete daily menu with all meal items
    const updatedDailyMenu = await prisma.dailyMenu.findUnique({
      where: { id: dailyMenu.id },
      include: {
        mealItems: {
          orderBy: { createdAt: 'asc' }
        }
      }
    })
    
    return NextResponse.json(updatedDailyMenu, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create meal' },
      { status: 500 }
    )
  }
}

// DELETE endpoint to remove a specific meal item
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const mealItemId = searchParams.get('mealItemId')
    
    if (!mealItemId) {
      return NextResponse.json(
        { error: 'mealItemId parameter is required' },
        { status: 400 }
      )
    }
    
    // Delete the meal item
    await prisma.mealItem.delete({
      where: { id: mealItemId }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting meal item:', error)
    return NextResponse.json(
      { error: 'Failed to delete meal item' },
      { status: 500 }
    )
  }
}

// GET endpoint to fetch meals for a specific date
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    
    if (!date) {
      return NextResponse.json(
        { error: 'Date parameter is required' },
        { status: 400 }
      )
    }
    
    const dailyMenu = await prisma.dailyMenu.findUnique({
      where: { date: new Date(date) },
      include: {
        mealItems: {
          orderBy: { createdAt: 'asc' }
        }
      }
    })
    
    return NextResponse.json(dailyMenu || { date, mealItems: [] })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch meals' },
      { status: 500 }
    )
  }
}