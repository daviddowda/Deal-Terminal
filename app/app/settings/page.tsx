'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Settings, Save, RefreshCw } from 'lucide-react'

export default function SettingsPage() {
  const [companyName, setCompanyName] = useState('Anchor Street Capital')
  const [primaryColor, setPrimaryColor] = useState('#003049')
  const [accentColor, setAccentColor] = useState('#C8AA6E')
  const [logo, setLogo] = useState('A')
  const [userEmail, setUserEmail] = useState('team@anchorstreet.com')
  const [userName, setUserName] = useState('Investment Team')

  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    setCompanyName('Anchor Street Capital')
    setPrimaryColor('#003049')
    setAccentColor('#C8AA6E')
    setLogo('A')
    setUserEmail('team@anchorstreet.com')
    setUserName('Investment Team')
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b-2 border-[#003049] bg-[#003049]">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center space-x-3">
            <Settings className="h-7 w-7 text-[#C8AA6E]" />
            <h1 className="text-3xl font-serif font-bold text-white" style={{ fontFamily: 'var(--font-serif)' }}>
              Settings
            </h1>
          </div>
          <p className="text-sm text-gray-200 mt-2 tracking-wide">BRANDING & USER PREFERENCES</p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 space-y-6 max-w-4xl">
        <Card>
          <CardHeader className="bg-[#003049]">
            <CardTitle className="text-white">Branding Settings</CardTitle>
            <CardDescription className="text-[#C8AA6E]">Customize the look and feel of your terminal</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div>
              <label className="block text-sm font-semibold text-[#003049] mb-2">Company Name</label>
              <Input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Your company name"
              />
              <p className="text-xs text-gray-500 mt-1">This will appear in the sidebar and throughout the application</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-[#003049] mb-2">Primary Color (Navy)</label>
                <div className="flex gap-3 items-center">
                  <Input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-20 h-10"
                  />
                  <Input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    placeholder="#003049"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Used for headers and primary elements</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#003049] mb-2">Accent Color (Gold)</label>
                <div className="flex gap-3 items-center">
                  <Input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-20 h-10"
                  />
                  <Input
                    type="text"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    placeholder="#C8AA6E"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Used for highlights and accents</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#003049] mb-2">Logo Initial</label>
              <Input
                type="text"
                maxLength={2}
                value={logo}
                onChange={(e) => setLogo(e.target.value.toUpperCase())}
                placeholder="A"
                className="w-24"
              />
              <p className="text-xs text-gray-500 mt-1">Single letter or 2-character logo for the sidebar</p>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <h4 className="font-semibold text-[#003049] mb-4">Preview</h4>
              <div className="p-6 bg-gray-50 rounded-lg border-2 border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: accentColor }}
                  >
                    <span className="font-bold text-xl" style={{ color: primaryColor }}>{logo}</span>
                  </div>
                  <div>
                    <h1 className="text-xl font-serif font-bold" style={{ color: primaryColor }}>{companyName}</h1>
                    <p className="text-xs" style={{ color: accentColor }}>Deal Terminal</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div
                    className="px-4 py-2 rounded-lg text-white font-semibold"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Primary Button
                  </div>
                  <div
                    className="px-4 py-2 rounded-lg font-semibold"
                    style={{ backgroundColor: accentColor, color: primaryColor }}
                  >
                    Accent Button
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-[#003049]">
            <CardTitle className="text-white">User Settings</CardTitle>
            <CardDescription className="text-[#C8AA6E]">Personal information and preferences</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div>
              <label className="block text-sm font-semibold text-[#003049] mb-2">Display Name</label>
              <Input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#003049] mb-2">Email Address</label>
              <Input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="your@email.com"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-[#003049]">
            <CardTitle className="text-white">Data & Privacy</CardTitle>
            <CardDescription className="text-[#C8AA6E]">Manage your data and export options</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <Button variant="outline" className="w-full justify-start border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white">
              Export All Deal Data (CSV)
            </Button>
            <Button variant="outline" className="w-full justify-start border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white">
              Export Financial Models (Excel)
            </Button>
            <Button variant="outline" className="w-full justify-start border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white">
              Export All Documents (ZIP)
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-[#003049]">
            <CardTitle className="text-white">Notification Preferences</CardTitle>
            <CardDescription className="text-[#C8AA6E]">Control how you receive updates</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-semibold text-[#003049]">Deal Stage Updates</p>
                <p className="text-sm text-gray-600">Get notified when deals move stages</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 text-[#C8AA6E] rounded focus:ring-[#C8AA6E]" />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-semibold text-[#003049]">Document Uploads</p>
                <p className="text-sm text-gray-600">Alert when new documents are added</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 text-[#C8AA6E] rounded focus:ring-[#C8AA6E]" />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-semibold text-[#003049]">Weekly Summary</p>
                <p className="text-sm text-gray-600">Receive weekly portfolio summary emails</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 text-[#C8AA6E] rounded focus:ring-[#C8AA6E]" />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button
            onClick={handleSave}
            className="flex-1 bg-[#003049] text-white hover:bg-[#004665] flex items-center justify-center gap-2"
          >
            <Save className="h-4 w-4" />
            {saved ? 'Saved!' : 'Save Changes'}
          </Button>
          <Button
            onClick={handleReset}
            variant="outline"
            className="flex-1 border-[#003049] text-[#003049] hover:bg-[#003049] hover:text-white flex items-center justify-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Reset to Defaults
          </Button>
        </div>
      </div>
    </div>
  )
}
