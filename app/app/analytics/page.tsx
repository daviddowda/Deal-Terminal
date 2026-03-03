'use client'

import { deals } from '@/lib/data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, ComposedChart, Area } from 'recharts'

export default function AnalyticsPage() {
  // Aggregate historical data across all deals
  const years = [2022, 2023, 2024]

  const aggregatedData = years.map(year => {
    const totalRevenue = deals.reduce((sum, deal) => {
      const financials = deal.historicalFinancials.find(f => f.year === year)
      return sum + (financials?.revenue || 0)
    }, 0)

    const totalEbitda = deals.reduce((sum, deal) => {
      const financials = deal.historicalFinancials.find(f => f.year === year)
      return sum + (financials?.ebitda || 0)
    }, 0)

    const totalCogs = deals.reduce((sum, deal) => {
      const financials = deal.historicalFinancials.find(f => f.year === year)
      return sum + (financials?.cogs || 0)
    }, 0)

    const totalSga = deals.reduce((sum, deal) => {
      const financials = deal.historicalFinancials.find(f => f.year === year)
      return sum + (financials?.sga || 0)
    }, 0)

    return {
      year: year.toString(),
      revenue: totalRevenue / 1000000,
      ebitda: totalEbitda / 1000000,
      cogs: totalCogs / 1000000,
      sga: totalSga / 1000000,
      margin: (totalEbitda / totalRevenue) * 100,
    }
  })

  // Growth rates
  const revenueGrowth22to23 = ((aggregatedData[1].revenue - aggregatedData[0].revenue) / aggregatedData[0].revenue) * 100
  const revenueGrowth23to24 = ((aggregatedData[2].revenue - aggregatedData[1].revenue) / aggregatedData[1].revenue) * 100
  const ebitdaGrowth22to23 = ((aggregatedData[1].ebitda - aggregatedData[0].ebitda) / aggregatedData[0].ebitda) * 100
  const ebitdaGrowth23to24 = ((aggregatedData[2].ebitda - aggregatedData[1].ebitda) / aggregatedData[1].ebitda) * 100

  // Industry breakdown
  const industryData = Object.entries(
    deals.reduce((acc, deal) => {
      acc[deal.industry] = (acc[deal.industry] || 0) + deal.revenue / 1000000
      return acc
    }, {} as Record<string, number>)
  ).map(([industry, revenue]) => ({
    industry,
    revenue,
  }))

  // Deal-by-deal revenue trends
  const dealTrends = deals.map(deal => ({
    name: deal.companyName,
    ...deal.historicalFinancials.reduce((acc, f) => {
      acc[f.year] = f.revenue / 1000000
      return acc
    }, {} as Record<number, number>),
  }))

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b-2 border-[#003049] bg-[#003049]">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center space-x-3">
            <TrendingUp className="h-7 w-7 text-[#C8AA6E]" />
            <h1 className="text-3xl font-serif font-bold text-white" style={{ fontFamily: 'var(--font-serif)' }}>
              Analytics Dashboard
            </h1>
          </div>
          <p className="text-sm text-gray-200 mt-2 tracking-wide">AGGREGATED TRENDS & INSIGHTS</p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader>
              <CardDescription>Revenue Growth (2023)</CardDescription>
              <CardTitle className="text-2xl text-green-600">+{revenueGrowth22to23.toFixed(1)}%</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Revenue Growth (2024)</CardDescription>
              <CardTitle className="text-2xl text-green-600">+{revenueGrowth23to24.toFixed(1)}%</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>EBITDA Growth (2023)</CardDescription>
              <CardTitle className="text-2xl text-[#C8AA6E]">+{ebitdaGrowth22to23.toFixed(1)}%</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>EBITDA Growth (2024)</CardDescription>
              <CardTitle className="text-2xl text-[#C8AA6E]">+{ebitdaGrowth23to24.toFixed(1)}%</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-[#003049]">Aggregated Revenue & EBITDA Trends</CardTitle>
            <CardDescription>Combined performance across all portfolio deals (in millions)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <ComposedChart data={aggregatedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="year" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey="revenue" fill="#003049" fillOpacity={0.1} stroke="#003049" name="Revenue ($M)" />
                <Bar dataKey="ebitda" fill="#C8AA6E" name="EBITDA ($M)" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="margin" stroke="#16a34a" strokeWidth={3} name="EBITDA Margin %" yAxisId="right" />
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-[#003049]">Cost Structure Analysis</CardTitle>
              <CardDescription>COGS and SG&A trends (in millions)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={aggregatedData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="year" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="cogs" stackId="a" fill="#ef4444" name="COGS ($M)" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="sga" stackId="a" fill="#f97316" name="SG&A ($M)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-[#003049]">Revenue by Industry</CardTitle>
              <CardDescription>Portfolio diversification (in millions)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={industryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" stroke="#6b7280" />
                  <YAxis dataKey="industry" type="category" stroke="#6b7280" width={150} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                    }}
                    formatter={(value: number) => `$${value.toFixed(1)}M`}
                  />
                  <Bar dataKey="revenue" fill="#003049" radius={[0, 4, 4, 0]} name="Revenue ($M)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-[#003049]">Historical Performance by Deal</CardTitle>
            <CardDescription>Year-over-year revenue trends per company (in millions)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={[
                { year: '2022', ...deals.reduce((acc, deal) => ({ ...acc, [deal.companyName]: deal.historicalFinancials[0].revenue / 1000000 }), {}) },
                { year: '2023', ...deals.reduce((acc, deal) => ({ ...acc, [deal.companyName]: deal.historicalFinancials[1].revenue / 1000000 }), {}) },
                { year: '2024', ...deals.reduce((acc, deal) => ({ ...acc, [deal.companyName]: deal.historicalFinancials[2].revenue / 1000000 }), {}) },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="year" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                  }}
                />
                <Legend />
                {deals.map((deal, index) => (
                  <Line
                    key={deal.id}
                    type="monotone"
                    dataKey={deal.companyName}
                    stroke={['#003049', '#C8AA6E', '#16a34a', '#3b82f6', '#8b5cf6'][index % 5]}
                    strokeWidth={2}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-[#003049]">EBITDA Margin Evolution</CardTitle>
            <CardDescription>Profitability trends over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={aggregatedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="year" stroke="#6b7280" />
                <YAxis stroke="#6b7280" domain={[0, 40]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                  }}
                  formatter={(value: number) => `${value.toFixed(1)}%`}
                />
                <Line type="monotone" dataKey="margin" stroke="#C8AA6E" strokeWidth={4} dot={{ r: 6 }} name="EBITDA Margin %" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
