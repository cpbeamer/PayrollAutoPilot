import { z } from 'zod'

// Base schemas
export const roleSchema = z.enum(['ORG_ADMIN', 'COMPLIANCE_MANAGER', 'PROJECT_MANAGER', 'AUDITOR'])

export const timeTypeSchema = z.enum(['REGULAR', 'OVERTIME', 'DOUBLETIME'])

export const filingStatusSchema = z.enum(['DRAFT', 'GENERATED', 'SUBMITTED', 'ACCEPTED', 'REJECTED'])

export const validationStatusSchema = z.enum(['PENDING', 'RUNNING', 'PASSED', 'FAILED'])

// Project schemas
export const createProjectSchema = z.object({
  name: z.string().min(1),
  agency: z.string().min(1),
  portal: z.string().min(1),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
})

export const projectResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  agency: z.string(),
  portal: z.string(),
  startDate: z.string(),
  endDate: z.string().nullable(),
  organizationId: z.string(),
  wageDeterminationIds: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
})

// Wage Determination schemas
export const craftSchema = z.object({
  name: z.string(),
  classes: z.array(z.object({
    name: z.string(),
    baseRate: z.number(),
    fringeRate: z.number(),
    step: z.string().optional(),
  })),
})

export const wageDeterminationSchema = z.object({
  juris: z.string(),
  version: z.string(),
  crafts: z.array(craftSchema),
  effective: z.string().datetime(),
  expiry: z.string().datetime().optional(),
})

export const parseWdRequestSchema = z.object({
  projectId: z.string(),
  fileId: z.string(),
})

// Employee schemas
export const createEmployeeSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  ssnLast4Enc: z.string().length(4),
  homeZipEnc: z.string().min(5),
  eeoCategory: z.string().optional(),
  apprentice: z.boolean().default(false),
  apprenticeRate: z.number().min(0).max(1).optional(),
  defaultCraft: z.string().optional(),
})

// Time Entry schemas
export const timeEntrySchema = z.object({
  employeeId: z.string(),
  projectId: z.string(),
  date: z.string().datetime(),
  hours: z.number().min(0).max(24),
  type: timeTypeSchema,
  sourceLabel: z.string(),
})

export const importTimeRequestSchema = z.object({
  projectId: z.string(),
  start: z.string().datetime(),
  end: z.string().datetime(),
})

// Mapping schemas
export const mappingSuggestionSchema = z.object({
  sourceLabel: z.string(),
  craft: z.string(),
  class: z.string(),
  step: z.string(),
  confidence: z.number().min(0).max(1),
  why: z.string(),
})

export const createMappingSchema = z.object({
  projectId: z.string(),
  sourceLabel: z.string(),
  craft: z.string(),
  class: z.string(),
  step: z.string(),
  confidence: z.number().min(0).max(1),
})

// Validation schemas
export const violationSchema = z.object({
  type: z.string(),
  message: z.string(),
  severity: z.enum(['ERROR', 'WARNING']),
  affectedRows: z.array(z.string()),
  suggestedFix: z.object({
    action: z.string(),
    data: z.record(z.any()),
  }).optional(),
})

export const validationResultSchema = z.object({
  status: validationStatusSchema,
  violations: z.array(violationSchema),
  summary: z.object({
    totalEmployees: z.number(),
    totalHours: z.number(),
    totalViolations: z.number(),
    errorCount: z.number(),
    warningCount: z.number(),
  }),
})

export const validateRequestSchema = z.object({
  projectId: z.string(),
  weekStart: z.string().datetime(),
})

// Filing schemas
export const generateFilingRequestSchema = z.object({
  projectId: z.string(),
  weekStart: z.string().datetime(),
})

export const efileRequestSchema = z.object({
  filingId: z.string(),
  adapter: z.enum(['lcpTracker', 'eComply', 'dirCa', 'email']),
})

export const filingResponseSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  weekStart: z.string(),
  status: filingStatusSchema,
  artifacts: z.array(z.object({
    type: z.string(),
    url: z.string(),
    contentHash: z.string(),
  })),
  portalSubmissionId: z.string().nullable(),
  portalResponse: z.record(z.any()).nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

// Integration schemas
export const integrationEmployeeSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email().optional(),
})

export const integrationTimeEntrySchema = z.object({
  employeeId: z.string(),
  projectId: z.string(),
  date: z.string().datetime(),
  hours: z.number(),
  jobCode: z.string(),
  description: z.string().optional(),
})

export const integrationPayrollSchema = z.object({
  employeeId: z.string(),
  periodStart: z.string().datetime(),
  periodEnd: z.string().datetime(),
  grossPay: z.number(),
  basePay: z.number(),
  overtimePay: z.number(),
  fringeBenefits: z.number(),
  deductions: z.number(),
})

// Error response schema
export const errorResponseSchema = z.object({
  error: z.string(),
  message: z.string(),
  details: z.record(z.any()).optional(),
})