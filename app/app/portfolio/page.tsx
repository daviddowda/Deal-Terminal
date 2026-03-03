import { deals } from '@/lib/data'
import { formatCurrency } from '@/lib/utils'

export default function PortfolioPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#003049] border-b-4 border-[#C8AA6E]">
        <div className="container mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold text-white">
            Portfolio
          </h1>
          <p className="text-gray-200 mt-2">
            Active deal pipeline overview
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 border-t-4 border-[#003049]">
            <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
              Total Deals
            </div>
            <div className="text-3xl font-bold text-[#003049] mt-2">
              {deals.length}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-t-4 border-[#C8AA6E]">
            <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
              Total Revenue
            </div>
            <div className="text-3xl font-bold text-[#003049] mt-2">
              {formatCurrency(deals.reduce((sum, deal) => sum + deal.revenue, 0))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-t-4 border-[#C8AA6E]">
            <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
              Total EBITDA
            </div>
            <div className="text-3xl font-bold text-[#003049] mt-2">
              {formatCurrency(deals.reduce((sum, deal) => sum + deal.ebitda, 0))}
            </div>
          </div>
        </div>

        {/* Deals Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#003049]">
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">
                    Stage
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">
                    Industry
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider">
                    Revenue
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider">
                    EBITDA
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider">
                    Margin %
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {deals.map((deal, index) => {
                  const margin = (deal.ebitda / deal.revenue) * 100
                  const isEven = index % 2 === 0

                  return (
                    <tr
                      key={deal.id}
                      className={`${isEven ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors`}
                    >
                      <td className="px-6 py-4">
                        <div className="font-semibold text-[#003049]">
                          {deal.companyName}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-[#C8AA6E] text-[#003049]">
                          {deal.stage}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {deal.industry}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {deal.location}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-900">
                        {formatCurrency(deal.revenue)}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-green-600">
                        {formatCurrency(deal.ebitda)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span
                          className={`font-bold ${
                            margin >= 25
                              ? 'text-green-600'
                              : margin >= 20
                              ? 'text-[#C8AA6E]'
                              : 'text-orange-600'
                          }`}
                        >
                          {margin.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Showing {deals.length} active deals in the pipeline</p>
        </div>
      </div>
    </div>
  )
}
