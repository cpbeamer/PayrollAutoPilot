import { PortalAdapter, SubmissionResult, FilingBundle } from '../types'

export class DIRCAAdapter implements PortalAdapter {
  name = 'dirCa'

  async submit(bundle: FilingBundle): Promise<SubmissionResult> {
    await this.delay(2000 + Math.random() * 3000) // CA DIR is slower

    // CA DIR has specific validation requirements
    const validationResult = this.validateCARequirements(bundle)
    
    if (!validationResult.isValid) {
      return {
        submissionId: `dir_ca_${Date.now()}_invalid`,
        status: 'REJECTED',
        errors: validationResult.errors,
        message: 'California DIR validation failed'
      }
    }

    // CA DIR is more reliable but slower
    const success = Math.random() > 0.05 // 95% success rate

    if (success) {
      return {
        submissionId: `dir_ca_${Date.now()}_${Math.random().toString(36).substr(2, 10)}`,
        status: 'ACCEPTED',
        message: 'Filed successfully with California DIR',
        portalReference: `CA-DIR-${new Date().getFullYear()}-PWC-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`
      }
    } else {
      return {
        submissionId: `dir_ca_${Date.now()}_system_error`,
        status: 'REJECTED',
        errors: ['DIR system maintenance in progress'],
        message: 'CA DIR portal temporarily unavailable'
      }
    }
  }

  async checkStatus(submissionId: string): Promise<SubmissionResult> {
    await this.delay(1000) // DIR status checks are slower

    if (submissionId.includes('invalid') || submissionId.includes('system_error')) {
      return {
        submissionId,
        status: 'REJECTED',
        message: 'Filing rejected or failed'
      }
    }

    return {
      submissionId,
      status: 'ACCEPTED',
      message: 'Filing accepted by California DIR',
      portalReference: submissionId.includes('dir_ca_') ? `CA-DIR-PWC-${submissionId.split('_').pop()}` : undefined
    }
  }

  private validateCARequirements(bundle: FilingBundle): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    // CA-specific validations
    if (!bundle.filing) {
      errors.push('Missing filing data')
      return { isValid: false, errors }
    }

    // Check for California-specific requirements
    const filing = bundle.filing

    // DIR requires specific project classification
    if (!filing.project?.agency?.includes('Caltrans') && !filing.project?.agency?.includes('CA')) {
      // Allow for demo, but warn
      console.warn('Non-CA agency detected for DIR filing')
    }

    // Check artifacts
    if (!bundle.artifacts || bundle.artifacts.length === 0) {
      errors.push('No supporting documents provided')
    }

    // DIR requires apprentice ratio documentation for certain crafts
    const hasApprenticeDoc = bundle.artifacts?.some(a => a.type === 'APPRENTICE_RATIO_CERT')
    const projectHasApprentices = this.checkForApprentices(bundle)

    if (projectHasApprentices && !hasApprenticeDoc) {
      errors.push('Missing apprentice ratio certification for CA DIR')
    }

    // Simulate strict CA validation
    if (Math.random() < 0.02) { // 2% chance of strict validation failure
      errors.push('CA prevailing wage determination version mismatch')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  private checkForApprentices(bundle: FilingBundle): boolean {
    // Mock check for apprentices in the filing
    return Math.random() > 0.7 // 30% of projects have apprentices
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}