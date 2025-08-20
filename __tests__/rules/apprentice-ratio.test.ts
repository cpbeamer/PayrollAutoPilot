import { ApprenticeRatioRule } from '@/lib/rules/rules/apprentice-ratio'
import { ValidationContext } from '@/lib/rules/types'

describe('ApprenticeRatioRule', () => {
  let rule: ApprenticeRatioRule
  let mockContext: ValidationContext

  beforeEach(() => {
    rule = new ApprenticeRatioRule()
    
    mockContext = {
      project: {
        id: 'project-1',
        mappings: [
          {
            sourceLabel: 'CARP01',
            craft: 'Carpenter',
            class: 'Journeyman',
            step: 'J'
          }
        ]
      },
      timeEntries: [],
      employees: [
        {
          id: 'emp-1',
          firstName: 'John',
          lastName: 'Smith',
          apprentice: false
        },
        {
          id: 'emp-2',
          firstName: 'Jane',
          lastName: 'Doe',
          apprentice: true,
          apprenticeRate: 0.75
        }
      ],
      weekStart: new Date('2024-01-15')
    }
  })

  it('should pass when no apprentices are working', async () => {
    mockContext.timeEntries = [
      {
        id: 'entry-1',
        employeeId: 'emp-1',
        projectId: 'project-1',
        date: new Date('2024-01-15'),
        hours: 8,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[0]
      }
    ]

    const violations = await rule.validate(mockContext)
    expect(violations).toHaveLength(0)
  })

  it('should pass when apprentice ratio is within limits', async () => {
    mockContext.timeEntries = [
      // Journeyman - 8 hours
      {
        id: 'entry-1',
        employeeId: 'emp-1',
        projectId: 'project-1',
        date: new Date('2024-01-15'),
        hours: 8,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[0]
      },
      // Apprentice - 2 hours (25% ratio, within 33% limit)
      {
        id: 'entry-2',
        employeeId: 'emp-2',
        projectId: 'project-1',
        date: new Date('2024-01-15'),
        hours: 2,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[1]
      }
    ]

    const violations = await rule.validate(mockContext)
    expect(violations).toHaveLength(0)
  })

  it('should detect apprentice ratio violation', async () => {
    mockContext.timeEntries = [
      // Journeyman - 8 hours
      {
        id: 'entry-1',
        employeeId: 'emp-1',
        projectId: 'project-1',
        date: new Date('2024-01-15'),
        hours: 8,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[0]
      },
      // Apprentice - 4 hours (50% ratio, exceeds 33% limit)
      {
        id: 'entry-2',
        employeeId: 'emp-2',
        projectId: 'project-1',
        date: new Date('2024-01-15'),
        hours: 4,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[1]
      }
    ]

    const violations = await rule.validate(mockContext)
    
    expect(violations).toHaveLength(1)
    expect(violations[0].type).toBe('APPRENTICE_RATIO_EXCEEDED')
    expect(violations[0].severity).toBe('ERROR')
    expect(violations[0].message).toContain('50.0%')
    expect(violations[0].message).toContain('33.3%')
    expect(violations[0].affectedRows).toEqual(['entry-1', 'entry-2'])
    expect(violations[0].suggestedFix?.action).toBe('reduce_apprentice_hours_or_add_journeyman')
  })

  it('should detect apprentices working without journeymen', async () => {
    mockContext.timeEntries = [
      // Only apprentice working, no journeyman
      {
        id: 'entry-1',
        employeeId: 'emp-2',
        projectId: 'project-1',
        date: new Date('2024-01-15'),
        hours: 8,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[1]
      }
    ]

    const violations = await rule.validate(mockContext)
    
    expect(violations).toHaveLength(1)
    expect(violations[0].type).toBe('APPRENTICE_WITHOUT_JOURNEYMAN')
    expect(violations[0].severity).toBe('ERROR')
    expect(violations[0].message).toContain('Apprentices working without journeymen')
    expect(violations[0].affectedRows).toEqual(['entry-1'])
    expect(violations[0].suggestedFix?.action).toBe('assign_journeyman_supervision')
  })

  it('should check ratios per craft separately', async () => {
    // Add another craft mapping
    mockContext.project.mappings.push({
      sourceLabel: 'LAB001',
      craft: 'Laborer',
      class: 'Class 1',
      step: '1'
    })

    mockContext.timeEntries = [
      // Carpenter journeyman - 8 hours
      {
        id: 'entry-1',
        employeeId: 'emp-1',
        projectId: 'project-1',
        date: new Date('2024-01-15'),
        hours: 8,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[0]
      },
      // Carpenter apprentice - 4 hours (50% ratio - violation)
      {
        id: 'entry-2',
        employeeId: 'emp-2',
        projectId: 'project-1',
        date: new Date('2024-01-15'),
        hours: 4,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[1]
      },
      // Laborer (different craft) - should not affect carpenter ratio
      {
        id: 'entry-3',
        employeeId: 'emp-1',
        projectId: 'project-1',
        date: new Date('2024-01-15'),
        hours: 4,
        type: 'REGULAR',
        sourceLabel: 'LAB001',
        employee: mockContext.employees[0]
      }
    ]

    const violations = await rule.validate(mockContext)
    
    expect(violations).toHaveLength(1)
    expect(violations[0].type).toBe('APPRENTICE_RATIO_EXCEEDED')
    expect(violations[0].message).toContain('Carpenter')
  })

  it('should check ratios per day separately', async () => {
    const day1 = new Date('2024-01-15')
    const day2 = new Date('2024-01-16')

    mockContext.timeEntries = [
      // Day 1: Good ratio
      {
        id: 'entry-1',
        employeeId: 'emp-1',
        projectId: 'project-1',
        date: day1,
        hours: 8,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[0]
      },
      {
        id: 'entry-2',
        employeeId: 'emp-2',
        projectId: 'project-1',
        date: day1,
        hours: 2,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[1]
      },
      // Day 2: Bad ratio
      {
        id: 'entry-3',
        employeeId: 'emp-1',
        projectId: 'project-1',
        date: day2,
        hours: 4,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[0]
      },
      {
        id: 'entry-4',
        employeeId: 'emp-2',
        projectId: 'project-1',
        date: day2,
        hours: 4,
        type: 'REGULAR',
        sourceLabel: 'CARP01',
        employee: mockContext.employees[1]
      }
    ]

    const violations = await rule.validate(mockContext)
    
    expect(violations).toHaveLength(1)
    expect(violations[0].message).toContain('2024-01-16')
  })
})