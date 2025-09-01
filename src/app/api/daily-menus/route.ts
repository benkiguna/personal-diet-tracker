import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { dailyMenuSchema } from '@/lib/validations'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    
    if (date) {
      const dailyMenu = await prisma.dailyMenu.findUnique({
        where: { date: new Date(date) },
        include: {
          mealItems: {
            include: {
              food: true,
              recipe: {
                include: {
                  recipeItems: {
                    include: {
                      food: true
                    }
                  }
                }
              }
            },
            orderBy: { createdAt: 'asc' }
          }
        }
      })
      return NextResponse.json(dailyMenu)
    }
    
    const dailyMenus = await prisma.dailyMenu.findMany({
      include: {
        mealItems: {
          include: {
            food: true,
            recipe: true
          }
        }
      },
      orderBy: { date: 'desc' },
      take: 30
    })
    
    return NextResponse.json(dailyMenus)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch daily menus' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = dailyMenuSchema.parse(body)
    
    const { mealItems, date } = validatedData
    
    const dailyMenu = await prisma.dailyMenu.upsert({
      where: { date: new Date(date) },
      update: {
        mealItems: {
          deleteMany: {},
          create: mealItems
        }
      },
      create: {
        date: new Date(date),
        mealItems: {
          create: mealItems
        }
      },
      include: {
        mealItems: {
          include: {
            food: true,
            recipe: {
              include: {
                recipeItems: {
                  include: {
                    food: true
                  }
                }
              }
            }
          }
        }
      }
    })
    
    return NextResponse.json(dailyMenu, { status: 201 })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create daily menu' },
      { status: 500 }
    )
  }
}