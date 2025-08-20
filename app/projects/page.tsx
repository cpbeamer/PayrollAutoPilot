import Link from 'next/link'

export default function ProjectsPage() {
  const projects = [
    {
      id: '1',
      name: 'Highway 101 Expansion',
      agency: 'Caltrans District 4',
      portal: 'LCPtracker',
      startDate: '2024-01-01',
      status: 'Active',
      lastFiling: '2024-01-15',
      employees: 24,
      filings: 12
    },
    {
      id: '2',
      name: 'Bay Bridge Retrofit',
      agency: 'Bay Area Toll Authority',
      portal: 'eComply',
      startDate: '2023-11-15',
      status: 'Active',
      lastFiling: '2024-01-15',
      employees: 18,
      filings: 8
    },
    {
      id: '3',
      name: 'BART Extension Phase 2',
      agency: 'BART',
      portal: 'CA DIR',
      startDate: '2024-01-08',
      status: 'Setup',
      lastFiling: null,
      employees: 0,
      filings: 0
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'text-green-600 bg-green-100'
      case 'Setup': return 'text-yellow-600 bg-yellow-100'
      case 'Completed': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-600">Manage your prevailing wage projects and track compliance</p>
        </div>
        <Link href="/projects/new" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          New Project
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Agency
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Portal
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employees
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Filing
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {projects.map((project) => (
                <tr key={project.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{project.name}</div>
                      <div className="text-sm text-gray-500">Started {project.startDate}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {project.agency}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {project.portal}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(project.status)}`}>
                      {project.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {project.employees}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {project.lastFiling || 'None'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <Link href={`/projects/${project.id}`} className="text-blue-600 hover:text-blue-900">
                        View
                      </Link>
                      <Link href={`/projects/${project.id}/mappings`} className="text-green-600 hover:text-green-900">
                        Mappings
                      </Link>
                      <Link href={`/projects/${project.id}/validate`} className="text-yellow-600 hover:text-yellow-900">
                        Validate
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Project Statistics */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Projects</h3>
          <p className="text-3xl font-bold text-blue-600">{projects.length}</p>
          <p className="text-sm text-gray-500 mt-1">2 active, 1 in setup</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Employees</h3>
          <p className="text-3xl font-bold text-green-600">
            {projects.reduce((sum, p) => sum + p.employees, 0)}
          </p>
          <p className="text-sm text-gray-500 mt-1">Across all active projects</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Filings</h3>
          <p className="text-3xl font-bold text-purple-600">
            {projects.reduce((sum, p) => sum + p.filings, 0)}
          </p>
          <p className="text-sm text-gray-500 mt-1">Submitted this year</p>
        </div>
      </div>
    </div>
  )
}