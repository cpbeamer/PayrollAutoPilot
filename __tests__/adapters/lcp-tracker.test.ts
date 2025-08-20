import { LCPTrackerAdapter } from '@/lib/adapters/portal/lcp-tracker'
import { FilingBundle } from '@/lib/adapters/types'

describe('LCPTrackerAdapter', () => {
  let adapter: LCPTrackerAdapter
  let mockBundle: FilingBundle

  beforeEach(() => {
    adapter = new LCPTrackerAdapter()
    
    mockBundle = {
      filing: {
        id: 'filing-1',
        projectId: 'project-1',
        weekStart: '2024-01-15',
        status: 'GENERATED',
        project: {
          name: 'Test Project',
          agency: 'Test Agency'
        }
      },
      artifacts: [
        {
          id: 'artifact-1',
          type: 'WH347_PDF',
          url: '/api/artifacts/test.pdf',
          contentHash: 'abc123'
        }
      ]
    }
  })

  it('should have correct adapter name', () => {
    expect(adapter.name).toBe('lcpTracker')
  })

  it('should successfully submit valid bundle', async () => {
    // Mock Math.random to ensure success
    const originalRandom = Math.random
    Math.random = jest.fn()
      .mockReturnValueOnce(0.5) // validateBundle success (> 0.1)
      .mockReturnValueOnce(0.5) // submission success (> 0.2)

    const result = await adapter.submit(mockBundle)

    expect(result.status).toBe('ACCEPTED')
    expect(result.submissionId).toMatch(/^lcp_\d+_[a-z0-9]+$/)
    expect(result.message).toBe('Filing successfully submitted to LCPtracker')
    expect(result.portalReference).toMatch(/^LCP-\d{4}-\d{4}$/)

    Math.random = originalRandom
  })

  it('should reject bundle that fails validation', async () => {
    // Mock Math.random to trigger validation failure
    const originalRandom = Math.random
    Math.random = jest.fn().mockReturnValue(0.05) // < 0.1 triggers validation failure

    const result = await adapter.submit(mockBundle)

    expect(result.status).toBe('REJECTED')
    expect(result.submissionId).toMatch(/lcp_\d+_failed/)
    expect(result.errors).toBeDefined()
    expect(result.errors!.length).toBeGreaterThan(0)
    expect(result.message).toBe('Submission failed validation')

    Math.random = originalRandom
  })

  it('should reject when portal is unavailable', async () => {
    // Mock Math.random to trigger portal failure
    const originalRandom = Math.random
    Math.random = jest.fn()
      .mockReturnValueOnce(0.5) // validateBundle success
      .mockReturnValueOnce(0.1) // portal failure (< 0.2)

    const result = await adapter.submit(mockBundle)

    expect(result.status).toBe('REJECTED')
    expect(result.submissionId).toMatch(/lcp_\d+_rejected/)
    expect(result.errors).toEqual(['Portal temporarily unavailable'])
    expect(result.message).toBe('Submission rejected by portal')

    Math.random = originalRandom
  })

  it('should reject bundle with no artifacts', async () => {
    mockBundle.artifacts = []

    const result = await adapter.submit(mockBundle)

    expect(result.status).toBe('REJECTED')
    expect(result.errors).toBeDefined()
  })

  it('should reject bundle with no filing data', async () => {
    mockBundle.filing = null

    const result = await adapter.submit(mockBundle)

    expect(result.status).toBe('REJECTED')
    expect(result.errors).toBeDefined()
  })

  it('should check status for successful submission', async () => {
    const submissionId = 'lcp_1234567890_abcdefghi'

    // Mock successful status
    const originalRandom = Math.random
    Math.random = jest.fn().mockReturnValue(0.8) // > 0.7 means not processing

    const result = await adapter.checkStatus(submissionId)

    expect(result.submissionId).toBe(submissionId)
    expect(result.status).toBe('ACCEPTED')
    expect(result.message).toBe('Filing accepted and processed')

    Math.random = originalRandom
  })

  it('should check status for processing submission', async () => {
    const submissionId = 'lcp_1234567890_abcdefghi'

    // Mock processing status
    const originalRandom = Math.random
    Math.random = jest.fn().mockReturnValue(0.5) // < 0.7 means still processing

    const result = await adapter.checkStatus(submissionId)

    expect(result.submissionId).toBe(submissionId)
    expect(result.status).toBe('PENDING')
    expect(result.message).toBe('Processing in portal')

    Math.random = originalRandom
  })

  it('should check status for failed submission', async () => {
    const submissionId = 'lcp_1234567890_failed'

    const result = await adapter.checkStatus(submissionId)

    expect(result.submissionId).toBe(submissionId)
    expect(result.status).toBe('REJECTED')
    expect(result.errors).toEqual(['Validation failed'])
    expect(result.message).toBe('Filing rejected')
  })

  it('should check status for rejected submission', async () => {
    const submissionId = 'lcp_1234567890_rejected'

    const result = await adapter.checkStatus(submissionId)

    expect(result.submissionId).toBe(submissionId)
    expect(result.status).toBe('REJECTED')
    expect(result.errors).toEqual(['Validation failed'])
    expect(result.message).toBe('Filing rejected')
  })

  it('should handle network delays', async () => {
    const startTime = Date.now()
    
    await adapter.submit(mockBundle)
    
    const endTime = Date.now()
    const duration = endTime - startTime
    
    // Should take at least 1 second (1000ms minimum delay)
    expect(duration).toBeGreaterThanOrEqual(1000)
  })
})