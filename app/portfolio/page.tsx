'use client'

import { deals } from '@/lib/data'
import { Sidebar } from '@/components/Sidebar'
import { AIAssistant } from '@/components/AIAssistant'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatPercent } from '@/lib/utils'
import Link from 'next/link'
import { ArrowUpRight, TrendingUp, DollarSign, Users, Building2 } from 'lucide-react'

export default function PortfolioPage() {
  const totalRevenue = deals.reduce((sum, deal) => sum + deal.revenue, 0)
  const totalEbitda = deals.reduce((sum, deal) => sum + deal.ebitda, 0)
  const avgMargin = (totalEbitda / totalRevenue) * 100
  const totalEmployees = deals.reduce((sum, deal) => sum + deal.employees, 0)

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 ml-64 mr-96">
        <div className="border-b-2 border-[#003049] bg-white">
          <div className="px-8 py-6">
            <h1 className="text-3xl font-serif font-bold text-[#003049]">Portfolio Overview</h1>
            <p className="text-sm text-gray-600 mt-2">Cross-deal comparison and analytics</p>
          </div>
        </div>

        <div className="px-8 py-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Total Deals</p>
                  <Building2 className="h-5 w-5 text-[#C8AA6E]" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-[#003049]">{deals.length}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <DollarSign className="h-5 w-5 text-[#C8AA6E]" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-[#003049]">{formatCurrency(totalRevenue)}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Total EBITDA</p>
                  <TrendingUp className="h-5 w-5 text-[#C8AA6E]" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-green-600">{formatCurrency(totalEbitda)}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Avg Margin</p>
                  <Users className="h-5 w-5 text-[#C8AA6E]" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-[#C8AA6E]">{avgMargin.toFixed(1)}%</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-[#003049]">Portfolio Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-[#003049]">
                      <th className="text-left p-3 text-sm font-semibold text-[#003049]">Company</th>
                      <th className="text-left p-3 text-sm font-semibold text-[#003049]">Stage</th>
                      <th className="text-right p-3 text-sm font-semibold text-[#003049]">Revenue</th>
                      <th className="text-right p-3 text-sm font-semibold text-[#003049]">EBITDA</th>
                      <th className="text-right p-3 text-sm font-semibold text-[#003049]">Margin</th>
                      <th className="text-right p-3 text-sm font-semibold text-[#003049]">Entry Multiple</th>
                      <th className="text-right p-3 text-sm font-semibold text-[#003049]">Projected IRR</th>
                      <th className="text-right p-3 text-sm font-semibold text-[#003049]">Employees</th>
                      <th className="text-center p-3 text-sm font-semibold text-[#003049]">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deals.map((deal, index) => {
                      const margin = (deal.ebitda / deal.revenue) * 100
                      const totalAdjustments = deal.normalizationAdjustments.reduce((sum, adj) => sum + adj.amount, 0)
                      const adjustedEbitda = deal.ebitda + totalAdjustments
                      const entryValue = adjustedEbitda * deal.lboModel.entryMultiple
                      const equity = entryValue * (1 - deal.lboModel.leverage)

                      let projectedEbitda = adjustedEbitda
                      const holdPeriod = deal.lboModel.holdPeriod || 5
                      for (let i = 0; i < holdPeriod; i++) {
                        projectedEbitda *= (1 + deal.lboModel.growthRate)
                      }
                      const exitValue = projectedEbitda * (deal.lboModel.exitMultiple || deal.lboModel.entryMultiple)
                      const exitEquity = exitValue - (entryValue * deal.lboModel.leverage)
                      const irr = Math.pow(exitEquity / equity, 1 / holdPeriod) - 1

                      return (
                        <tr key={deal.id} className={`border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-[#C8AA6E]/10 transition-colors`}>
                          <td className="p-3 font-medium text-[#003049]">{deal.companyName}</td>
                          <td className="p-3">
                            <span className="px-2 py-1 bg-[#C8AA6E] text-white text-xs rounded-full">{deal.stage}</span>
                          </td>
                          <td className="p-3 text-right text-sm">{formatCurrency(deal.revenue)}</td>
                          <td className="p-3 text-right text-sm text-green-600 font-semibold">{formatCurrency(deal.ebitda)}</td>
                          <td className="p-3 text-right text-sm font-medium">{margin.toFixed(1)}%</td>
                          <td className="p-3 text-right text-sm">{deal.lboModel.entryMultiple.toFixed(1)}x</td>
                          <td className="p-3 text-right text-sm font-semibold text-[#C8AA6E]">{formatPercent(irr)}</td>
                          <td className="p-3 text-right text-sm">{deal.employees}</td>
                          <td className="p-3 text-center">
                            <Link
                              href={`/deals/${deal.id}`}
                              className="inline-flex items-center text-[#003049] hover:text-[#C8AA6E] transition-colors"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </Link>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-[#003049]">Top Performers by Margin</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[...deals]
                    .sort((a, b) => (b.ebitda / b.revenue) - (a.ebitda / a.revenue))
                    .slice(0, 3)
                    .map((deal) => {
                      const margin = (deal.ebitda / deal.revenue) * 100
                      return (
                        <div key={deal.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-semibold text-[#003049]">{deal.companyName}</p>
                            <p className="text-sm text-gray-600">{deal.industry}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-[#C8AA6E]">{margin.toFixed(1)}%</p>
                            <p className="text-xs text-gray-600">EBITDA Margin</p>
                          </div>
                        </div>
                      )
                    })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-[#003049]">Highest Projected Returns</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[...deals]
                    .sort((a, b) => {
                      const calcIRR = (deal: typeof deals[0]) => {
                        const totalAdj = deal.normalizationAdjustments.reduce((sum, adj) => sum + adj.amount, 0)
                        const adjEbitda = deal.ebitda + totalAdj
                        const entryVal = adjEbitda * deal.lboModel.entryMultiple
                        const eq = entryVal * (1 - deal.lboModel.leverage)
                        let projEbitda = adjEbitda
                        const hold = deal.lboModel.holdPeriod || 5
                        for (let i = 0; i < hold; i++) projEbitda *= (1 + deal.lboModel.growthRate)
                        const exitVal = projEbitda * (deal.lboModel.exitMultiple || deal.lboModel.entryMultiple)
                        const exitEq = exitVal - (entryVal * deal.lboModel.leverage)
                        return Math.pow(exitEq / eq, 1 / hold) - 1
                      }
                      return calcIRR(b) - calcIRR(a)
                    })
                    .slice(0, 3)
                    .map((deal) => {
                      const totalAdj = deal.normalizationAdjustments.reduce((sum, adj) => sum + adj.amount, 0)
                      const adjEbitda = deal.ebitda + totalAdj
                      const entryVal = adjEbitda * deal.lboModel.entryMultiple
                      const eq = entryVal * (1 - deal.lboModel.leverage)
                      let projEbitda = adjEbitda
                      const hold = deal.lboModel.holdPeriod || 5
                      for (let i = 0; i < hold; i++) projEbitda *= (1 + deal.lboModel.growthRate)
                      const exitVal = projEbitda * (deal.lboModel.exitMultiple || deal.lboModel.entryMultiple)
                      const exitEq = exitVal - (entryVal * deal.lboModel.leverage)
                      const irr = Math.pow(exitEq / eq, 1 / hold) - 1

                      return (
                        <div key={deal.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-semibold text-[#003049]">{deal.companyName}</p>
                            <p className="text-sm text-gray-600">{deal.lboModel.entryMultiple.toFixed(1)}x @ {formatPercent(deal.lboModel.leverage)} LTV</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-green-600">{formatPercent(irr)}</p>
                            <p className="text-xs text-gray-600">Projected IRR</p>
                          </div>
                        </div>
                      )
                    })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <AIAssistant />
    </div>
  )
}
