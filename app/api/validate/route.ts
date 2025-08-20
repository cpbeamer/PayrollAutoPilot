import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { validateRequestSchema, validationResultSchema } from '@/lib/schemas'
import { validatePayroll } from '@/lib/rules/engine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { projectId, weekStart } = validateRequestSchema.parse(body)
    
    const weekStartDate = new Date(weekStart)
    const weekEndDate = new Date(weekStartDate)
    weekEndDate.setDate(weekEndDate.getDate() + 6)

    // Get project with wage determinations
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        wageDeterminations: true,
        mappings: true,
      }
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Get time entries for the week
    const timeEntries = await prisma.timeEntry.findMany({
      where: {
        projectId,
        date: {
          gte: weekStartDate,
          lte: weekEndDate,
        }
      },
      include: {
        employee: true,
      }
    })

    // Get employees for the project
    const employees = await prisma.employee.findMany({
      where: {
        timeEntries: {
          some: {
            projectId,
            date: {
              gte: weekStartDate,
              lte: weekEndDate,
            }
          }
        }
      }
    })

    // Run validation
    const validationResult = await validatePayroll({
      project,
      timeEntries,
      employees,
      weekStart: weekStartDate,
    })

    // Store validation run
    const validationRun = await prisma.validationRun.create({
      data: {
        projectId,
        weekStart: weekStartDate,
        status: validationResult.status,
        results: validationResult,
      }
    })

    return NextResponse.json({
      validationRunId: validationRun.id,
      ...validationResult
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Validation error', 
        details: error.errors 
      }, { status: 400 })
    }
    
    console.error('Error validating payroll:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}