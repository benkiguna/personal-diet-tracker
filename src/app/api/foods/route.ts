import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { foodSchema } from '@/lib/validations'

export async function GET() {
  try {
    const foods = await prisma.food.findMany({
      orderBy: { name: 'asc' }
    })
    return NextResponse.json(foods)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch foods' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = foodSchema.parse(body)
    
    const food = await prisma.food.create({
      data: validatedData
    })
    
    return NextResponse.json(food, { status: 201 })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create food' },
      { status: 500 }
    )
  }
}