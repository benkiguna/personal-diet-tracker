import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { foodSchema } from '@/lib/validations'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const food = await prisma.food.findUnique({
      where: { id: params.id }
    })
    
    if (!food) {
      return NextResponse.json(
        { error: 'Food not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(food)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch food' },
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
    const validatedData = foodSchema.parse(body)
    
    const food = await prisma.food.update({
      where: { id: params.id },
      data: validatedData
    })
    
    return NextResponse.json(food)
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to update food' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.food.delete({
      where: { id: params.id }
    })
    
    return NextResponse.json({ message: 'Food deleted successfully' })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete food' },
      { status: 500 }
    )
  }
}