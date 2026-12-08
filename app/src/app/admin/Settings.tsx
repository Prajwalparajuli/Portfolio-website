import { useEffect, useState, useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, Upload, FileText, Github, Linkedin, Twitter, Mail, Plus, Trash2, User, Camera } from 'lucide-react'
import { PortfolioSettings } from '@/types'
import { getSettings, updateSetting, uploadResume, supabase } from '@/lib/supabase'
import { cn, normalizeExternalUrl } from '@/lib/utils'

const URL_SETTING_KEYS = new Set(['github_url', 'linkedin_url', 'twitter_url', 'resume_url'])

export function AdminSettings() {
  const [settings, setSettings] = useState<PortfolioSettings | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingResume, setIsUploadingResume] = useState(false)
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [photoUrl, setPhotoUrl] = useState<string>('')
  const lastSavedSnapshotRef = useRef('')
  const hasHydratedRef = useRef(false)

  useEffect(() => {
    getSettings().then((data) => {
      setSettings(data)
      lastSavedSnapshotRef.current = JSON.stringify(data)
      hasHydratedRef.current = true
    })
    // Load photo URL from settings
    supabase.from('settings').select('*').eq('key', 'photo_url').maybeSingle().then(({ data }) => {
      if (data?.value) setPhotoUrl(data.value)
    })
  }, [])

  const persistSettings = useCallback(async (nextSettings: PortfolioSettings, announce = false) => {
    setIsSubmitting(true)
    if (announce) {
      setSaveMessage(null)
    }

    try {
      const updates = Object.entries(nextSettings)
        .filter(([, value]) => value !== undefined) // skip undefined keys like photo_url before upload
        .map(([key, value]) => {
          if (key === 'education') {
            const entries = Array.isArray(value)
              ? value.map((entry) => ({
                  ...entry,
                  url: entry.url ? normalizeExternalUrl(entry.url) : undefined,
                }))
              : []
            return updateSetting(key, JSON.stringify(entries))
          }
          const strValue = typeof value === 'string' ? value : ''
          return updateSetting(key, URL_SETTING_KEYS.has(key) ? normalizeExternalUrl(strValue) : strValue)
        })
      await Promise.all(updates)
      lastSavedSnapshotRef.current = JSON.stringify(nextSettings)
      setSaveMessage(announce ? 'Settings saved successfully!' : 'Autosaved')
      setTimeout(() => setSaveMessage(null), announce ? 3000 : 1800)
    } catch (error) {
      console.error('Error saving settings:', error)
      setSaveMessage('Error saving settings. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }, [])

  useEffect(() => {
    if (!settings || !hasHydratedRef.current) return

    const nextSnapshot = JSON.stringify(settings)
    if (nextSnapshot === lastSavedSnapshotRef.current) return

    setSaveMessage('Autosaving…')
    const timeoutId = window.setTimeout(() => {
      void persistSettings(settings)
    }, 700)

    return () => window.clearTimeout(timeoutId)
  }, [settings, persistSettings])

  const handleSave = async () => {
    if (!settings) return
    await persistSettings(settings, true)
  }

  const handleResumeUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file')
      return
    }

    setIsUploadingResume(true)
    try {
      const url = await uploadResume(file)
      if (url && settings) {
        const updated = { ...settings, resume_url: url }
        setSettings(updated)
        lastSavedSnapshotRef.current = JSON.stringify(updated)
        setSaveMessage('Resume uploaded successfully!')
        setTimeout(() => setSaveMessage(null), 3000)
      }
    } catch (error) {
      console.error('Error uploading resume:', error)
      setSaveMessage('Error uploading resume. Please try again.')
    } finally {
      setIsUploadingResume(false)
      e.target.value = ''
    }
  }, [settings])

  const handleRemoveResume = useCallback(async () => {
    if (!settings) return
    setIsUploadingResume(true)
    try {
      await updateSetting('resume_url', '')
      const updated = { ...settings, resume_url: '' }
      setSettings(updated)
      lastSavedSnapshotRef.current = JSON.stringify(updated)
      setSaveMessage('Resume removed.')
      setTimeout(() => setSaveMessage(null), 3000)
    } catch (error) {
      console.error('Error removing resume:', error)
      setSaveMessage('Error removing resume. Please try again.')
    } finally {
      setIsUploadingResume(false)
    }
  }, [settings])

  const handlePhotoUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (JPG, PNG, etc.)')
      return
    }

    setIsUploadingPhoto(true)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `headshot-${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('project-covers')
        .upload(fileName, file, { contentType: file.type })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('project-covers')
        .getPublicUrl(fileName)

      await updateSetting('photo_url', publicUrl)
      setPhotoUrl(publicUrl)
      // Also sync into settings state so autosave doesn't overwrite
      if (settings) {
        const updated = { ...settings, photo_url: publicUrl }
        setSettings(updated)
        lastSavedSnapshotRef.current = JSON.stringify(updated)
      }
      setSaveMessage('Photo uploaded!')
      setTimeout(() => setSaveMessage(null), 3000)
    } catch (error) {
      console.error('Error uploading photo:', error)
      setSaveMessage('Error uploading photo.')
    } finally {
      setIsUploadingPhoto(false)
      e.target.value = ''
    }
  }, [settings])

  if (!settings) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your portfolio settings and personal information
        </p>
      </div>

      <div className="space-y-6">
        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="glass mb-6">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="social">Social Links</TabsTrigger>
            <TabsTrigger value="resume">Resume</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-lg">Site Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="site_title">Site Title</Label>
                  <Input
                    id="site_title"
                    value={settings.site_title}
                    onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
                    placeholder="AI Portfolio"
                    className="bg-black/40 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="site_description">Site Description</Label>
                  <Input
                    id="site_description"
                    value={settings.site_description}
                    onChange={(e) => setSettings({ ...settings, site_description: e.target.value })}
                    placeholder="Portfolio of a Data Scientist & Data Analyst"
                    className="bg-black/40 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="now_line">Now / status line (optional)</Label>
                  <Input
                    id="now_line"
                    value={settings.now_line ?? ''}
                    onChange={(e) => setSettings({ ...settings, now_line: e.target.value })}
                    placeholder="e.g. Building X · Open to ML roles"
                    className="bg-black/40 border-white/10"
                  />
                  <p className="text-xs text-muted-foreground">
                    Short line shown on the hero, e.g. what you&apos;re doing or availability.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-lg">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={settings.bio}
                    onChange={(e) => setSettings({ ...settings, bio: e.target.value })}
                    placeholder="Write a brief bio about yourself..."
                    className="bg-black/40 border-white/10 min-h-[120px]"
                  />
                  <p className="text-xs text-muted-foreground">
                    This will be displayed on your portfolio homepage.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact_email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Contact Email
                  </Label>
                  <Input
                    id="contact_email"
                    type="email"
                    value={settings.contact_email}
                    onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                    placeholder="your.email@example.com"
                    className="bg-black/40 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location (optional)</Label>
                  <Input
                    id="location"
                    value={settings.location ?? ''}
                    onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                    placeholder="e.g. San Francisco, CA"
                    className="bg-black/40 border-white/10"
                  />
                  <p className="text-xs text-muted-foreground">Shown in hero and footer.</p>
                </div>
              </CardContent>
            </Card>

            {/* Photo upload */}
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-lg">Profile Photo</CardTitle>
                <p className="text-sm text-muted-foreground">Upload a headshot for your hero section. Helps recruiters put a face to the name.</p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Profile" className="h-24 w-24 rounded-2xl border-2 border-white/10 object-cover" />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-dashed border-white/20 bg-white/5">
                      <User className="h-10 w-10 text-muted-foreground/40" />
                    </div>
                  )}
                  <div className="space-y-2">
                    <label className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-dashed cursor-pointer transition-colors",
                      "border-white/20 hover:border-white/40"
                    )}>
                      {isUploadingPhoto ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Camera className="h-4 w-4" />
                          {photoUrl ? 'Change Photo' : 'Upload Photo'}
                        </>
                      )}
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        disabled={isUploadingPhoto}
                      />
                    </label>
                    <p className="text-xs text-muted-foreground">JPG, PNG, or WebP. Square crop recommended.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-lg">Education & Certifications</CardTitle>
                <p className="text-sm text-muted-foreground">Build credibility on your public site.</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {(settings.education ?? []).map((entry, i) => (
                  <div key={i} className="p-4 rounded-lg bg-black/40 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={entry.type}
                        onChange={(e) => {
                          const next = [...(settings.education ?? [])]
                          next[i] = { ...next[i], type: e.target.value as 'education' | 'certification' }
                          setSettings({ ...settings, education: next })
                        }}
                        className="bg-black/40 border border-white/10 rounded px-2 py-1.5 text-sm"
                      >
                        <option value="education">Education</option>
                        <option value="certification">Certification</option>
                      </select>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setSettings({ ...settings, education: (settings.education ?? []).filter((_, j) => j !== i) })}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    <Input placeholder="Title (e.g. B.S. Computer Science)" value={entry.title} onChange={(e) => { const next = [...(settings.education ?? [])]; next[i] = { ...next[i], title: e.target.value }; setSettings({ ...settings, education: next }) }} className="bg-black/40 border-white/10" />
                    <Input placeholder="Issuer (e.g. MIT)" value={entry.issuer} onChange={(e) => { const next = [...(settings.education ?? [])]; next[i] = { ...next[i], issuer: e.target.value }; setSettings({ ...settings, education: next }) }} className="bg-black/40 border-white/10" />
                    <Input placeholder="Date (e.g. 2020)" value={entry.date} onChange={(e) => { const next = [...(settings.education ?? [])]; next[i] = { ...next[i], date: e.target.value }; setSettings({ ...settings, education: next }) }} className="bg-black/40 border-white/10" />
                    <Input placeholder="URL (optional)" value={entry.url ?? ''} onChange={(e) => { const next = [...(settings.education ?? [])]; next[i] = { ...next[i], url: e.target.value || undefined }; setSettings({ ...settings, education: next }) }} className="bg-black/40 border-white/10" />
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => setSettings({ ...settings, education: [...(settings.education ?? []), { type: 'education', title: '', issuer: '', date: '' }] })} className="gap-2">
                  <Plus className="h-4 w-4" /> Add entry
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social" className="space-y-6">
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-lg">Social Links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="github_url" className="flex items-center gap-2">
                    <Github className="h-4 w-4" />
                    GitHub URL
                  </Label>
                  <Input
                    id="github_url"
                    value={settings.github_url}
                    onChange={(e) => setSettings({ ...settings, github_url: e.target.value })}
                    placeholder="https://github.com/yourusername"
                    className="bg-black/40 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedin_url" className="flex items-center gap-2">
                    <Linkedin className="h-4 w-4" />
                    LinkedIn URL
                  </Label>
                  <Input
                    id="linkedin_url"
                    value={settings.linkedin_url}
                    onChange={(e) => setSettings({ ...settings, linkedin_url: e.target.value })}
                    placeholder="https://linkedin.com/in/yourusername"
                    className="bg-black/40 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twitter_url" className="flex items-center gap-2">
                    <Twitter className="h-4 w-4" />
                    Twitter URL
                  </Label>
                  <Input
                    id="twitter_url"
                    value={settings.twitter_url}
                    onChange={(e) => setSettings({ ...settings, twitter_url: e.target.value })}
                    placeholder="https://twitter.com/yourusername"
                    className="bg-black/40 border-white/10"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="resume" className="space-y-6">
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-lg">Resume PDF</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Upload a PDF resume to display and offer for download on your public <code className="text-foreground/70">/resume</code> page.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Upload Resume (PDF)</Label>
                  <div className="flex flex-wrap items-center gap-4">
                    {settings.resume_url && (
                      <>
                        <a
                          href={normalizeExternalUrl(settings.resume_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm"
                        >
                          <FileText className="h-4 w-4" />
                          View Current Resume
                        </a>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleRemoveResume}
                          disabled={isUploadingResume}
                          className="text-destructive hover:text-destructive gap-1.5"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </Button>
                      </>
                    )}
                    <label className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-dashed cursor-pointer transition-colors text-sm",
                      "border-white/20 hover:border-white/40"
                    )}>
                      {isUploadingResume ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Upload className="h-4 w-4" />
                          {settings.resume_url ? 'Upload New Resume' : 'Upload Resume'}
                        </>
                      )}
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,application/pdf"
                        onChange={handleResumeUpload}
                        disabled={isUploadingResume}
                      />
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex items-center justify-between">
          <div>
            {saveMessage && (
              <p className={cn(
                "text-sm",
                saveMessage.includes('Error') ? "text-destructive" : "text-green-400"
              )}>
                {saveMessage}
              </p>
            )}
          </div>
          <Button 
            onClick={handleSave} 
            disabled={isSubmitting}
            size="lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
