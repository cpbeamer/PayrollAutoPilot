import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Create organization
  const org = await prisma.organization.create({
    data: {
      name: 'Acme Construction Co.',
      fein: '12-3456789',
    }
  })

  // Create users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@acmeconstruction.com',
      name: 'Admin User',
      role: 'ORG_ADMIN',
      organizationId: org.id,
    }
  })

  const complianceUser = await prisma.user.create({
    data: {
      email: 'compliance@acmeconstruction.com',
      name: 'Compliance Manager',
      role: 'COMPLIANCE_MANAGER',
      organizationId: org.id,
    }
  })

  // Create wage determinations
  const federalWD = await prisma.wageDetermination.create({
    data: {
      juris: 'CA-Federal',
      version: 'CA2023-0012-MOD4',
      crafts: [
        {
          name: 'Laborer',
          classes: [
            { name: 'Class 1', baseRate: 45.50, fringeRate: 18.75, step: '1' },
            { name: 'Class 2', baseRate: 47.25, fringeRate: 18.75, step: '2' }
          ]
        },
        {
          name: 'Operator',
          classes: [
            { name: 'Class 1', baseRate: 52.80, fringeRate: 22.50, step: '1' },
            { name: 'Class 2', baseRate: 55.10, fringeRate: 22.50, step: '2' }
          ]
        },
        {
          name: 'Carpenter',
          classes: [
            { name: 'Journeyman', baseRate: 58.95, fringeRate: 25.40, step: 'J' }
          ]
        }
      ],
      effective: new Date('2023-10-01'),
      expiry: new Date('2024-09-30'),
    }
  })

  const stateWD = await prisma.wageDetermination.create({
    data: {
      juris: 'CA-State',
      version: 'CA-DIR-2024-1',
      crafts: [
        {
          name: 'Laborer',
          classes: [
            { name: 'General', baseRate: 46.20, fringeRate: 19.25, step: '1' }
          ]
        },
        {
          name: 'Operator',
          classes: [
            { name: 'Heavy Equipment', baseRate: 54.15, fringeRate: 23.10, step: '1' }
          ]
        }
      ],
      effective: new Date('2024-01-01'),
      expiry: new Date('2024-12-31'),
    }
  })

  // Create project
  const project = await prisma.project.create({
    data: {
      name: 'Highway 101 Expansion',
      agency: 'Caltrans District 4',
      portal: 'LCPtracker',
      startDate: new Date('2024-01-01'),
      organizationId: org.id,
      wageDeterminationIds: [federalWD.id, stateWD.id],
    }
  })

  // Connect wage determinations to project
  await prisma.project.update({
    where: { id: project.id },
    data: {
      wageDeterminations: {
        connect: [{ id: federalWD.id }, { id: stateWD.id }]
      }
    }
  })

  // Create employees with intentional issues for demo
  const employees = await Promise.all([
    // Journeymen
    prisma.employee.create({
      data: {
        firstName: 'John',
        lastName: 'Smith',
        ssnLast4Enc: '1234',
        homeZipEnc: '94102',
        eeoCategory: 'White',
        apprentice: false,
        defaultCraft: 'Laborer',
        organizationId: org.id,
      }
    }),
    prisma.employee.create({
      data: {
        firstName: 'Jane',
        lastName: 'Doe',
        ssnLast4Enc: '5678',
        homeZipEnc: '94103',
        eeoCategory: 'Hispanic',
        apprentice: false,
        defaultCraft: 'Operator',
        organizationId: org.id,
      }
    }),
    prisma.employee.create({
      data: {
        firstName: 'Mike',
        lastName: 'Johnson',
        ssnLast4Enc: '9012',
        homeZipEnc: '94104',
        eeoCategory: 'Black',
        apprentice: false,
        defaultCraft: 'Carpenter',
        organizationId: org.id,
      }
    }),
    prisma.employee.create({
      data: {
        firstName: 'Sarah',
        lastName: 'Wilson',
        ssnLast4Enc: '3456',
        homeZipEnc: '94105',
        eeoCategory: 'Asian',
        apprentice: false,
        defaultCraft: 'Laborer',
        organizationId: org.id,
      }
    }),
    // Apprentices (will cause ratio issues)
    prisma.employee.create({
      data: {
        firstName: 'Tom',
        lastName: 'Brown',
        ssnLast4Enc: '7890',
        homeZipEnc: '94106',
        eeoCategory: 'White',
        apprentice: true,
        apprenticeRate: 0.50, // 50% apprentice
        defaultCraft: 'Carpenter',
        organizationId: org.id,
      }
    }),
    prisma.employee.create({
      data: {
        firstName: 'Lisa',
        lastName: 'Davis',
        ssnLast4Enc: '2468',
        homeZipEnc: '94107',
        eeoCategory: 'Hispanic',
        apprentice: true,
        apprenticeRate: 0.60, // 60% apprentice
        defaultCraft: 'Carpenter',
        organizationId: org.id,
      }
    }),
  ])

  // Create mappings
  const mappings = await Promise.all([
    prisma.mapping.create({
      data: {
        projectId: project.id,
        sourceLabel: 'LAB001',
        craft: 'Laborer',
        class: 'Class 1',
        step: '1',
        confidence: 0.95,
      }
    }),
    prisma.mapping.create({
      data: {
        projectId: project.id,
        sourceLabel: 'OPR001',
        craft: 'Operator',
        class: 'Class 1',
        step: '1',
        confidence: 0.90,
      }
    }),
    prisma.mapping.create({
      data: {
        projectId: project.id,
        sourceLabel: 'CARP01',
        craft: 'Carpenter',
        class: 'Journeyman',
        step: 'J',
        confidence: 0.98,
      }
    }),
  ])

  // Create time entries for the week with intentional violations
  const weekStart = new Date('2024-01-15') // Monday
  const timeEntries = []

  // Normal work week for most employees
  for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
    const date = new Date(weekStart)
    date.setDate(date.getDate() + dayOffset)

    // John Smith - Laborer (will have rate shortfall)
    timeEntries.push(
      prisma.timeEntry.create({
        data: {
          employeeId: employees[0].id,
          projectId: project.id,
          date,
          hours: 8,
          type: 'REGULAR',
          sourceLabel: 'LAB001',
        }
      })
    )

    // Jane Doe - Operator (overtime issues)
    const janeHours = dayOffset < 3 ? 10 : 8 // 10 hours first 3 days
    timeEntries.push(
      prisma.timeEntry.create({
        data: {
          employeeId: employees[1].id,
          projectId: project.id,
          date,
          hours: janeHours > 8 ? 8 : janeHours,
          type: 'REGULAR',
          sourceLabel: 'OPR001',
        }
      })
    )

    if (janeHours > 8) {
      timeEntries.push(
        prisma.timeEntry.create({
          data: {
            employeeId: employees[1].id,
            projectId: project.id,
            date,
            hours: janeHours - 8,
            type: 'OVERTIME',
            sourceLabel: 'OPR001',
          }
        })
      )
    }

    // Mike Johnson - Carpenter Journeyman
    timeEntries.push(
      prisma.timeEntry.create({
        data: {
          employeeId: employees[2].id,
          projectId: project.id,
          date,
          hours: 8,
          type: 'REGULAR',
          sourceLabel: 'CARP01',
        }
      })
    )

    // Sarah Wilson - Laborer
    timeEntries.push(
      prisma.timeEntry.create({
        data: {
          employeeId: employees[3].id,
          projectId: project.id,
          date,
          hours: 8,
          type: 'REGULAR',
          sourceLabel: 'LAB001',
        }
      })
    )

    // Tom Brown - Carpenter Apprentice (will cause ratio violation)
    timeEntries.push(
      prisma.timeEntry.create({
        data: {
          employeeId: employees[4].id,
          projectId: project.id,
          date,
          hours: 8,
          type: 'REGULAR',
          sourceLabel: 'CARP01',
        }
      })
    )

    // Lisa Davis - Carpenter Apprentice (will cause ratio violation)
    timeEntries.push(
      prisma.timeEntry.create({
        data: {
          employeeId: employees[5].id,
          projectId: project.id,
          date,
          hours: 8,
          type: 'REGULAR',
          sourceLabel: 'CARP01',
        }
      })
    )
  }

  await Promise.all(timeEntries)

  // Create rule pack
  const rulePack = await prisma.rulePack.create({
    data: {
      juris: 'CA-Federal',
      version: '2024.1',
      rules: {
        rateCompliance: { enabled: true, minRateCheck: true },
        apprenticeRatio: { enabled: true, maxRatio: 0.33 },
        overtimeCalculation: { enabled: true, dailyThreshold: 8, weeklyThreshold: 40 }
      }
    }
  })

  console.log('✅ Seed completed successfully!')
  console.log(`📊 Created:`)
  console.log(`   - 1 Organization: ${org.name}`)
  console.log(`   - 2 Users`)
  console.log(`   - 2 Wage Determinations`)
  console.log(`   - 1 Project: ${project.name}`)
  console.log(`   - 6 Employees (4 journeymen, 2 apprentices)`)
  console.log(`   - 3 Mappings`)
  console.log(`   - ${timeEntries.length} Time Entries (with intentional violations)`)
  console.log(`   - 1 Rule Pack`)
  console.log('')
  console.log('🚨 Intentional violations for demo:')
  console.log('   - Rate shortfall for John Smith (Laborer)')
  console.log('   - Apprentice ratio violation (2 apprentices vs 1 journeyman for Carpenter)')
  console.log('   - Overtime calculation issues for Jane Doe')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })