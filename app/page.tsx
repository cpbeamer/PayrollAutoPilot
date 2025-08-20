import Link from 'next/link'

export default function Dashboard() {
  const stats = [
    { name: 'Filings Due This Week', value: '3', change: '+2', changeType: 'increase' },
    { name: 'Exceptions to Resolve', value: '1', change: '-2', changeType: 'decrease' },
    { name: 'Last Run Results', value: '2/3 Passed', change: '67%', changeType: 'neutral' },
    { name: 'Active Projects', value: '12', change: '+1', changeType: 'increase' },
  ]

  const recentFilings = [
    { id: 1, project: 'Highway 101 Expansion', week: '2024-01-15', status: 'ACCEPTED', portal: 'LCPtracker' },
    { id: 2, project: 'Bay Bridge Retrofit', week: '2024-01-15', status: 'PENDING', portal: 'eComply' },
    { id: 3, project: 'BART Extension', week: '2024-01-08', status: 'REJECTED', portal: 'CA DIR' },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED': return 'text-green-600 bg-green-100'
      case 'PENDING': return 'text-yellow-600 bg-yellow-100'
      case 'REJECTED': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Monitor your certified payroll filings and compliance status</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-lg shadow">
            <p className="text-sm font-medium text-gray-600">{stat.name}</p>
            <div className="flex items-baseline">
              <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              <span className={`ml-2 text-sm ${
                stat.changeType === 'increase' ? 'text-green-600' :
                stat.changeType === 'decrease' ? 'text-red-600' : 'text-gray-500'
              }`}>
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/projects/new" className="block w-full bg-blue-600 text-white px-4 py-2 rounded text-center hover:bg-blue-700">
              Create New Project
            </Link>
            <Link href="/filings/generate" className="block w-full bg-green-600 text-white px-4 py-2 rounded text-center hover:bg-green-700">
              Generate Weekly Filing
            </Link>
            <Link href="/validate" className="block w-full bg-yellow-600 text-white px-4 py-2 rounded text-center hover:bg-yellow-700">
              Run Validation Check
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">System Status</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">LCPtracker</span>
              <span className="text-green-600 text-sm">● Online</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">eComply</span>
              <span className="text-green-600 text-sm">● Online</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">CA DIR</span>
              <span className="text-yellow-600 text-sm">● Slow</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Rules Engine</span>
              <span className="text-green-600 text-sm">● Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Filings */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Filings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Week Ending
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Portal
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentFilings.map((filing) => (
                <tr key={filing.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {filing.project}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {filing.week}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {filing.portal}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(filing.status)}`}>
                      {filing.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <Link href={`/filings/${filing.id}`} className="text-blue-600 hover:text-blue-900">
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}