import { PortalAdapter, SubmissionResult, FilingBundle } from '../types'

export class LCPTrackerAdapter implements PortalAdapter {
  name = 'lcpTracker'

  async submit(bundle: FilingBundle): Promise<SubmissionResult> {
    // Simulate network delay
    await this.delay(1000 + Math.random() * 2000)

    // Mock validation logic
    const isValid = this.validateBundle(bundle)
    
    if (!isValid) {
      return {
        submissionId: `lcp_${Date.now()}_failed`,
        status: 'REJECTED',
        errors: [
          'Missing required field: Project Classification',
          'Invalid wage determination reference'
        ],
        message: 'Submission failed validation'
      }
    }

    // Simulate random success/failure for demo
    const success = Math.random() > 0.2 // 80% success rate

    if (success) {
      return {
        submissionId: `lcp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        status: 'ACCEPTED',
        message: 'Filing successfully submitted to LCPtracker',
        portalReference: `LCP-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`
      }
    } else {
      return {
        submissionId: `lcp_${Date.now()}_rejected`,
        status: 'REJECTED',
        errors: ['Portal temporarily unavailable'],
        message: 'Submission rejected by portal'
      }
    }
  }

  async checkStatus(submissionId: string): Promise<SubmissionResult> {
    await this.delay(500)

    // Mock status check based on submission ID pattern
    if (submissionId.includes('failed') || submissionId.includes('rejected')) {
      return {
        submissionId,
        status: 'REJECTED',
        errors: ['Validation failed'],
        message: 'Filing rejected'
      }
    }

    // Simulate processing -> accepted transition
    const isProcessing = Math.random() > 0.7
    
    return {
      submissionId,
      status: isProcessing ? 'PENDING' : 'ACCEPTED',
      message: isProcessing ? 'Processing in portal' : 'Filing accepted and processed'
    }
  }

  private validateBundle(bundle: FilingBundle): boolean {
    // Mock validation - check for required fields
    if (!bundle.filing || !bundle.artifacts) return false
    if (bundle.artifacts.length === 0) return false
    
    // Simulate random validation failure for demo
    return Math.random() > 0.1 // 90% pass validation
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}