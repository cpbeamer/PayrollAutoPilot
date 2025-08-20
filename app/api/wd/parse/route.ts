import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { parseWdRequestSchema } from '@/lib/schemas'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { projectId, fileId } = parseWdRequestSchema.parse(body)
    
    // Mock AI parsing of wage determination document
    const mockParsedWD = {
      juris: 'CA-Federal',
      version: 'CA2023-0012-MOD4',
      crafts: [
        {
          name: 'Laborer',
          classes: [
            { name: 'Class 1', baseRate: 45.50, fringeRate: 18.75, step: '1' },
            { name: 'Class 2', baseRate: 47.25, fringeRate: 18.75, step: '2' }
          ]
        },
        {
          name: 'Operator',
          classes: [
            { name: 'Class 1', baseRate: 52.80, fringeRate: 22.50, step: '1' },
            { name: 'Class 2', baseRate: 55.10, fringeRate: 22.50, step: '2' }
          ]
        },
        {
          name: 'Carpenter',
          classes: [
            { name: 'Journeyman', baseRate: 58.95, fringeRate: 25.40, step: 'J' }
          ]
        }
      ],
      effective: new Date('2023-10-01').toISOString(),
      expiry: new Date('2024-09-30').toISOString(),
    }

    const wageDetermination = await prisma.wageDetermination.create({
      data: {
        ...mockParsedWD,
        crafts: mockParsedWD.crafts,
        effective: new Date(mockParsedWD.effective),
        expiry: new Date(mockParsedWD.expiry),
      }
    })

    // Link to project
    await prisma.project.update({
      where: { id: projectId },
      data: {
        wageDeterminationIds: {
          push: wageDetermination.id
        }
      }
    })

    return NextResponse.json({
      wageDeterminationId: wageDetermination.id,
      crafts: mockParsedWD.crafts
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Validation error', 
        details: error.errors 
      }, { status: 400 })
    }
    
    console.error('Error parsing wage determination:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}