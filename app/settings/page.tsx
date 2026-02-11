'use client'

import { useState, useEffect } from 'react'
import { FiArrowLeft, FiPlus, FiX, FiMail, FiMessageSquare, FiCheck, FiSave } from 'react-icons/fi'
import Link from 'next/link'

export default function Settings() {
  const [keywords, setKeywords] = useState<string[]>([])
  const [newKeyword, setNewKeyword] = useState('')
  const [defaultSections, setDefaultSections] = useState({
    executive_summary: true,
    technical_requirements: true,
    business_metrics: true,
    design_ux: true,
    dependencies: true,
    timeline: false,
    risks: false
  })
  const [formatPreference, setFormatPreference] = useState<'pdf' | 'docx'>('pdf')
  const [saved, setSaved] = useState(false)
  const [sampleDataMode, setSampleDataMode] = useState(false)

  // Load saved settings from localStorage
  useEffect(() => {
    const savedKeywords = localStorage.getItem('triggerKeywords')
    if (savedKeywords) {
      try {
        setKeywords(JSON.parse(savedKeywords))
      } catch (e) {
        console.error('Failed to parse saved keywords', e)
      }
    }

    const savedSections = localStorage.getItem('defaultSections')
    if (savedSections) {
      try {
        setDefaultSections(JSON.parse(savedSections))
      } catch (e) {
        console.error('Failed to parse saved sections', e)
      }
    }

    const savedFormat = localStorage.getItem('formatPreference')
    if (savedFormat === 'pdf' || savedFormat === 'docx') {
      setFormatPreference(savedFormat)
    }
  }, [])

  // Sample data when toggle is on
  useEffect(() => {
    if (sampleDataMode) {
      setKeywords(['feature request', '#spec-needed', 'enhancement', 'improvement', 'bug fix'])
      setDefaultSections({
        executive_summary: true,
        technical_requirements: true,
        business_metrics: true,
        design_ux: true,
        dependencies: true,
        timeline: true,
        risks: true
      })
      setFormatPreference('pdf')
    } else {
      // Reload from localStorage
      const savedKeywords = localStorage.getItem('triggerKeywords')
      if (savedKeywords) {
        try {
          setKeywords(JSON.parse(savedKeywords))
        } catch (e) {
          setKeywords([])
        }
      } else {
        setKeywords([])
      }

      const savedSections = localStorage.getItem('defaultSections')
      if (savedSections) {
        try {
          setDefaultSections(JSON.parse(savedSections))
        } catch (e) {
          setDefaultSections({
            executive_summary: true,
            technical_requirements: true,
            business_metrics: true,
            design_ux: true,
            dependencies: true,
            timeline: false,
            risks: false
          })
        }
      }

      const savedFormat = localStorage.getItem('formatPreference')
      if (savedFormat === 'pdf' || savedFormat === 'docx') {
        setFormatPreference(savedFormat)
      }
    }
  }, [sampleDataMode])

  const addKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()])
      setNewKeyword('')
    }
  }

  const removeKeyword = (keyword: string) => {
    setKeywords(keywords.filter(k => k !== keyword))
  }

  const handleSave = () => {
    localStorage.setItem('triggerKeywords', JSON.stringify(keywords))
    localStorage.setItem('defaultSections', JSON.stringify(defaultSections))
    localStorage.setItem('formatPreference', formatPreference)

    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const toggleSection = (section: keyof typeof defaultSections) => {
    setDefaultSections({
      ...defaultSections,
      [section]: !defaultSections[section]
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[hsl(120,25%,96%)] via-[hsl(140,30%,94%)] via-[hsl(160,25%,95%)] to-[hsl(100,20%,96%)]">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-2 px-3 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl transition-all duration-300 hover:shadow-md"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span className="text-sm font-medium">Back</span>
              </Link>
              <div>
                <h1 className="text-xl font-semibold text-foreground">Settings</h1>
                <p className="text-sm text-muted-foreground">Configure keywords & preferences</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Sample Data Toggle */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sample Data</span>
                <button
                  onClick={() => setSampleDataMode(!sampleDataMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    sampleDataMode ? 'bg-primary' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      sampleDataMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <button
                onClick={handleSave}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 hover:shadow-md ${
                  saved
                    ? 'bg-primary/20 text-primary border border-primary/30'
                    : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                }`}
              >
                {saved ? (
                  <>
                    <FiCheck className="w-4 h-4" />
                    <span className="text-sm">Saved!</span>
                  </>
                ) : (
                  <>
                    <FiSave className="w-4 h-4" />
                    <span className="text-sm">Save Settings</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Trigger Keywords Section */}
          <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-foreground mb-4">Trigger Keywords</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Configure keywords that the Input Collector agent will search for in Slack channels and Gmail threads.
            </p>

            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addKeyword()
                    }
                  }}
                  placeholder="Enter keyword or hashtag"
                  className="flex-1 px-3 py-2 bg-background border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  onClick={addKeyword}
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-medium transition-all duration-300 hover:shadow-md flex items-center gap-2"
                >
                  <FiPlus className="w-4 h-4" />
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {keywords.length > 0 ? (
                  keywords.map((keyword, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary rounded-xl border border-primary/20"
                    >
                      <span className="text-sm font-medium">{keyword}</span>
                      <button
                        onClick={() => removeKeyword(keyword)}
                        className="hover:bg-primary/20 rounded p-0.5 transition-colors"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground py-4">
                    No keywords configured. Add keywords to start collecting messages.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Integration Status Section */}
          <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-foreground mb-4">Connected Integrations</h2>
            <p className="text-sm text-muted-foreground mb-4">
              OAuth authentication is handled automatically by the agents. No manual connection required.
            </p>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <FiMessageSquare className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground">Slack</h3>
                    <p className="text-xs text-muted-foreground">Search channels and threads</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-sm font-medium text-primary">Connected via OAuth</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
                    <FiMail className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground">Gmail</h3>
                    <p className="text-xs text-muted-foreground">Search email threads</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-sm font-medium text-primary">Connected via OAuth</span>
                </div>
              </div>
            </div>
          </div>

          {/* Template Preferences Section */}
          <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-foreground mb-4">Template Preferences</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Configure which sections to include in generated specification documents.
            </p>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-foreground mb-3">Default Sections</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(defaultSections).map(([key, value]) => (
                    <button
                      key={key}
                      onClick={() => toggleSection(key as keyof typeof defaultSections)}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${
                        value
                          ? 'bg-primary/10 border-primary/20 text-primary'
                          : 'bg-background/50 border-border text-muted-foreground hover:border-border/60'
                      }`}
                    >
                      <span className="text-sm font-medium capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <div
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          value ? 'bg-primary border-primary' : 'border-muted'
                        }`}
                      >
                        {value && <FiCheck className="w-3 h-3 text-primary-foreground" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-foreground mb-3">Document Format</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setFormatPreference('pdf')}
                    className={`p-4 rounded-xl border transition-all duration-300 ${
                      formatPreference === 'pdf'
                        ? 'bg-primary/10 border-primary/20 text-primary'
                        : 'bg-background/50 border-border text-muted-foreground hover:border-border/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">PDF</span>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          formatPreference === 'pdf' ? 'bg-primary border-primary' : 'border-muted'
                        }`}
                      >
                        {formatPreference === 'pdf' && (
                          <div className="w-2 h-2 bg-primary-foreground rounded-full"></div>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-left text-muted-foreground">
                      Portable Document Format - universal compatibility
                    </p>
                  </button>

                  <button
                    onClick={() => setFormatPreference('docx')}
                    className={`p-4 rounded-xl border transition-all duration-300 ${
                      formatPreference === 'docx'
                        ? 'bg-primary/10 border-primary/20 text-primary'
                        : 'bg-background/50 border-border text-muted-foreground hover:border-border/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">DOCX</span>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          formatPreference === 'docx' ? 'bg-primary border-primary' : 'border-muted'
                        }`}
                      >
                        {formatPreference === 'docx' && (
                          <div className="w-2 h-2 bg-primary-foreground rounded-full"></div>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-left text-muted-foreground">
                      Microsoft Word - editable format
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
