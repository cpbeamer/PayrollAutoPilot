import { PortalAdapter, SubmissionResult, FilingBundle } from '../types'

export class EmailAdapter implements PortalAdapter {
  name = 'email'

  async submit(bundle: FilingBundle): Promise<SubmissionResult> {
    await this.delay(500) // Email is fastest

    // Email submission rarely fails
    const success = Math.random() > 0.01 // 99% success rate

    if (success) {
      const recipients = this.getRecipients(bundle)
      
      return {
        submissionId: `email_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`,
        status: 'ACCEPTED',
        message: `Certified payroll emailed to ${recipients.join(', ')}`,
        portalReference: `EMAIL-${Date.now()}`
      }
    } else {
      return {
        submissionId: `email_${Date.now()}_failed`,
        status: 'REJECTED',
        errors: ['Email delivery failure - invalid recipient address'],
        message: 'Failed to send email'
      }
    }
  }

  async checkStatus(submissionId: string): Promise<SubmissionResult> {
    await this.delay(100)

    if (submissionId.includes('failed')) {
      return {
        submissionId,
        status: 'REJECTED',
        errors: ['Email delivery failed'],
        message: 'Email not delivered'
      }
    }

    // Simulate delivery confirmation
    const delivered = Math.random() > 0.05 // 95% delivery rate

    return {
      submissionId,
      status: delivered ? 'ACCEPTED' : 'PENDING',
      message: delivered ? 'Email delivered and read receipt confirmed' : 'Email sent, awaiting delivery confirmation'
    }
  }

  private getRecipients(bundle: FilingBundle): string[] {
    // Mock recipient logic based on project
    const recipients = ['compliance@contractor.com']
    
    if (bundle.filing?.project?.agency?.includes('Caltrans')) {
      recipients.push('payroll@dot.ca.gov')
    } else if (bundle.filing?.project?.agency?.includes('Federal')) {
      recipients.push('wages@dol.gov')
    } else {
      recipients.push('payroll@agency.gov')
    }

    return recipients
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}