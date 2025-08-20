import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { generateFilingRequestSchema } from '@/lib/schemas'
import { generateWH347 } from '@/lib/filing/generators'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { projectId, weekStart } = generateFilingRequestSchema.parse(body)
    
    const weekStartDate = new Date(weekStart)

    // Get project data
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        organization: true,
        wageDeterminations: true,
        mappings: true,
      }
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Get time entries and employees for the week
    const weekEndDate = new Date(weekStartDate)
    weekEndDate.setDate(weekEndDate.getDate() + 6)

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

    // Generate WH-347 PDF
    const artifacts = await generateWH347({
      project,
      timeEntries,
      weekStart: weekStartDate,
    })

    // Create filing record
    const filing = await prisma.filing.create({
      data: {
        projectId,
        weekStart: weekStartDate,
        status: 'GENERATED',
        artifacts,
      }
    })

    return NextResponse.json({
      filingId: filing.id,
      artifactIds: artifacts.map((a: any) => a.id)
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Validation error', 
        details: error.errors 
      }, { status: 400 })
    }
    
    console.error('Error generating filing:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}