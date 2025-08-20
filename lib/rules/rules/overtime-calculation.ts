import { Rule, ValidationContext, Violation } from '../types'

export class OvertimeCalculationRule implements Rule {
  name = 'overtime-calculation'
  description = 'Validates overtime and double-time calculations and fringe treatment'

  async validate(context: ValidationContext): Promise<Violation[]> {
    const violations: Violation[] = []
    const { project, timeEntries, employees } = context

    // Group entries by employee and date
    const employeeDailyHours = new Map<string, Map<string, any[]>>()

    for (const entry of timeEntries) {
      const dateKey = entry.date.toISOString().split('T')[0]
      
      if (!employeeDailyHours.has(entry.employeeId)) {
        employeeDailyHours.set(entry.employeeId, new Map())
      }

      const employeeMap = employeeDailyHours.get(entry.employeeId)!
      if (!employeeMap.has(dateKey)) {
        employeeMap.set(dateKey, [])
      }

      employeeMap.get(dateKey)!.push(entry)
    }

    // Check each employee's daily hours
    for (const [employeeId, dateMap] of employeeDailyHours) {
      const employee = employees.find(e => e.id === employeeId)
      if (!employee) continue

      for (const [date, entries] of dateMap) {
        this.validateDailyOvertimeCalculation(entries, employee, date, violations)
      }

      // Check weekly overtime
      this.validateWeeklyOvertimeCalculation(Array.from(dateMap.values()).flat(), employee, violations)
    }

    return violations
  }

  private validateDailyOvertimeCalculation(entries: any[], employee: any, date: string, violations: Violation[]) {
    const totalHours = entries.reduce((sum, entry) => sum + entry.hours, 0)
    const regularEntries = entries.filter(e => e.type === 'REGULAR')
    const overtimeEntries = entries.filter(e => e.type === 'OVERTIME')
    const doubletimeEntries = entries.filter(e => e.type === 'DOUBLETIME')

    const regularHours = regularEntries.reduce((sum, entry) => sum + entry.hours, 0)
    const overtimeHours = overtimeEntries.reduce((sum, entry) => sum + entry.hours, 0)
    const doubletimeHours = doubletimeEntries.reduce((sum, entry) => sum + entry.hours, 0)

    // California rules: OT after 8 hours, DT after 12 hours
    if (totalHours > 12) {
      const expectedDoubletimeHours = totalHours - 12
      const expectedOvertimeHours = 4 // Hours 9-12
      const expectedRegularHours = 8

      if (Math.abs(doubletimeHours - expectedDoubletimeHours) > 0.01) {
        violations.push({
          type: 'INCORRECT_DOUBLETIME_HOURS',
          message: `Incorrect double-time hours on ${date} for ${employee.firstName} ${employee.lastName}: ${doubletimeHours} (expected: ${expectedDoubletimeHours})`,
          severity: 'ERROR',
          affectedRows: entries.map(e => e.id),
          suggestedFix: {
            action: 'correct_doubletime_hours',
            data: {
              employeeId: employee.id,
              date,
              actual: doubletimeHours,
              expected: expectedDoubletimeHours
            }
          }
        })
      }

      if (Math.abs(overtimeHours - expectedOvertimeHours) > 0.01) {
        violations.push({
          type: 'INCORRECT_OVERTIME_HOURS',
          message: `Incorrect overtime hours on ${date} for ${employee.firstName} ${employee.lastName}: ${overtimeHours} (expected: ${expectedOvertimeHours})`,
          severity: 'ERROR',
          affectedRows: entries.map(e => e.id),
          suggestedFix: {
            action: 'correct_overtime_hours',
            data: {
              employeeId: employee.id,
              date,
              actual: overtimeHours,
              expected: expectedOvertimeHours
            }
          }
        })
      }
    } else if (totalHours > 8) {
      const expectedOvertimeHours = totalHours - 8
      const expectedRegularHours = 8

      if (Math.abs(overtimeHours - expectedOvertimeHours) > 0.01) {
        violations.push({
          type: 'INCORRECT_OVERTIME_HOURS',
          message: `Incorrect overtime hours on ${date} for ${employee.firstName} ${employee.lastName}: ${overtimeHours} (expected: ${expectedOvertimeHours})`,
          severity: 'ERROR',
          affectedRows: entries.map(e => e.id),
          suggestedFix: {
            action: 'correct_overtime_hours',
            data: {
              employeeId: employee.id,
              date,
              actual: overtimeHours,
              expected: expectedOvertimeHours
            }
          }
        })
      }

      if (doubletimeHours > 0) {
        violations.push({
          type: 'UNEXPECTED_DOUBLETIME_HOURS',
          message: `Unexpected double-time hours on ${date} for ${employee.firstName} ${employee.lastName}: ${doubletimeHours} (no DT expected for ${totalHours} total hours)`,
          severity: 'ERROR',
          affectedRows: doubletimeEntries.map(e => e.id),
        })
      }
    }

    // Validate overtime rate calculation (mock - in real system, check actual pay rates)
    for (const entry of overtimeEntries) {
      if (!this.validateOvertimeRate(entry, employee)) {
        violations.push({
          type: 'INCORRECT_OVERTIME_RATE',
          message: `Overtime rate less than 1.5x base rate for ${employee.firstName} ${employee.lastName} on ${date}`,
          severity: 'ERROR',
          affectedRows: [entry.id],
          suggestedFix: {
            action: 'correct_overtime_rate',
            data: {
              employeeId: employee.id,
              entryId: entry.id,
              requiredMultiplier: 1.5
            }
          }
        })
      }
    }

    // Validate double-time rate calculation
    for (const entry of doubletimeEntries) {
      if (!this.validateDoubletimeRate(entry, employee)) {
        violations.push({
          type: 'INCORRECT_DOUBLETIME_RATE',
          message: `Double-time rate less than 2x base rate for ${employee.firstName} ${employee.lastName} on ${date}`,
          severity: 'ERROR',
          affectedRows: [entry.id],
          suggestedFix: {
            action: 'correct_doubletime_rate',
            data: {
              employeeId: employee.id,
              entryId: entry.id,
              requiredMultiplier: 2.0
            }
          }
        })
      }
    }
  }

