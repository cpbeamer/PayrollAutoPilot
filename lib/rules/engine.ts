import { ValidationContext, ValidationResult, Rule } from './types'
import { RateComplianceRule } from './rules/rate-compliance'
import { ApprenticeRatioRule } from './rules/apprentice-ratio'
import { OvertimeCalculationRule } from './rules/overtime-calculation'

const rules: Rule[] = [
  new RateComplianceRule(),
  new ApprenticeRatioRule(),
  new OvertimeCalculationRule(),
]

export async function validatePayroll(context: ValidationContext): Promise<ValidationResult> {
  const allViolations = []
  
  for (const rule of rules) {
    try {
      const violations = await rule.validate(context)
      allViolations.push(...violations)
    } catch (error) {
      console.error(`Error running rule ${rule.name}:`, error)
      allViolations.push({
        type: 'RULE_ERROR',
        message: `Rule engine error: ${rule.name}`,
        severity: 'ERROR' as const,
        affectedRows: [],
      })
    }
  }

  const errorCount = allViolations.filter(v => v.severity === 'ERROR').length
  const warningCount = allViolations.filter(v => v.severity === 'WARNING').length

  const summary = {
    totalEmployees: context.employees.length,
    totalHours: context.timeEntries.reduce((sum, entry) => sum + entry.hours, 0),
    totalViolations: allViolations.length,
    errorCount,
    warningCount,
  }

  return {
    status: errorCount > 0 ? 'FAILED' : 'PASSED',
    violations: allViolations,
    summary,
  }
}

export function getRuleByName(name: string): Rule | undefined {
  return rules.find(rule => rule.name === name)
}

export function getAllRules(): Rule[] {
  return [...rules]
}