import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { efileRequestSchema } from '@/lib/schemas'
import { getAdapter } from '@/lib/adapters'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { filingId, adapter: adapterName } = efileRequestSchema.parse(body)
    
    const filing = await prisma.filing.findUnique({
      where: { id: filingId },
      include: {
        project: {
          include: {
            organization: true,
          }
        }
      }
    })

    if (!filing) {
      return NextResponse.json({ error: 'Filing not found' }, { status: 404 })
    }

    if (filing.status !== 'GENERATED') {
      return NextResponse.json({ 
        error: 'Filing must be generated before e-filing' 
      }, { status: 400 })
    }

    // Get appropriate adapter
    const adapter = getAdapter(adapterName)
    
    // Submit to portal
    const submissionResult = await adapter.submit({
      filing,
      artifacts: filing.artifacts,
    })

    // Update filing status
    const updatedFiling = await prisma.filing.update({
      where: { id: filingId },
      data: {
        status: 'SUBMITTED',
        portalSubmissionId: submissionResult.submissionId,
        portalResponse: submissionResult,
      }
    })

    return NextResponse.json({
      submissionId: submissionResult.submissionId,
      status: submissionResult.status,
      filing: updatedFiling,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        error: 'Validation error', 
        details: error.errors 
      }, { status: 400 })
    }
    
    console.error('Error e-filing:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}