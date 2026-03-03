'use client'

import { deals } from '@/lib/data'
import { DealStage } from '@/lib/types'
import { DealCard } from '@/components/DealCard'
import { Sidebar } from '@/components/Sidebar'
import { AIAssistant } from '@/components/AIAssistant'

const stages: DealStage[] = ['Lead', 'NDA', 'LOI', 'Diligence', 'Closing']

const stageColors: Record<DealStage, string> = {
  'Lead': 'border-gray-400',
  'NDA': 'border-yellow-500',
  'LOI': 'border-[#C8AA6E]',
  'Diligence': 'border-[#003049]',
  'Closing': 'border-green-600',
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 ml-64 mr-96">
        <div className="border-b-2 border-[#003049] bg-white">
          <div className="px-8 py-6">
            <h1 className="text-3xl font-serif font-bold text-[#003049]">Deal Pipeline</h1>
            <p className="text-sm text-gray-600 mt-2">Track deals from lead to close</p>
          </div>
        </div>

        <div className="px-8 py-8">
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
            {stages.map((stage) => {
              const stageDeals = deals.filter((deal) => deal.stage === stage)

              return (
                <div key={stage} className="space-y-4">
                  <div className={`border-l-4 ${stageColors[stage]} pl-4 bg-white py-3 rounded-r shadow-sm`}>
                    <h2 className="text-lg font-semibold text-[#003049]">
                      {stage}
                    </h2>
                    <p className="text-sm text-gray-600">
                      {stageDeals.length} {stageDeals.length === 1 ? 'deal' : 'deals'}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {stageDeals.map((deal) => (
                      <DealCard key={deal.id} deal={deal} />
                    ))}
                    {stageDeals.length === 0 && (
                      <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
                        <p className="text-sm text-gray-500">No deals</p>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </main>

      <AIAssistant />
    </div>
  )
}