  private validateWeeklyOvertimeCalculation(weekEntries: any[], employee: any, violations: Violation[]) {
    const totalWeeklyHours = weekEntries.reduce((sum, entry) => sum + entry.hours, 0)
    
    // California: Weekly OT after 40 hours (in addition to daily OT)
    if (totalWeeklyHours > 40) {
      // This is a simplified check - real implementation would need to coordinate with daily OT
      const weeklyOTThreshold = 40
      const excessHours = totalWeeklyHours - weeklyOTThreshold
      
      // Check if weekly OT is properly accounted for (this is complex in practice)
      const hasWeeklyOTAccounting = this.checkWeeklyOvertimeAccounting(weekEntries)
      
      if (!hasWeeklyOTAccounting) {
        violations.push({
          type: 'MISSING_WEEKLY_OVERTIME',
          message: `Weekly overtime (${excessHours.toFixed(2)} hours over 40) may not be properly calculated for ${employee.firstName} ${employee.lastName}`,
          severity: 'WARNING',
          affectedRows: weekEntries.map(e => e.id),
          suggestedFix: {
            action: 'review_weekly_overtime_calculation',
            data: {
              employeeId: employee.id,
              totalWeeklyHours,
              excessHours
            }
          }
        })
      }
    }
  }

  private validateOvertimeRate(entry: any, employee: any): boolean {
    // Mock validation - in real system, check actual pay calculation
    // Should be at least 1.5x the base rate
    return true // Assume correct for demo
  }

  private validateDoubletimeRate(entry: any, employee: any): boolean {
    // Mock validation - in real system, check actual pay calculation
    // Should be at least 2x the base rate
    return true // Assume correct for demo
  }

  private checkWeeklyOvertimeAccounting(weekEntries: any[]): boolean {
    // Mock check - in real system, verify complex weekly OT calculations
    // This involves coordinating daily and weekly OT rules
    return true // Assume correct for demo
  }
}