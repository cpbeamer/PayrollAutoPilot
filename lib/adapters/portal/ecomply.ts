import { PortalAdapter, SubmissionResult, FilingBundle } from '../types'

export class EComplyAdapter implements PortalAdapter {
  name = 'eComply'

  async submit(bundle: FilingBundle): Promise<SubmissionResult> {
    await this.delay(800 + Math.random() * 1500)

    // eComply has stricter validation
    const validationResult = this.validateBundle(bundle)
    
    if (!validationResult.isValid) {
      return {
        submissionId: `eco_${Date.now()}_validation_failed`,
        status: 'REJECTED',
        errors: validationResult.errors,
        message: 'eComply validation failed'
      }
    }

    // Simulate different response patterns
    const outcome = Math.random()

    if (outcome < 0.75) { // 75% success
      return {
        submissionId: `eco_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`,
        status: 'ACCEPTED',
        message: 'Successfully submitted to eComply portal',
        portalReference: `ECO${new Date().getFullYear()}${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`
      }
    } else if (outcome < 0.9) { // 15% pending (requires manual review)
      return {
        submissionId: `eco_${Date.now()}_pending_review`,
        status: 'PENDING',
        message: 'Submission under manual review by agency',
      }
    } else { // 10% rejection
      return {
        submissionId: `eco_${Date.now()}_rejected`,
        status: 'REJECTED',
        errors: ['Apprentice ratio documentation insufficient'],
        message: 'Rejected by agency reviewer'
      }
    }
  }

  async checkStatus(submissionId: string): Promise<SubmissionResult> {
    await this.delay(300)

    if (submissionId.includes('validation_failed') || submissionId.includes('rejected')) {
      return {
        submissionId,
        status: 'REJECTED',
        errors: ['Filing rejected'],
        message: 'Rejected by eComply'
      }
    }

    if (submissionId.includes('pending_review')) {
      // Simulate eventual acceptance of pending items
      const stillPending = Math.random() > 0.6 // 40% chance to still be pending
      return {
        submissionId,
        status: stillPending ? 'PENDING' : 'ACCEPTED',
        message: stillPending ? 'Still under agency review' : 'Review completed - filing accepted'
      }
    }

    return {
      submissionId,
      status: 'ACCEPTED',
      message: 'Filing processed and accepted'
    }
  }

  private validateBundle(bundle: FilingBundle): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!bundle.filing) {
      errors.push('Missing filing data')
    }

    if (!bundle.artifacts || bundle.artifacts.length === 0) {
      errors.push('No artifacts provided')
    }

    // eComply requires specific artifact types
    const hasWH347 = bundle.artifacts?.some(a => a.type === 'WH347_PDF')
    const hasStatement = bundle.artifacts?.some(a => a.type === 'STATEMENT_OF_COMPLIANCE')

    if (!hasWH347) {
      errors.push('Missing required WH-347 form')
    }

    if (!hasStatement) {
      errors.push('Missing Statement of Compliance')
    }

    // Simulate random strict validation
    if (Math.random() < 0.05) { // 5% chance of strict validation failure
      errors.push('Digital signature validation failed')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}