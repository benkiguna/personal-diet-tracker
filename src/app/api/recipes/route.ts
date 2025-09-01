import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { recipeSchema } from '@/lib/validations'

export async function GET() {
  try {
    const recipes = await prisma.recipe.findMany({
      include: {
        recipeItems: {
          include: {
            food: true
          }
        }
      },
      orderBy: { name: 'asc' }
    })
    return NextResponse.json(recipes)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch recipes' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = recipeSchema.parse(body)
    
    const { recipeItems, ...recipeData } = validatedData
    
    const recipe = await prisma.recipe.create({
      data: {
        ...recipeData,
        recipeItems: {
          create: recipeItems
        }
      },
      include: {
        recipeItems: {
          include: {
            food: true
          }
        }
      }
    })
    
    return NextResponse.json(recipe, { status: 201 })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create recipe' },
      { status: 500 }
    )
  }
}