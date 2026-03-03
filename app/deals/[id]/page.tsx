'use client'

import { use, useState } from 'react'
import { deals } from '@/lib/data'
import { Sidebar } from '@/components/Sidebar'
import { AIAssistant } from '@/components/AIAssistant'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatPercent, calculateIRR } from '@/lib/utils'
import { ArrowLeft, Building2, MapPin, Users, TrendingUp, FileText, Calculator, ChevronRight, Download, Copy, Check, Sparkles, Activity, DollarSign, BarChart3 } from 'lucide-react'
import Link from 'next/link'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts'
import { Deal, NormalizationAdjustment } from '@/lib/types'

const stageOrder = ['Lead', 'NDA', 'LOI', 'Diligence', 'Closing']

export default function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const deal = deals.find((d) => d.id === id)

  const [activeTab, setActiveTab] = useState<'overview' | 'business' | 'working-capital' | 'customers' | 'financials' | 'modeling' | 'projections' | 'documents'>('overview')
  const [adjustments, setAdjustments] = useState<NormalizationAdjustment[]>(
    deal?.normalizationAdjustments || []
  )
  const [adjustmentsEnabled, setAdjustmentsEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries((deal?.normalizationAdjustments || []).map(adj => [adj.id, true]))
  )
  const [newAdjustment, setNewAdjustment] = useState({ description: '', amount: '' })
  const [copied, setCopied] = useState(false)

  const [lboInputs, setLboInputs] = useState({
    entryMultiple: deal?.lboModel.entryMultiple || 6,
    leverage: deal?.lboModel.leverage || 0.6,
    growthRate: deal?.lboModel.growthRate || 0.1,
    holdPeriod: deal?.lboModel.holdPeriod || 5,
    exitMultiple: deal?.lboModel.exitMultiple || deal?.lboModel.entryMultiple || 6,
  })

  if (!deal) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 ml-64 mr-96 p-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[#003049]">Deal not found</h1>
            <Link href="/" className="text-[#C8AA6E] hover:underline mt-4 inline-block">
              Return to Pipeline
            </Link>
          </div>
        </main>
        <AIAssistant />
      </div>
    )
  }

  const totalAdjustments = adjustments
    .filter(adj => adjustmentsEnabled[adj.id])
    .reduce((sum, adj) => sum + adj.amount, 0)
  const adjustedEbitda = deal.ebitda + totalAdjustments

  const addAdjustment = () => {
    if (newAdjustment.description && newAdjustment.amount) {
      const newAdj = {
        id: `adj-${Date.now()}`,
        description: newAdjustment.description,
        amount: parseFloat(newAdjustment.amount),
      }
      setAdjustments([...adjustments, newAdj])
      setAdjustmentsEnabled({ ...adjustmentsEnabled, [newAdj.id]: true })
      setNewAdjustment({ description: '', amount: '' })
    }
  }

  const removeAdjustment = (id: string) => {
    setAdjustments(adjustments.filter((adj) => adj.id !== id))
    const newEnabled = { ...adjustmentsEnabled }
    delete newEnabled[id]
    setAdjustmentsEnabled(newEnabled)
  }

  const toggleAdjustment = (id: string) => {
    setAdjustmentsEnabled({
      ...adjustmentsEnabled,
      [id]: !adjustmentsEnabled[id]
    })
  }

  const calculateLBO = () => {
    const enterpriseValue = adjustedEbitda * lboInputs.entryMultiple
    const debtAmount = enterpriseValue * lboInputs.leverage
    const equityInvestment = enterpriseValue - debtAmount

    let projectedEbitda = adjustedEbitda
    for (let i = 0; i < lboInputs.holdPeriod; i++) {
      projectedEbitda *= (1 + lboInputs.growthRate)
    }

    const exitValue = projectedEbitda * lboInputs.exitMultiple
    const equityValue = exitValue - debtAmount

    const irr = calculateIRR(equityInvestment, equityValue, lboInputs.holdPeriod)
    const cashOnCash = equityValue / equityInvestment

    return {
      enterpriseValue,
      debtAmount,
      equityInvestment,
      projectedEbitda,
      exitValue,
      equityValue,
      irr,
      cashOnCash,
    }
  }

  const lboResults = calculateLBO()

  const generateLOI = () => {
    const offerPrice = adjustedEbitda * lboInputs.entryMultiple

    return `LETTER OF INTENT

TO: ${deal.companyName}
FROM: Anchor Street Capital
DATE: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

RE: Proposed Acquisition of ${deal.companyName}

Dear Seller,

Anchor Street Capital is pleased to submit this non-binding Letter of Intent to acquire ${deal.companyName}, a ${deal.industry.toLowerCase()} business located in ${deal.location}.

PROPOSED TRANSACTION TERMS:

Purchase Price: ${formatCurrency(offerPrice)}
Structure: Asset Purchase / Stock Purchase (TBD)
Basis: ${lboInputs.entryMultiple.toFixed(1)}x Adjusted EBITDA of ${formatCurrency(adjustedEbitda)}

COMPANY OVERVIEW:

${deal.description}

Recent Performance:
- Revenue: ${formatCurrency(deal.revenue)}
- EBITDA: ${formatCurrency(deal.ebitda)}
- Adjusted EBITDA: ${formatCurrency(adjustedEbitda)}
- Employees: ${deal.employees}

NEXT STEPS:

1. Execution of mutual Non-Disclosure Agreement
2. Preliminary due diligence review
3. Site visit and management meetings
4. Definitive purchase agreement negotiation
5. Closing (estimated 60-90 days from LOI execution)

This Letter of Intent is non-binding and subject to completion of satisfactory due diligence, negotiation of definitive agreements, and approval by Anchor Street Capital's investment committee.

We look forward to working with you on this transaction.

Sincerely,

Anchor Street Capital
Investment Team`
  }

  const generateDDChecklist = () => {
    return `DUE DILIGENCE CHECKLIST - ${deal.companyName}

FINANCIAL DUE DILIGENCE
☐ 3 years of audited financial statements
☐ Monthly financials for current year
☐ Revenue by customer and product
☐ Accounts receivable aging
☐ Accounts payable aging
☐ Debt schedule and loan agreements
☐ Working capital analysis
☐ CapEx schedule
☐ Tax returns (3 years)

OPERATIONAL DUE DILIGENCE
☐ Organizational chart
☐ Employee list with compensation
☐ Customer contracts
☐ Supplier agreements
☐ Facility leases
☐ Equipment list and condition
☐ Technology systems and licenses
☐ Insurance policies

LEGAL DUE DILIGENCE
☐ Corporate formation documents
☐ Material contracts
☐ Litigation history
☐ Intellectual property
☐ Regulatory compliance
☐ Employment agreements
☐ Non-compete agreements

COMMERCIAL DUE DILIGENCE
☐ Market size and growth
☐ Competitive landscape
☐ Customer interviews
☐ Pricing analysis
☐ Growth initiatives
☐ Sales pipeline

Generated: ${new Date().toLocaleDateString()}`
  }

  const handleCopyDoc = async (content: string) => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadDoc = (content: string, filename: string) => {
    const element = document.createElement('a')
    const file = new Blob([content], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = filename
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const chartData = deal.historicalFinancials.map((f) => ({
    year: f.year.toString(),
    Revenue: f.revenue / 1000000,
    EBITDA: f.ebitda / 1000000,
    'Gross Profit': (f.grossProfit || 0) / 1000000,
  }))

  const entryMultiples = [4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5]
  const exitMultiples = [4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5]

  const calculateSensitivityIRR = (entryMult: number, exitMult: number) => {
    const ev = adjustedEbitda * entryMult
    const debt = ev * lboInputs.leverage
    const equity = ev - debt

    let projEbitda = adjustedEbitda
    for (let i = 0; i < lboInputs.holdPeriod; i++) {
      projEbitda *= (1 + lboInputs.growthRate)
    }

    const exitVal = projEbitda * exitMult
    const equityVal = exitVal - debt

    return calculateIRR(equity, equityVal, lboInputs.holdPeriod)
  }

  const currentStageIndex = stageOrder.indexOf(deal.stage)

  const totalScore = deal.businessAnalysis.reduce((sum, item) => sum + item.score, 0)
  const maxTotalScore = deal.businessAnalysis.reduce((sum, item) => sum + item.maxScore, 0)
  const strengthPercentage = (totalScore / maxTotalScore) * 100

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 ml-64 mr-96">
        <div className="border-b-2 border-[#003049] bg-white">
          <div className="px-8 py-4">
            <Link href="/" className="inline-flex items-center text-sm text-gray-600 hover:text-[#003049] mb-3">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Pipeline
            </Link>
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-[#003049] font-serif">{deal.companyName}</h1>
                <div className="flex items-center gap-3 mt-2">
                  <Badge className="bg-[#C8AA6E] text-white hover:bg-[#B59A5F]">{deal.stage}</Badge>
                  <Badge className="bg-white border-2 border-[#003049] text-[#003049]">{deal.industry}</Badge>
                  <span className="text-sm text-gray-600">{deal.location}</span>
                </div>
              </div>
              <Building2 className="h-8 w-8 text-[#C8AA6E]" />
            </div>
          </div>

          <div className="bg-gray-50 px-8 py-4">
            <div className="flex items-center justify-between max-w-4xl mx-auto">
              {stageOrder.map((stage, index) => (
                <div key={stage} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-colors ${
                      index <= currentStageIndex
                        ? 'bg-[#C8AA6E] text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      {index + 1}
                    </div>
                    <span className={`text-xs mt-2 font-medium ${
                      index <= currentStageIndex ? 'text-[#003049]' : 'text-gray-500'
                    }`}>
                      {stage}
                    </span>
                  </div>
                  {index < stageOrder.length - 1 && (
                    <div className={`h-0.5 flex-1 mx-2 mb-6 transition-colors ${
                      index < currentStageIndex ? 'bg-[#C8AA6E]' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-8 py-6">
          <div className="flex gap-2 mb-6 border-b border-gray-200 bg-white rounded-t-lg overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: Building2 },
              { id: 'business', label: 'Business Analysis', icon: Sparkles },
              { id: 'working-capital', label: 'Working Capital', icon: Activity },
              { id: 'customers', label: 'Customer Analytics', icon: Users },
              { id: 'financials', label: 'Financial Adjustments', icon: DollarSign },
              { id: 'modeling', label: 'LBO Model', icon: Calculator },
              { id: 'projections', label: 'Projections', icon: TrendingUp },
              { id: 'documents', label: 'Documents', icon: FileText },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-[#C8AA6E] text-[#003049]'
                    : 'border-transparent text-gray-600 hover:text-[#003049]'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader>
                    <CardDescription>Revenue</CardDescription>
                    <CardTitle className="text-2xl text-[#003049]">{formatCurrency(deal.revenue)}</CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader>
                    <CardDescription>EBITDA</CardDescription>
                    <CardTitle className="text-2xl text-green-600">
                      {formatCurrency(deal.ebitda)}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader>
                    <CardDescription>EBITDA Margin</CardDescription>
                    <CardTitle className="text-2xl text-[#C8AA6E]">
                      {((deal.ebitda / deal.revenue) * 100).toFixed(1)}%
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader>
                    <CardDescription>Employees</CardDescription>
                    <CardTitle className="text-2xl text-[#003049]">{deal.employees}</CardTitle>
                  </CardHeader>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">Company Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-gray-700 leading-relaxed">{deal.description}</p>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-[#C8AA6E]" />
                      <span className="text-gray-600">Location:</span>
                      <span className="text-[#003049] font-medium">{deal.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-[#C8AA6E]" />
                      <span className="text-gray-600">Employees:</span>
                      <span className="text-[#003049] font-medium">{deal.employees}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <ChevronRight className="h-4 w-4 text-[#C8AA6E]" />
                      <span className="text-gray-600">Source:</span>
                      <span className="text-[#003049] font-medium">{deal.source}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="h-4 w-4 text-[#C8AA6E]" />
                      <span className="text-gray-600">Founded:</span>
                      <span className="text-[#003049] font-medium">{deal.foundedYear}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">3-Year Financial Performance</CardTitle>
                  <CardDescription>Revenue, EBITDA, and Gross Profit trends (in millions)</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="year" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '6px',
                        }}
                        labelStyle={{ color: '#003049', fontWeight: 600 }}
                      />
                      <Legend />
                      <Bar dataKey="Revenue" fill="#003049" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Gross Profit" fill="#6b7280" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="EBITDA" fill="#C8AA6E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'business' && (
            <div className="space-y-6">
              <Card className="border-2 border-[#C8AA6E]">
                <CardHeader className="bg-[#C8AA6E]/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-[#003049]">Overall Business Strength</CardTitle>
                      <CardDescription>7-point rubric assessment</CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-4xl font-bold text-[#C8AA6E]">{totalScore}/{maxTotalScore}</p>
                      <p className="text-sm text-gray-600">Total Score</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-[#003049]">Strength Meter</span>
                      <span className="text-sm font-semibold text-[#C8AA6E]">{strengthPercentage.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#003049] to-[#C8AA6E] transition-all duration-500"
                        style={{ width: `${strengthPercentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-600 mt-1">
                      <span>Weak</span>
                      <span>Average</span>
                      <span>Strong</span>
                      <span>Excellent</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {deal.businessAnalysis.map((item, index) => {
                      const percentage = (item.score / item.maxScore) * 100
                      return (
                        <div key={index} className="p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-[#003049]">{item.category}</h3>
                              <p className="text-sm text-gray-600 mt-1">{item.notes}</p>
                            </div>
                            <div className="text-right ml-4">
                              <p className="text-2xl font-bold text-[#C8AA6E]">{item.score}/{item.maxScore}</p>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                            <div
                              className={`h-full rounded-full transition-all ${
                                percentage >= 80 ? 'bg-green-500' : percentage >= 60 ? 'bg-[#C8AA6E]' : 'bg-orange-500'
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'working-capital' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardDescription>Net Working Capital</CardDescription>
                    <CardTitle className="text-2xl text-[#003049]">
                      {formatCurrency(deal.workingCapital.netWorkingCapital)}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader>
                    <CardDescription>Cash Conversion Cycle</CardDescription>
                    <CardTitle className="text-2xl text-[#C8AA6E]">
                      {deal.workingCapital.cashConversionCycle} days
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader>
                    <CardDescription>AR + Inventory - AP</CardDescription>
                    <CardTitle className="text-2xl text-green-600">
                      {formatCurrency(
                        deal.workingCapital.accountsReceivable +
                        deal.workingCapital.inventory -
                        deal.workingCapital.accountsPayable
                      )}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">Working Capital Components</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-gray-600 mb-1">Accounts Receivable</p>
                      <p className="text-2xl font-bold text-[#003049] mb-2">
                        {formatCurrency(deal.workingCapital.accountsReceivable)}
                      </p>
                      <p className="text-sm text-gray-600">DSO: {deal.workingCapital.daysOutstanding.dso} days</p>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                      <p className="text-sm text-gray-600 mb-1">Inventory</p>
                      <p className="text-2xl font-bold text-[#003049] mb-2">
                        {formatCurrency(deal.workingCapital.inventory)}
                      </p>
                      <p className="text-sm text-gray-600">DIO: {deal.workingCapital.daysOutstanding.dio} days</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm text-gray-600 mb-1">Accounts Payable</p>
                      <p className="text-2xl font-bold text-[#003049] mb-2">
                        {formatCurrency(deal.workingCapital.accountsPayable)}
                      </p>
                      <p className="text-sm text-gray-600">DPO: {deal.workingCapital.daysOutstanding.dpo} days</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">Efficiency Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-[#003049]">Days Sales Outstanding (DSO)</p>
                        <p className="text-sm text-gray-600">Average time to collect receivables</p>
                      </div>
                      <p className="text-2xl font-bold text-[#C8AA6E]">{deal.workingCapital.daysOutstanding.dso}</p>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-[#003049]">Days Inventory Outstanding (DIO)</p>
                        <p className="text-sm text-gray-600">Average time inventory is held</p>
                      </div>
                      <p className="text-2xl font-bold text-[#C8AA6E]">{deal.workingCapital.daysOutstanding.dio}</p>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-[#003049]">Days Payable Outstanding (DPO)</p>
                        <p className="text-sm text-gray-600">Average time to pay suppliers</p>
                      </div>
                      <p className="text-2xl font-bold text-[#C8AA6E]">{deal.workingCapital.daysOutstanding.dpo}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'customers' && deal.customerMetrics && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader>
                    <CardDescription>Total Customers</CardDescription>
                    <CardTitle className="text-2xl text-[#003049]">{deal.customerMetrics.totalCustomers}</CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader>
                    <CardDescription>Annual Recurring Revenue</CardDescription>
                    <CardTitle className="text-2xl text-green-600">
                      {formatCurrency(deal.customerMetrics.arr)}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader>
                    <CardDescription>Net Revenue Retention</CardDescription>
                    <CardTitle className="text-2xl text-[#C8AA6E]">
                      {(deal.customerMetrics.nrr * 100).toFixed(0)}%
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader>
                    <CardDescription>Churn Rate</CardDescription>
                    <CardTitle className="text-2xl text-orange-600">
                      {(deal.customerMetrics.churnRate * 100).toFixed(1)}%
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-[#003049]">Unit Economics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-[#003049]">Customer Acquisition Cost</p>
                        <p className="text-sm text-gray-600">Cost to acquire new customer</p>
                      </div>
                      <p className="text-2xl font-bold text-[#C8AA6E]">{formatCurrency(deal.customerMetrics.cac)}</p>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-[#003049]">Lifetime Value</p>
                        <p className="text-sm text-gray-600">Expected value per customer</p>
                      </div>
                      <p className="text-2xl font-bold text-green-600">{formatCurrency(deal.customerMetrics.ltv)}</p>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-[#C8AA6E]/10 rounded-lg border-2 border-[#C8AA6E]">
                      <div>
                        <p className="font-semibold text-[#003049]">LTV / CAC Ratio</p>
                        <p className="text-sm text-gray-600">Efficiency metric</p>
                      </div>
                      <p className="text-2xl font-bold text-[#003049]">
                        {(deal.customerMetrics.ltv / deal.customerMetrics.cac).toFixed(1)}x
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-[#003049]">Top Customers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {deal.customerMetrics.topCustomers.map((customer, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <p className="font-semibold text-[#003049]">{customer.name}</p>
                            <p className="text-sm text-gray-600">{customer.percentage.toFixed(1)}% of revenue</p>
                          </div>
                          <p className="text-lg font-bold text-[#C8AA6E]">{formatCurrency(customer.revenue)}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">Cohort Analysis</CardTitle>
                  <CardDescription>Revenue progression by customer cohort</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={deal.customerMetrics.cohorts.map((cohort, idx) => ({
                      cohort: cohort.cohortName,
                      ...cohort.revenueProgression.reduce((acc, rev, i) => ({
                        ...acc,
                        [`Year ${i}`]: rev / 1000000
                      }), {})
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="cohort" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="Year 0" stroke="#003049" strokeWidth={2} />
                      <Line type="monotone" dataKey="Year 1" stroke="#C8AA6E" strokeWidth={2} />
                      <Line type="monotone" dataKey="Year 2" stroke="#22c55e" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'financials' && (
            <div className="space-y-6">
              <Card className="border-[#C8AA6E] border-2">
                <CardHeader className="bg-[#003049]/5">
                  <CardTitle className="text-[#003049]">EBITDA Analysis</CardTitle>
                  <CardDescription>Real-time impact of adjustments</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Reported EBITDA</p>
                      <p className="text-2xl font-semibold text-[#003049]">
                        {formatCurrency(deal.ebitda)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Adjustments</p>
                      <p className="text-2xl font-semibold text-green-600">
                        +{formatCurrency(totalAdjustments)}
                      </p>
                    </div>
                    <div className="bg-[#C8AA6E]/10 px-4 py-3 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Adjusted EBITDA</p>
                      <p className="text-3xl font-bold text-[#C8AA6E]">
                        {formatCurrency(adjustedEbitda)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">Normalization Adjustments</CardTitle>
                  <CardDescription>Toggle adjustments to see real-time impact</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {adjustments.map((adj) => (
                    <div
                      key={adj.id}
                      className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                        adjustmentsEnabled[adj.id]
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <input
                          type="checkbox"
                          checked={adjustmentsEnabled[adj.id]}
                          onChange={() => toggleAdjustment(adj.id)}
                          className="w-5 h-5 text-[#C8AA6E] rounded focus:ring-[#C8AA6E]"
                        />
                        <p className="text-sm font-medium text-gray-900">{adj.description}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className={`text-sm font-semibold ${
                          adjustmentsEnabled[adj.id] ? 'text-green-600' : 'text-gray-400'
                        }`}>
                          +{formatCurrency(adj.amount)}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeAdjustment(adj.id)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}

                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <Input
                      placeholder="Adjustment description"
                      value={newAdjustment.description}
                      onChange={(e) =>
                        setNewAdjustment({ ...newAdjustment, description: e.target.value })
                      }
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      placeholder="Amount"
                      value={newAdjustment.amount}
                      onChange={(e) =>
                        setNewAdjustment({ ...newAdjustment, amount: e.target.value })
                      }
                      className="w-40"
                    />
                    <Button onClick={addAdjustment} className="bg-[#003049] hover:bg-[#004665]">
                      Add Adjustment
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'modeling' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">LBO Model Inputs</CardTitle>
                  <CardDescription>Configure acquisition assumptions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                    <div>
                      <label className="text-sm text-gray-600 block mb-2 font-medium">Entry Multiple</label>
                      <Input
                        type="number"
                        step="0.1"
                        value={lboInputs.entryMultiple}
                        onChange={(e) =>
                          setLboInputs({ ...lboInputs, entryMultiple: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600 block mb-2 font-medium">Leverage (LTV)</label>
                      <Input
                        type="number"
                        step="0.05"
                        value={lboInputs.leverage}
                        onChange={(e) =>
                          setLboInputs({ ...lboInputs, leverage: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600 block mb-2 font-medium">Growth Rate</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={lboInputs.growthRate}
                        onChange={(e) =>
                          setLboInputs({ ...lboInputs, growthRate: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600 block mb-2 font-medium">Hold Period (Years)</label>
                      <Input
                        type="number"
                        value={lboInputs.holdPeriod}
                        onChange={(e) =>
                          setLboInputs({ ...lboInputs, holdPeriod: parseInt(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600 block mb-2 font-medium">Exit Multiple</label>
                      <Input
                        type="number"
                        step="0.1"
                        value={lboInputs.exitMultiple}
                        onChange={(e) =>
                          setLboInputs({ ...lboInputs, exitMultiple: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-[#003049]">
                  <CardHeader className="bg-[#003049]/5">
                    <CardTitle className="text-[#003049]">Entry</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    <div>
                      <p className="text-sm text-gray-600">Enterprise Value</p>
                      <p className="text-2xl font-semibold text-[#003049]">
                        {formatCurrency(lboResults.enterpriseValue)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Debt</p>
                      <p className="text-2xl font-semibold text-orange-600">
                        {formatCurrency(lboResults.debtAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Equity Investment</p>
                      <p className="text-2xl font-semibold text-[#C8AA6E]">
                        {formatCurrency(lboResults.equityInvestment)}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-green-600">
                  <CardHeader className="bg-green-50">
                    <CardTitle className="text-green-700">Exit (Year {lboInputs.holdPeriod})</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    <div>
                      <p className="text-sm text-gray-600">Projected EBITDA</p>
                      <p className="text-2xl font-semibold text-gray-900">
                        {formatCurrency(lboResults.projectedEbitda)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Exit Value</p>
                      <p className="text-2xl font-semibold text-gray-900">
                        {formatCurrency(lboResults.exitValue)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Equity Value</p>
                      <p className="text-2xl font-semibold text-green-600">
                        {formatCurrency(lboResults.equityValue)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-2 border-[#C8AA6E] bg-[#C8AA6E]/5">
                <CardHeader>
                  <CardTitle className="text-[#003049]">Returns Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">IRR</p>
                      <p className="text-5xl font-bold text-[#003049]">
                        {formatPercent(lboResults.irr)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Cash-on-Cash</p>
                      <p className="text-5xl font-bold text-[#C8AA6E]">
                        {lboResults.cashOnCash.toFixed(2)}x
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">Sensitivity Analysis</CardTitle>
                  <CardDescription>IRR sensitivity to Entry and Exit Multiples</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr>
                          <th className="border border-gray-300 bg-[#003049] text-white p-3 text-sm font-semibold">
                            Entry / Exit
                          </th>
                          {exitMultiples.map(exitMult => (
                            <th key={exitMult} className="border border-gray-300 bg-[#003049] text-white p-3 text-sm font-semibold">
                              {exitMult.toFixed(1)}x
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {entryMultiples.map(entryMult => (
                          <tr key={entryMult}>
                            <td className="border border-gray-300 bg-[#003049] text-white p-3 text-sm font-semibold text-center">
                              {entryMult.toFixed(1)}x
                            </td>
                            {exitMultiples.map(exitMult => {
                              const irr = calculateSensitivityIRR(entryMult, exitMult)
                              const isCurrentCell = entryMult === lboInputs.entryMultiple && exitMult === lboInputs.exitMultiple
                              const bgColor = irr >= 0.25 ? 'bg-green-100' : irr >= 0.20 ? 'bg-yellow-50' : 'bg-red-50'
                              return (
                                <td
                                  key={`${entryMult}-${exitMult}`}
                                  className={`border border-gray-300 p-3 text-center text-sm font-medium ${bgColor} ${
                                    isCurrentCell ? 'ring-2 ring-[#C8AA6E] ring-inset' : ''
                                  }`}
                                >
                                  {formatPercent(irr)}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-gray-600 mt-4">
                    <span className="inline-block w-4 h-4 bg-green-100 border border-gray-300 mr-2"></span>
                    IRR ≥ 25%
                    <span className="inline-block w-4 h-4 bg-yellow-50 border border-gray-300 ml-4 mr-2"></span>
                    IRR 20-25%
                    <span className="inline-block w-4 h-4 bg-red-50 border border-gray-300 ml-4 mr-2"></span>
                    IRR &lt; 20%
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'projections' && deal.lboProjections && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">5-Year LBO Projections</CardTitle>
                  <CardDescription>Revenue, EBITDA, and Debt Paydown Schedule</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b-2 border-[#003049]">
                          <th className="text-left p-3 text-sm font-semibold text-[#003049]">Year</th>
                          <th className="text-right p-3 text-sm font-semibold text-[#003049]">Revenue</th>
                          <th className="text-right p-3 text-sm font-semibold text-[#003049]">EBITDA</th>
                          <th className="text-right p-3 text-sm font-semibold text-[#003049]">Cash Flow</th>
                          <th className="text-right p-3 text-sm font-semibold text-[#003049]">Debt Paydown</th>
                          <th className="text-right p-3 text-sm font-semibold text-[#003049]">Debt Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deal.lboProjections.map((projection, index) => (
                          <tr key={index} className={`border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                            <td className="p-3 font-semibold text-[#003049]">
                              {projection.year === 0 ? 'Entry' : `Year ${projection.year}`}
                            </td>
                            <td className="p-3 text-right">{formatCurrency(projection.revenue)}</td>
                            <td className="p-3 text-right font-semibold text-green-600">{formatCurrency(projection.ebitda)}</td>
                            <td className="p-3 text-right text-blue-600">{formatCurrency(projection.cashFlow)}</td>
                            <td className="p-3 text-right text-orange-600">{formatCurrency(projection.debtPaydown)}</td>
                            <td className="p-3 text-right font-semibold">{formatCurrency(projection.debtBalance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-[#003049]">Revenue & EBITDA Growth</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={deal.lboProjections.filter(p => p.year > 0).map(p => ({
                        year: `Year ${p.year}`,
                        Revenue: p.revenue / 1000000,
                        EBITDA: p.ebitda / 1000000,
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="year" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="Revenue" stroke="#003049" strokeWidth={2} />
                        <Line type="monotone" dataKey="EBITDA" stroke="#C8AA6E" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-[#003049]">Debt Paydown Schedule</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={deal.lboProjections.filter(p => p.year > 0).map(p => ({
                        year: `Year ${p.year}`,
                        Debt: p.debtBalance / 1000000,
                        Paydown: p.debtPaydown / 1000000,
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="year" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="Debt" fill="#003049" />
                        <Bar dataKey="Paydown" fill="#22c55e" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">Document Suite</CardTitle>
                  <CardDescription>Generate key deal documents with live preview</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      onClick={() => {}}
                      className="p-6 border-2 border-[#003049] rounded-lg hover:bg-[#003049]/5 transition-all text-left"
                    >
                      <FileText className="h-8 w-8 text-[#C8AA6E] mb-3" />
                      <h3 className="font-semibold text-[#003049] mb-1">Letter of Intent</h3>
                      <p className="text-sm text-gray-600">Generate LOI with deal terms</p>
                    </button>
                    <button
                      onClick={() => {}}
                      className="p-6 border-2 border-[#003049] rounded-lg hover:bg-[#003049]/5 transition-all text-left"
                    >
                      <FileText className="h-8 w-8 text-[#C8AA6E] mb-3" />
                      <h3 className="font-semibold text-[#003049] mb-1">DD Checklist</h3>
                      <p className="text-sm text-gray-600">Due diligence requirements</p>
                    </button>
                    <button
                      onClick={() => {}}
                      className="p-6 border-2 border-[#003049] rounded-lg hover:bg-[#003049]/5 transition-all text-left"
                    >
                      <FileText className="h-8 w-8 text-[#C8AA6E] mb-3" />
                      <h3 className="font-semibold text-[#003049] mb-1">IOI Template</h3>
                      <p className="text-sm text-gray-600">Indication of interest</p>
                    </button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">Letter of Intent</CardTitle>
                  <CardDescription>Generated based on current deal parameters</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800 bg-gray-50 p-6 rounded-lg border border-gray-300 leading-relaxed">
                    {generateLOI()}
                  </pre>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleCopyDoc(generateLOI())}
                      className="flex items-center gap-2 bg-[#003049] hover:bg-[#004665]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy to Clipboard
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => handleDownloadDoc(generateLOI(), `LOI_${deal.companyName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`)}
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download as TXT
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">Due Diligence Checklist</CardTitle>
                  <CardDescription>Comprehensive DD requirements</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800 bg-gray-50 p-6 rounded-lg border border-gray-300 leading-relaxed">
                    {generateDDChecklist()}
                  </pre>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleCopyDoc(generateDDChecklist())}
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </Button>
                    <Button
                      onClick={() => handleDownloadDoc(generateDDChecklist(), `DD_Checklist_${deal.companyName.replace(/\s+/g, '_')}.txt`)}
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      <AIAssistant dealName={deal.companyName} />
    </div>
  )
}
