import { useEffect } from 'react'
import { useOutletContext, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Download, ExternalLink, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PortfolioSettings } from '@/types'
import { Footer } from '@/components/public/Footer'
import { normalizeExternalUrl } from '@/lib/utils'

interface OutletContext {
  settings: PortfolioSettings
  isSettingsLoading?: boolean
}

export function ResumePage() {
  const { settings, isSettingsLoading } = useOutletContext<OutletContext>()
  const resumeUrl = normalizeExternalUrl(settings.resume_url)

  useEffect(() => {
    document.title = `Resume | ${settings.site_title || 'Prajwal Parajuli'}`
  }, [settings.site_title])

  return (
    <div>
      <section className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <Button asChild variant="ghost" className="rounded-full">
                <Link to="/">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Link>
              </Button>

              {resumeUrl && (
                <div className="flex items-center gap-2">
                  <Button asChild variant="ghost" className="rounded-full">
                    <a href={resumeUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Open PDF
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="rounded-full">
                    <a href={resumeUrl} download target="_blank" rel="noreferrer">
                      <Download className="mr-2 h-4 w-4" />
                      Download PDF
                    </a>
                  </Button>
                </div>
              )}
            </div>

            {isSettingsLoading && !resumeUrl ? (
              <div className="flex h-[60vh] items-center justify-center rounded-2xl border border-white/10 bg-black/20">
                <Loader2 className="h-8 w-8 animate-spin text-white/50" />
              </div>
            ) : resumeUrl ? (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/20">
                <iframe
                  src={resumeUrl}
                  title={`Resume - ${settings.site_title || 'Prajwal Parajuli'}`}
                  className="h-[85vh] w-full"
                  style={{ border: 'none' }}
                />
              </div>
            ) : (
              <div className="flex h-[60vh] items-center justify-center rounded-2xl border border-white/10 bg-black/20">
                <div className="text-center">
                  <p className="text-lg font-medium text-foreground">Resume not uploaded yet</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Please contact me via email for a copy of my resume.
                  </p>
                  <Button asChild className="mt-4 rounded-full">
                    <a href={`mailto:${settings.contact_email}`}>Email me</a>
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>
      <Footer settings={settings} />
    </div>
  )
}
