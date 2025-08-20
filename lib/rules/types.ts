export interface ValidationContext {
  project: any
  timeEntries: any[]
  employees: any[]
  weekStart: Date
}

export interface Violation {
  type: string
  message: string
  severity: 'ERROR' | 'WARNING'
  affectedRows: string[]
  suggestedFix?: {
    action: string
    data: Record<string, any>
  }
}

export interface ValidationResult {
  status: 'PENDING' | 'RUNNING' | 'PASSED' | 'FAILED'
  violations: Violation[]
  summary: {
    totalEmployees: number
    totalHours: number
    totalViolations: number
    errorCount: number
    warningCount: number
  }
}

export interface Rule {
  name: string
  description: string
  validate(context: ValidationContext): Promise<Violation[]>
}

export interface Craft {
  name: string
  classes: CraftClass[]
}

export interface CraftClass {
  name: string
  baseRate: number
  fringeRate: number
  step?: string
}

export interface TimeEntry {
  id: string
  employeeId: string
  projectId: string
  date: Date
  hours: number
  type: 'REGULAR' | 'OVERTIME' | 'DOUBLETIME'
  sourceLabel: string
  employee: Employee
}

export interface Employee {
  id: string
  firstName: string
  lastName: string
  apprentice: boolean
  apprenticeRate?: number
  defaultCraft?: string
}

export interface Mapping {
  sourceLabel: string
  craft: string
  class: string
  step: string
}