import { Rule, ValidationContext, Violation } from '../types'

export class ApprenticeRatioRule implements Rule {
  name = 'apprentice-ratio'
  description = 'Validates apprentice to journeyman ratio compliance per craft and per day'

  async validate(context: ValidationContext): Promise<Violation[]> {
    const violations: Violation[] = []
    const { project, timeEntries, employees } = context

    // Get mappings
    const mappings = new Map(
      (project.mappings || []).map((m: any) => [m.sourceLabel, m])
    )

    // Group entries by date and craft
    const dailyCraftHours = new Map<string, Map<string, { apprenticeHours: number, journeymanHours: number, entries: any[] }>>()

    for (const entry of timeEntries) {
      const employee = employees.find(e => e.id === entry.employeeId)
      if (!employee) continue

      const mapping = mappings.get(entry.sourceLabel)
      if (!mapping) continue

      const dateKey = entry.date.toISOString().split('T')[0]
      const craftKey = mapping.craft

      if (!dailyCraftHours.has(dateKey)) {
        dailyCraftHours.set(dateKey, new Map())
      }

      const dateMap = dailyCraftHours.get(dateKey)!
      if (!dateMap.has(craftKey)) {
        dateMap.set(craftKey, { apprenticeHours: 0, journeymanHours: 0, entries: [] })
      }

      const craftData = dateMap.get(craftKey)!
      craftData.entries.push(entry)

      if (employee.apprentice) {
        craftData.apprenticeHours += entry.hours
      } else {
        craftData.journeymanHours += entry.hours
      }
    }

    // Check ratios per craft and date
    for (const [date, craftMap] of dailyCraftHours) {
      for (const [craft, data] of craftMap) {
        const { apprenticeHours, journeymanHours, entries } = data
        
        if (apprenticeHours === 0) continue // No apprentices, no ratio to check

        // Get max ratio for this craft (mock data - in real system, get from wage determination)
        const maxRatio = this.getMaxApprenticeRatio(craft)
        
        if (journeymanHours === 0) {
          // Apprentices working but no journeymen
          violations.push({
            type: 'APPRENTICE_WITHOUT_JOURNEYMAN',
            message: `Apprentices working without journeymen on ${date} for ${craft}`,
            severity: 'ERROR',
            affectedRows: entries.filter(e => {
              const emp = employees.find(emp => emp.id === e.employeeId)
              return emp?.apprentice
            }).map(e => e.id),
            suggestedFix: {
              action: 'assign_journeyman_supervision',
              data: { date, craft, apprenticeHours }
            }
          })
          continue
        }

        const actualRatio = apprenticeHours / journeymanHours

        if (actualRatio > maxRatio) {
          violations.push({
            type: 'APPRENTICE_RATIO_EXCEEDED',
            message: `Apprentice ratio exceeded on ${date} for ${craft}: ${(actualRatio * 100).toFixed(1)}% (max: ${(maxRatio * 100).toFixed(1)}%)`,
            severity: 'ERROR',
            affectedRows: entries.map(e => e.id),
            suggestedFix: {
              action: 'reduce_apprentice_hours_or_add_journeyman',
              data: {
                date,
                craft,
                actualRatio: actualRatio * 100,
                maxRatio: maxRatio * 100,
                excessApprenticeHours: apprenticeHours - (journeymanHours * maxRatio)
              }
            }
          })
        }
      }
    }

    return violations
  }

  private getMaxApprenticeRatio(craft: string): number {
    // Mock ratios - in real system, get from wage determination or jurisdiction rules
    const ratios: Record<string, number> = {
      'Laborer': 0.25,      // 1:4 ratio (25%)
      'Operator': 0.20,     // 1:5 ratio (20%)
      'Carpenter': 0.33,    // 1:3 ratio (33%)
    }
    return ratios[craft] || 0.25 // Default to 1:4 ratio
  }
}