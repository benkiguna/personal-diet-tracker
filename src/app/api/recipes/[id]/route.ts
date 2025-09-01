import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { recipeSchema } from '@/lib/validations'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: params.id },
      include: {
        recipeItems: {
          include: {
            food: true
          }
        }
      }
    })
    
    if (!recipe) {
      return NextResponse.json(
        { error: 'Recipe not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(recipe)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch recipe' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = recipeSchema.parse(body)
    
    const { recipeItems, ...recipeData } = validatedData
    
    const recipe = await prisma.recipe.update({
      where: { id: params.id },
      data: {
        ...recipeData,
        recipeItems: {
          deleteMany: {},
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
    
    return NextResponse.json(recipe)
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to update recipe' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.recipe.delete({
      where: { id: params.id }
    })
    
    return NextResponse.json({ message: 'Recipe deleted successfully' })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete recipe' },
      { status: 500 }
    )
  }
}