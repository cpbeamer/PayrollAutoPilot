export interface SubmissionResult {
  submissionId: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  errors?: string[]
  message?: string
  portalReference?: string
}

export interface FilingBundle {
  filing: any
  artifacts: any[]
}

export interface PortalAdapter {
  name: string
  submit(bundle: FilingBundle): Promise<SubmissionResult>
  checkStatus(submissionId: string): Promise<SubmissionResult>
}

export interface IntegrationAdapter {
  name: string
  listProjects(): Promise<any[]>
  listEmployees(projectId?: string): Promise<any[]>
  listTimeEntries(projectId: string, start: Date, end: Date): Promise<any[]>
  listPayroll(projectId: string, start: Date, end: Date): Promise<any[]>
  testConnection(): Promise<boolean>
}