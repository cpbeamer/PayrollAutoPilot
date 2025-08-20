'use client'

import { useState } from 'react'

export default function ValidatePage() {
  const [selectedProject, setSelectedProject] = useState('')
  const [selectedWeek, setSelectedWeek] = useState('')
  const [isValidating, setIsValidating] = useState(false)
  const [validationResult, setValidationResult] = useState<any>(null)

  const projects = [
    { id: '1', name: 'Highway 101 Expansion' },
    { id: '2', name: 'Bay Bridge Retrofit' },
    { id: '3', name: 'BART Extension Phase 2' }
  ]

  const mockValidationResult = {
    status: 'FAILED',
    violations: [
      {
        type: 'RATE_SHORTFALL',
        message: 'Rate shortfall of $2.50/hr for John Smith (Laborer Class 1)',
        severity: 'ERROR',
        affectedRows: ['entry_123'],
        suggestedFix: {
          action: 'add_fringe_cash_makeup',
          data: { shortfall: 20.00, hourlyShortfall: 2.50, hours: 8 }
        }
      },
      {
        type: 'APPRENTICE_RATIO_EXCEEDED',
        message: 'Apprentice ratio exceeded on 2024-01-15 for Carpenter: 40.0% (max: 33.3%)',
        severity: 'ERROR',
        affectedRows: ['entry_124', 'entry_125'],
        suggestedFix: {
          action: 'reduce_apprentice_hours_or_add_journeyman',
          data: { date: '2024-01-15', craft: 'Carpenter', excessApprenticeHours: 2.5 }
        }
      },
      {
        type: 'MISSING_WEEKLY_OVERTIME',
        message: 'Weekly overtime (2.50 hours over 40) may not be properly calculated for Jane Doe',
        severity: 'WARNING',
        affectedRows: ['entry_126'],
        suggestedFix: {
          action: 'review_weekly_overtime_calculation',
          data: { totalWeeklyHours: 42.5, excessHours: 2.5 }
        }
      }
    ],
    summary: {
      totalEmployees: 24,
      totalHours: 960,
      totalViolations: 3,
      errorCount: 2,
      warningCount: 1
    }
  }

  const handleValidate = async () => {
    if (!selectedProject || !selectedWeek) return
    
    setIsValidating(true)
    
    // Simulate API call
    setTimeout(() => {
      setValidationResult(mockValidationResult)
      setIsValidating(false)
    }, 3000)
  }

  const handleApplyFix = (violation: any) => {
    alert(`Would apply fix: ${violation.suggestedFix?.action}`)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'ERROR': return 'text-red-600 bg-red-100 border-red-200'
      case 'WARNING': return 'text-yellow-600 bg-yellow-100 border-yellow-200'
      default: return 'text-gray-600 bg-gray-100 border-gray-200'
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Payroll Validation</h1>
        <p className="text-gray-600">Run validation checks against wage determinations and compliance rules</p>
      </div>

      {/* Validation Form */}
      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Run Validation</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project
            </label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Week Starting
            </label>
            <input
              type="date"
              value={selectedWeek}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex items-end">
            <button
              onClick={handleValidate}
              disabled={!selectedProject || !selectedWeek || isValidating}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isValidating ? 'Validating...' : 'Run Validation'}
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isValidating && (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Running validation checks...</p>
          <p className="text-sm text-gray-500">Checking rates, ratios, overtime calculations, and compliance rules</p>
        </div>
      )}

      {/* Validation Results */}
      {validationResult && !isValidating && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Validation Summary</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                validationResult.status === 'PASSED' 
                  ? 'text-green-600 bg-green-100' 
                  : 'text-red-600 bg-red-100'
              }`}>
                {validationResult.status}
              </span>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{validationResult.summary.totalEmployees}</p>
                <p className="text-sm text-gray-500">Employees</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{validationResult.summary.totalHours}</p>
                <p className="text-sm text-gray-500">Total Hours</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{validationResult.summary.errorCount}</p>
                <p className="text-sm text-gray-500">Errors</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">{validationResult.summary.warningCount}</p>
                <p className="text-sm text-gray-500">Warnings</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{validationResult.summary.totalViolations}</p>
                <p className="text-sm text-gray-500">Total Issues</p>
              </div>
            </div>
          </div>

          {/* Violations */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Violations & Issues</h2>
            </div>
            <div className="p-6 space-y-4">
              {validationResult.violations.map((violation: any, index: number) => (
                <div
                  key={index}
                  className={`border rounded-lg p-4 ${getSeverityColor(violation.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded ${
                          violation.severity === 'ERROR' ? 'bg-red-200 text-red-800' : 'bg-yellow-200 text-yellow-800'
                        }`}>
                          {violation.severity}
                        </span>
                        <span className="ml-2 text-sm font-medium text-gray-600">
                          {violation.type.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-gray-900 mb-2">{violation.message}</p>
                      <p className="text-sm text-gray-600">
                        Affected entries: {violation.affectedRows.length}
                      </p>
                    </div>
                    
                    {violation.suggestedFix && (
                      <button
                        onClick={() => handleApplyFix(violation)}
                        className="ml-4 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Apply Fix
                      </button>
                    )}
                  </div>
                  
                  {violation.suggestedFix && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Suggested fix:</span> {violation.suggestedFix.action.replace(/_/g, ' ')}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Next Steps</h2>
            <div className="flex space-x-4">
              <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                Generate Report
              </button>
              <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                Export Violations
              </button>
              <button className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700">
                Run Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}