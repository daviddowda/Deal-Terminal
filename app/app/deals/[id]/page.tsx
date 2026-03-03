'use client'

import { use } from 'react'
import { useState } from 'react'
import { deals } from '@/lib/data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatPercent, calculateIRR } from '@/lib/utils'
import { ArrowLeft, Building2, MapPin, Users, TrendingUp, FileText, Calculator, ChevronRight, Download, Copy, Check, DollarSign, BarChart3, LineChart, ClipboardList } from 'lucide-react'
import Link from 'next/link'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, LineChart as RechartsLineChart, Line, PieChart, Pie } from 'recharts'
import { Deal, NormalizationAdjustment } from '@/lib/types'

const stageOrder = ['Lead', 'NDA', 'LOI', 'Diligence', 'Closing']

export default function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const deal = deals.find((d) => d.id === id)

  const [activeTab, setActiveTab] = useState<'overview' | 'business-analysis' | 'working-capital' | 'customer-analytics' | 'modeling' | 'documents'>('overview')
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
    holdPeriod: 5,
    exitMultiple: deal?.lboModel.entryMultiple || 6,
  })

  // Working Capital State
  const [nwcInputs, setNwcInputs] = useState({
    dso: 45,
    dio: 60,
    dpo: 30,
  })

  // Documents State
  const [ddChecklist, setDdChecklist] = useState([
    { id: '1', category: 'Financial', item: 'Last 3 years audited financials', completed: true },
    { id: '2', category: 'Financial', item: 'Monthly P&L and balance sheets (YTD)', completed: true },
    { id: '3', category: 'Financial', item: 'Cap table and ownership structure', completed: false },
    { id: '4', category: 'Legal', item: 'Articles of incorporation', completed: true },
    { id: '5', category: 'Legal', item: 'Material contracts and agreements', completed: false },
    { id: '6', category: 'Legal', item: 'Intellectual property documentation', completed: false },
    { id: '7', category: 'Operational', item: 'Customer list with revenue breakdown', completed: true },
    { id: '8', category: 'Operational', item: 'Employee census and org chart', completed: true },
    { id: '9', category: 'Operational', item: 'Supplier and vendor agreements', completed: false },
  ])

  if (!deal) {
    return <div className="min-h-screen bg-white text-gray-900 p-8">Deal not found</div>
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

  // Business Analysis - 7 Point Rubric
  const businessRubric = [
    { category: 'Market Position', score: 85, maxScore: 100, description: 'Strong brand recognition and defensible market position' },
    { category: 'Revenue Quality', score: 90, maxScore: 100, description: 'Highly recurring with 98% customer retention' },
    { category: 'Profitability', score: 88, maxScore: 100, description: 'EBITDA margins above industry average' },
    { category: 'Growth Potential', score: 75, maxScore: 100, description: 'Multiple expansion opportunities identified' },
    { category: 'Management Team', score: 82, maxScore: 100, description: 'Experienced team with succession plan' },
    { category: 'Operational Risk', score: 78, maxScore: 100, description: 'Low key person dependency, scalable processes' },
    { category: 'Financial Risk', score: 92, maxScore: 100, description: 'Strong cash flow, minimal customer concentration' },
  ]

  const overallScore = Math.round(businessRubric.reduce((sum, item) => sum + item.score, 0) / businessRubric.length)

  // Working Capital Calculations
  const ccc = nwcInputs.dso + nwcInputs.dio - nwcInputs.dpo // Cash Conversion Cycle
  const dailyRevenue = deal.revenue > 0 ? deal.revenue / 365 : 0
  const nwcAmount = dailyRevenue * ccc

  // Customer Analytics Data
  const cohortData = [
    { cohort: '2022', retention: 95, revenue: 2.5 },
    { cohort: '2023', retention: 96, revenue: 3.2 },
    { cohort: '2024', retention: 98, revenue: 4.8 },
  ]

  const revenueConcentration = [
    { name: 'Top 5 Customers', value: 30 },
    { name: 'Next 15 Customers', value: 35 },
    { name: 'Remaining', value: 35 },
  ]

  const COLORS = ['#003049', '#C8AA6E', '#D4B87A']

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

  const handleCopyMemo = async () => {
    await navigator.clipboard.writeText(generateLOI())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadMemo = () => {
    const element = document.createElement('a')
    const file = new Blob([generateLOI()], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = `LOI_${deal.companyName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const chartData = deal.historicalFinancials.length > 0 ? deal.historicalFinancials.map((f) => ({
    year: f.year.toString(),
    Revenue: f.revenue / 1000000,
    EBITDA: f.ebitda / 1000000,
  })) : []

  // Projection table for Modeling tab
  const generateProjections = () => {
    const projections = []
    let revenue = deal.revenue
    let ebitda = adjustedEbitda

    for (let year = 0; year <= lboInputs.holdPeriod; year++) {
      if (year > 0) {
        revenue *= (1 + lboInputs.growthRate)
        ebitda *= (1 + lboInputs.growthRate)
      }

      const ebitdaMargin = (ebitda / revenue) * 100

      projections.push({
        year: year === 0 ? 'Base' : `Y${year}`,
        revenue: revenue,
        ebitda: ebitda,
        margin: ebitdaMargin,
      })
    }

    return projections
  }

  const projectionData = generateProjections()

  // Sensitivity table calculation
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

  const toggleDDItem = (id: string) => {
    setDdChecklist(ddChecklist.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    ))
  }

  const ddProgress = Math.round((ddChecklist.filter(item => item.completed).length / ddChecklist.length) * 100)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b-2 border-[#003049] bg-[#003049]">
        <div className="container mx-auto px-6 py-4">
          <Link href="/" className="inline-flex items-center text-sm text-white hover:text-[#C8AA6E] mb-3">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Pipeline
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white font-serif" style={{ fontFamily: 'var(--font-serif)' }}>{deal.companyName}</h1>
              <div className="flex items-center gap-3 mt-2">
                <Badge className="bg-[#C8AA6E] text-[#003049] hover:bg-[#D4B87A] font-semibold">{deal.stage}</Badge>
                <Badge className="bg-white/20 text-white hover:bg-white/30">{deal.industry}</Badge>
              </div>
            </div>
            <Building2 className="h-8 w-8 text-[#C8AA6E]" />
          </div>
        </div>
      </div>

      {/* Deal Progress Stepper */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            {stageOrder.map((stage, index) => (
              <div key={stage} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-colors ${
                    index <= currentStageIndex
                      ? 'bg-[#C8AA6E] text-[#003049]'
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

      <div className="container mx-auto px-6 py-6">
        <div className="flex gap-2 mb-6 border-b border-gray-200 bg-white rounded-t-lg overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: Building2 },
            { id: 'business-analysis', label: 'Business Analysis', icon: TrendingUp },
            { id: 'working-capital', label: 'Working Capital', icon: DollarSign },
            { id: 'customer-analytics', label: 'Customer Analytics', icon: BarChart3 },
            { id: 'modeling', label: 'Modeling', icon: Calculator },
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    {deal.revenue > 0 ? ((deal.ebitda / deal.revenue) * 100).toFixed(1) + '%' : 'N/A'}
                  </CardTitle>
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
                    <span className="text-gray-600">Industry:</span>
                    <span className="text-[#003049] font-medium">{deal.industry}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {chartData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-[#003049]">3-Year Financial Performance</CardTitle>
                  <CardDescription>Revenue and EBITDA trends (in millions)</CardDescription>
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
                      <Bar dataKey="EBITDA" fill="#C8AA6E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === 'business-analysis' && (
          <div className="space-y-6">
            <Card className="border-2 border-[#C8AA6E] bg-gradient-to-br from-white to-[#C8AA6E]/5">
              <CardHeader>
                <CardTitle className="text-[#003049] text-2xl">Overall Business Score</CardTitle>
                <CardDescription>Comprehensive 7-point evaluation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="text-7xl font-bold text-[#003049] mb-2">{overallScore}</div>
                  <div className="text-xl text-[#C8AA6E] font-semibold">out of 100</div>
                  <div className="mt-4">
                    <Badge className={`text-lg px-4 py-2 ${
                      overallScore >= 85 ? 'bg-green-600' : overallScore >= 70 ? 'bg-yellow-600' : 'bg-red-600'
                    } text-white`}>
                      {overallScore >= 85 ? 'Strong Buy' : overallScore >= 70 ? 'Moderate Buy' : 'Pass'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-6">
              {businessRubric.map((item, index) => (
                <Card key={index} className="border-l-4 border-[#003049]">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-[#003049] text-lg">{item.category}</CardTitle>
                      <div className="text-2xl font-bold text-[#C8AA6E]">
                        {item.score}/{item.maxScore}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-3">
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-[#C8AA6E] h-3 rounded-full transition-all"
                          style={{ width: `${(item.score / item.maxScore) * 100}%` }}
                        />
                      </div>
                    </div>
                    <p className="text-sm text-gray-700">{item.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader className="bg-[#003049]">
                <CardTitle className="text-white">EBITDA Normalization Analysis</CardTitle>
                <CardDescription className="text-[#C8AA6E]">Real-time impact of adjustments</CardDescription>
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

                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <h4 className="font-semibold text-[#003049]">Normalization Adjustments</h4>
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
                    <Button onClick={addAdjustment} className="bg-[#003049] text-white hover:bg-[#004665]">Add Adjustment</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'working-capital' && (
          <div className="space-y-6">
            <Card className="border-2 border-[#003049]">
              <CardHeader className="bg-[#003049]">
                <CardTitle className="text-white">Net Working Capital Engine</CardTitle>
                <CardDescription className="text-[#C8AA6E]">DSO, DIO, DPO Analysis</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="text-sm text-gray-600 block mb-2 font-semibold">Days Sales Outstanding (DSO)</label>
                    <Input
                      type="number"
                      value={nwcInputs.dso}
                      onChange={(e) => setNwcInputs({ ...nwcInputs, dso: parseInt(e.target.value) })}
                      className="text-lg"
                    />
                    <p className="text-xs text-gray-500 mt-1">Average collection period</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 block mb-2 font-semibold">Days Inventory Outstanding (DIO)</label>
                    <Input
                      type="number"
                      value={nwcInputs.dio}
                      onChange={(e) => setNwcInputs({ ...nwcInputs, dio: parseInt(e.target.value) })}
                      className="text-lg"
                    />
                    <p className="text-xs text-gray-500 mt-1">Inventory turnover period</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 block mb-2 font-semibold">Days Payable Outstanding (DPO)</label>
                    <Input
                      type="number"
                      value={nwcInputs.dpo}
                      onChange={(e) => setNwcInputs({ ...nwcInputs, dpo: parseInt(e.target.value) })}
                      className="text-lg"
                    />
                    <p className="text-xs text-gray-500 mt-1">Payment period to suppliers</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-gray-200">
                  <div className="bg-[#C8AA6E]/10 p-6 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Cash Conversion Cycle (CCC)</p>
                    <p className="text-4xl font-bold text-[#003049] mb-1">{ccc} days</p>
                    <p className="text-sm text-gray-600">DSO + DIO - DPO = {nwcInputs.dso} + {nwcInputs.dio} - {nwcInputs.dpo}</p>
                  </div>
                  <div className="bg-[#003049] p-6 rounded-lg">
                    <p className="text-sm text-white mb-2">Net Working Capital</p>
                    <p className="text-4xl font-bold text-[#C8AA6E] mb-1">{formatCurrency(nwcAmount)}</p>
                    <p className="text-sm text-white">Based on {ccc} days of revenue</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-[#003049]">Working Capital Impact</CardTitle>
                <CardDescription>How changes affect cash flow</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                    <div>
                      <p className="font-semibold text-[#003049]">Reducing DSO by 5 days</p>
                      <p className="text-sm text-gray-600">Faster collections</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">+{formatCurrency(dailyRevenue * 5)}</p>
                      <p className="text-xs text-gray-600">Cash freed up</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                    <div>
                      <p className="font-semibold text-[#003049]">Reducing DIO by 10 days</p>
                      <p className="text-sm text-gray-600">Better inventory management</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">+{formatCurrency(dailyRevenue * 10)}</p>
                      <p className="text-xs text-gray-600">Cash freed up</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div>
                      <p className="font-semibold text-[#003049]">Extending DPO by 5 days</p>
                      <p className="text-sm text-gray-600">Negotiate better terms</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">+{formatCurrency(dailyRevenue * 5)}</p>
                      <p className="text-xs text-gray-600">Cash retained</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'customer-analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="bg-[#003049]">
                  <CardTitle className="text-white">Revenue Concentration</CardTitle>
                  <CardDescription className="text-[#C8AA6E]">Customer diversification analysis</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={revenueConcentration}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {revenueConcentration.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="bg-[#003049]">
                  <CardTitle className="text-white">Customer Quality Metrics</CardTitle>
                  <CardDescription className="text-[#C8AA6E]">Key performance indicators</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-600">Customer Retention Rate</p>
                      <p className="text-3xl font-bold text-green-600">98%</p>
                    </div>
                    <Badge className="bg-green-600 text-white">Excellent</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-600">Average Customer LTV</p>
                      <p className="text-3xl font-bold text-blue-600">{formatCurrency(125000)}</p>
                    </div>
                    <Badge className="bg-blue-600 text-white">Strong</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-[#C8AA6E]/10 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-600">Net Revenue Retention</p>
                      <p className="text-3xl font-bold text-[#C8AA6E]">112%</p>
                    </div>
                    <Badge className="bg-[#C8AA6E] text-[#003049]">Outstanding</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-[#003049]">Cohort Analysis</CardTitle>
                <CardDescription>Revenue and retention by customer cohort</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <RechartsLineChart data={cohortData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="cohort" stroke="#6b7280" />
                    <YAxis yAxisId="left" stroke="#6b7280" />
                    <YAxis yAxisId="right" orientation="right" stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                      }}
                    />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="retention" stroke="#C8AA6E" strokeWidth={3} name="Retention %" />
                    <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#003049" strokeWidth={3} name="Revenue ($M)" />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'modeling' && (
          <div className="space-y-6">
            <Card>
              <CardHeader className="bg-[#003049]">
                <CardTitle className="text-white">LBO Model Inputs</CardTitle>
                <CardDescription className="text-[#C8AA6E]">Configure acquisition assumptions</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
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

            <Card>
              <CardHeader>
                <CardTitle className="text-[#003049]">Financial Projections</CardTitle>
                <CardDescription>5-Year revenue and EBITDA forecast</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-[#003049]">
                        <th className="border border-gray-300 p-3 text-left text-white font-semibold">Year</th>
                        <th className="border border-gray-300 p-3 text-right text-white font-semibold">Revenue</th>
                        <th className="border border-gray-300 p-3 text-right text-white font-semibold">EBITDA</th>
                        <th className="border border-gray-300 p-3 text-right text-white font-semibold">Margin %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projectionData.map((row, index) => (
                        <tr key={index} className={index === 0 ? 'bg-[#C8AA6E]/20 font-semibold' : 'hover:bg-gray-50'}>
                          <td className="border border-gray-300 p-3 text-[#003049] font-medium">{row.year}</td>
                          <td className="border border-gray-300 p-3 text-right">{formatCurrency(row.revenue)}</td>
                          <td className="border border-gray-300 p-3 text-right">{formatCurrency(row.ebitda)}</td>
                          <td className="border border-gray-300 p-3 text-right">{row.margin.toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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
              <CardHeader className="bg-[#003049]">
                <CardTitle className="text-white">Sensitivity Analysis</CardTitle>
                <CardDescription className="text-[#C8AA6E]">IRR sensitivity to Entry and Exit Multiples</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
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

        {activeTab === 'documents' && (
          <div className="space-y-6">
            <Card>
              <CardHeader className="bg-[#003049]">
                <CardTitle className="text-white">Due Diligence Checklist</CardTitle>
                <CardDescription className="text-[#C8AA6E]">Track document collection progress</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-[#003049]">Overall Progress</span>
                    <span className="text-sm font-semibold text-[#003049]">{ddProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-[#C8AA6E] h-3 rounded-full transition-all"
                      style={{ width: `${ddProgress}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {['Financial', 'Legal', 'Operational'].map(category => (
                    <div key={category}>
                      <h4 className="font-semibold text-[#003049] mb-2 text-sm uppercase tracking-wide">{category}</h4>
                      <div className="space-y-2 mb-4">
                        {ddChecklist.filter(item => item.category === category).map(item => (
                          <div
                            key={item.id}
                            className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                              item.completed ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={item.completed}
                              onChange={() => toggleDDItem(item.id)}
                              className="w-5 h-5 text-[#C8AA6E] rounded focus:ring-[#C8AA6E]"
                            />
                            <span className={`text-sm flex-1 ${item.completed ? 'text-gray-700' : 'text-gray-900 font-medium'}`}>
                              {item.item}
                            </span>
                            {item.completed && <Check className="h-5 w-5 text-green-600" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="bg-[#003049]">
                <CardTitle className="text-white">Indication of Interest (IOI)</CardTitle>
                <CardDescription className="text-[#C8AA6E]">Preliminary non-binding offer</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="bg-[#C8AA6E]/10 p-6 rounded-lg border-2 border-[#C8AA6E]">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Indicative Valuation Range</p>
                      <p className="text-2xl font-bold text-[#003049]">
                        {formatCurrency(adjustedEbitda * 5.5)} - {formatCurrency(adjustedEbitda * 6.5)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Target Entry Multiple</p>
                      <p className="text-2xl font-bold text-[#C8AA6E]">
                        {lboInputs.entryMultiple.toFixed(1)}x EBITDA
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  The IOI is a preliminary expression of interest that outlines the general terms of a potential acquisition.
                  It is non-binding and subject to completion of due diligence.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="bg-[#003049]">
                <CardTitle className="text-white">Letter of Intent (LOI)</CardTitle>
                <CardDescription className="text-[#C8AA6E]">Generated based on current deal parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800 bg-gray-50 p-6 rounded-lg border border-gray-300 leading-relaxed">
                  {generateLOI()}
                </pre>
                <div className="flex gap-3">
                  <Button
                    onClick={handleCopyMemo}
                    className="flex items-center gap-2 bg-[#003049] text-white hover:bg-[#004665]"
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
                    onClick={handleDownloadMemo}
                    variant="outline"
                    className="flex items-center gap-2 border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white"
                  >
                    <Download className="h-4 w-4" />
                    Download as TXT
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
