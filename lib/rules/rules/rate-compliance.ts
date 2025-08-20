import { Rule, ValidationContext, Violation, Craft, CraftClass } from '../types'

export class RateComplianceRule implements Rule {
  name = 'rate-compliance'
  description = 'Validates that base + fringe rates meet minimum wage determination requirements'

  async validate(context: ValidationContext): Promise<Violation[]> {
    const violations: Violation[] = []
    const { project, timeEntries, employees } = context

    // Get wage determinations
    const wageDeterminations = project.wageDeterminations || []
    if (wageDeterminations.length === 0) {
      return [{
        type: 'MISSING_WAGE_DETERMINATION',
        message: 'No wage determination found for project',
        severity: 'ERROR',
        affectedRows: [],
      }]
    }

    // Get mappings
    const mappings = new Map(
      (project.mappings || []).map((m: any) => [m.sourceLabel, m])
    )

    // Group time entries by employee and craft
    const employeeEntries = new Map<string, any[]>()
    for (const entry of timeEntries) {
      if (!employeeEntries.has(entry.employeeId)) {
        employeeEntries.set(entry.employeeId, [])
      }
      employeeEntries.get(entry.employeeId)!.push(entry)
    }

    for (const [employeeId, entries] of employeeEntries) {
      const employee = employees.find(e => e.id === employeeId)
      if (!employee) continue

      for (const entry of entries) {
        const mapping = mappings.get(entry.sourceLabel)
        if (!mapping) {
          violations.push({
            type: 'UNMAPPED_SOURCE_LABEL',
            message: `Source label "${entry.sourceLabel}" not mapped to wage determination`,
            severity: 'ERROR',
            affectedRows: [entry.id],
            suggestedFix: {
              action: 'map_source_label',
              data: { sourceLabel: entry.sourceLabel, entryId: entry.id }
            }
          })
          continue
        }

        // Find the craft and class in wage determination
        const wd = wageDeterminations[0] // Use first WD for now
        const craft = wd.crafts.find((c: Craft) => c.name === mapping.craft)
        if (!craft) {
          violations.push({
            type: 'INVALID_CRAFT_MAPPING',
            message: `Craft "${mapping.craft}" not found in wage determination`,
            severity: 'ERROR',
            affectedRows: [entry.id],
          })
          continue
        }

        const craftClass = craft.classes.find((c: CraftClass) => c.name === mapping.class)
        if (!craftClass) {
          violations.push({
            type: 'INVALID_CLASS_MAPPING',
            message: `Class "${mapping.class}" not found for craft "${mapping.craft}"`,
            severity: 'ERROR',
            affectedRows: [entry.id],
          })
          continue
        }

        // Calculate required rate
        let requiredBaseRate = craftClass.baseRate
        let requiredFringeRate = craftClass.fringeRate

        // Apply apprentice rate if applicable
        if (employee.apprentice && employee.apprenticeRate) {
          requiredBaseRate *= employee.apprenticeRate
        }

        // Mock calculation of actual paid rates (in real system, get from payroll data)
        const actualBaseRate = this.calculateActualBaseRate(entry, employee)
        const actualFringeRate = this.calculateActualFringeRate(entry, employee)
        const totalActualRate = actualBaseRate + actualFringeRate
        const totalRequiredRate = requiredBaseRate + requiredFringeRate

        if (totalActualRate < totalRequiredRate) {
          const shortfall = totalRequiredRate - totalActualRate
          violations.push({
            type: 'RATE_SHORTFALL',
            message: `Rate shortfall of $${shortfall.toFixed(2)}/hr for ${employee.firstName} ${employee.lastName} (${mapping.craft} ${mapping.class})`,
            severity: 'ERROR',
            affectedRows: [entry.id],
            suggestedFix: {
              action: 'add_fringe_cash_makeup',
              data: {
                employeeId: employee.id,
                shortfall: shortfall * entry.hours,
                hourlyShortfall: shortfall,
                hours: entry.hours,
              }
            }
          })
        }
      }
    }

    return violations
  }

  private calculateActualBaseRate(entry: any, employee: any): number {
    // Mock calculation - in real system, get from integrated payroll data
    // Base rate varies by classification but we'll use a default for demo
    const baseRates: Record<string, number> = {
      'Laborer': 45.00,
      'Operator': 52.00,
      'Carpenter': 58.00,
    }
    return baseRates[employee.defaultCraft || 'Laborer'] || 45.00
  }

  private calculateActualFringeRate(entry: any, employee: any): number {
    // Mock calculation - in real system, calculate from benefits + cash
    return 18.00 // Default fringe rate for demo
  }
}