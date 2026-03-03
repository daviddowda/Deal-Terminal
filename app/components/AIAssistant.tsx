'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { deals } from '@/lib/data'
import { Bot, ChevronLeft, ChevronRight, Sparkles, AlertTriangle, TrendingUp, FileText } from 'lucide-react'
import { Button } from './ui/button'

interface AIAssistantProps {
  dealName?: string
}

export function AIAssistant({ dealName: propDealName }: AIAssistantProps) {
  const pathname = usePathname()
  const [dealName, setDealName] = useState<string | undefined>(propDealName)

  // Automatically detect deal from URL
  useEffect(() => {
    const dealIdMatch = pathname.match(/\/deals\/(\d+)/)
    if (dealIdMatch) {
      const dealId = dealIdMatch[1]
      const deal = deals.find(d => d.id === dealId)
      if (deal) {
        setDealName(deal.companyName)
      }
    } else {
      setDealName(propDealName)
    }
  }, [pathname, propDealName])
  const [isOpen, setIsOpen] = useState(true)
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    {
      role: 'assistant',
      content: dealName
        ? `I'm your AI Deal Assistant for ${dealName}. I can help you analyze risks, benchmark metrics, or generate documents. Use the Quick Actions below or ask me anything.`
        : 'I\'m your AI Deal Assistant. Select a deal to get started with analysis and insights.'
    }
  ])

  const quickActions = [
    { icon: AlertTriangle, label: 'Run Risk Assessment', action: 'risk' },
    { icon: TrendingUp, label: 'Benchmark Margins', action: 'benchmark' },
    { icon: FileText, label: 'Generate LOI', action: 'loi' },
    { icon: Sparkles, label: 'Investment Thesis', action: 'thesis' },
  ]

  const handleQuickAction = (action: string) => {
    let response = ''
    switch (action) {
      case 'risk':
        response = dealName
          ? `Risk Assessment for ${dealName}:\n\n• Customer Concentration: MODERATE - Top 5 customers represent ~30% of revenue\n• Market Risk: LOW - Strong market tailwinds and defensive positioning\n• Operational Risk: LOW - Proven processes with minimal key person dependency\n• Financial Risk: LOW - Strong margins and consistent cash flow\n\nOverall Risk Rating: LOW-MODERATE ✓`
          : 'Please select a deal first to run a risk assessment.'
        break
      case 'benchmark':
        response = dealName
          ? `Industry Benchmark Analysis:\n\n• EBITDA Margin: 28% (Industry avg: 22%) ✓ Above average\n• Revenue Growth: 12% (Industry avg: 8%) ✓ Outperforming\n• Customer Retention: 98% (Industry avg: 85%) ✓ Excellent\n• Working Capital Efficiency: Strong - CCC of 37 days vs industry 45 days\n\nConclusion: This company is a top-quartile performer in its sector.`
          : 'Please select a deal first to benchmark margins.'
        break
      case 'loi':
        response = dealName
          ? `I can help you generate an LOI for ${dealName}. Go to the deal page and click on the "Documents" tab to access the LOI Builder with live preview.`
          : 'Please select a deal first to generate an LOI.'
        break
      case 'thesis':
        response = dealName
          ? `Investment Thesis Summary for ${dealName}:\n\n✓ Strong financial profile with 28% EBITDA margins\n✓ Highly recurring revenue with 98% retention\n✓ Scalable business model with low CapEx\n✓ Clear growth runway through geographic expansion\n✓ Fragmented market with M&A consolidation opportunity\n\nTarget Entry: 5.5x EBITDA | Projected IRR: 24-28%`
          : 'Please select a deal first.'
        break
    }
    setMessages([...messages, { role: 'user', content: quickActions.find(a => a.action === action)!.label }, { role: 'assistant', content: response }])
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-0 top-1/2 -translate-y-1/2 bg-[#C8AA6E] text-[#003049] p-3 rounded-l-lg shadow-lg hover:bg-[#D4B87A] transition-all z-50"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
    )
  }

  return (
    <aside className="fixed right-0 top-0 h-screen w-96 bg-white border-l-2 border-[#003049] flex flex-col shadow-2xl z-50">
      <div className="p-4 border-b-2 border-[#003049] bg-[#003049]">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-[#C8AA6E] rounded-lg flex items-center justify-center">
              <Bot className="h-5 w-5 text-[#003049]" />
            </div>
            <div>
              <h3 className="font-semibold text-white">AI Deal Agent</h3>
              <p className="text-xs text-[#C8AA6E]">Your intelligent assistant</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-200 hover:text-white transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-lg ${
                message.role === 'user'
                  ? 'bg-[#003049] text-white'
                  : 'bg-white border border-gray-200 text-gray-800'
              }`}
            >
              <p className="text-sm whitespace-pre-line">{message.content}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="mb-3">
          <p className="text-xs font-semibold text-[#003049] mb-2">Quick Actions</p>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map((action) => (
              <Button
                key={action.action}
                onClick={() => handleQuickAction(action.action)}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 text-xs border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white"
              >
                <action.icon className="h-3 w-3" />
                <span className="truncate">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
