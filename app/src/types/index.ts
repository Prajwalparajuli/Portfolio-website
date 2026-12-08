export interface NarrativeMetric {
  label: string
  value: string
  context?: string
}

export interface NarrativeScreenshot {
  url: string
  caption: string
}

export interface NarrativeChartDataPoint {
  label: string
  value: number
  /** Secondary value for stacked charts */
  value2?: number
  /** Custom color override */
  color?: string
}

export interface NarrativeChart {
  /** Chart type to render */
  type: 'horizontal-bar' | 'stacked-bar' | 'donut'
  /** Chart title */
  title: string
  /** Data points */
  data: NarrativeChartDataPoint[]
  /** Format for values */
  valueFormat?: 'percent' | 'number' | 'currency'
  /** X-axis label */
  xLabel?: string
  /** Y-axis label */
  yLabel?: string
  /** Labels for stacked chart legend */
  legend?: string[]
  /** Accent note below chart */
  insight?: string
}

export interface NarrativeCallout {
  title: string
  value: string
  description: string
  type: 'success' | 'warning' | 'info' | 'critical'
}

export interface NarrativePipelineStep {
  label: string
  detail: string
  icon?: string
}

export interface NarrativeTheme {
  /** CSS color for accent elements */
  accent: string
  /** Secondary accent for gradients */
  accentAlt?: string
  /** Layout variant changes the overall page feel */
  variant?: 'default' | 'dashboard' | 'showcase' | 'research'
}

export interface StructuredNarrative {
  hook: string
  problem: string
  approach: string
  results: string[]
  learned: string[]
  summary: string
  /** Quantified metrics displayed as stat cards */
  metrics?: NarrativeMetric[]
  /** Screenshots/diagrams carousel */
  screenshots?: NarrativeScreenshot[]
  /** Architecture diagram (Mermaid source or image URL) */
  architecture?: string
  /** Specific tech decisions worth calling out */
  techHighlights?: string[]
  /** Demo URL override (if different from project.demo_url) */
  demoUrl?: string
  /** Interactive data visualizations */
  charts?: NarrativeChart[]
  /** Per-project visual theme */
  theme?: NarrativeTheme
  /** Prominent finding/result callout cards */
  callouts?: NarrativeCallout[]
  /** Visual pipeline steps */
  pipelineSteps?: NarrativePipelineStep[]
  /** Path to demo video/webp recording */
  demoVideo?: string
  /** URL for inline iframe embed (compact preview) */
  embedUrl?: string
}

export interface Project {
  id: string
  slug: string
  title: string
  description: string
  cover_image: string | null
  tags: string[]
  github_url: string | null
  demo_url: string | null
  display_order: number
  is_published: boolean
  created_at: string
  updated_at: string
  /** Optional conversation starter, e.g. "Ask me about: scaling to 1M users" */
  ask_me_about: string | null
  /** AI-generated structured project narrative */
  structured_narrative?: StructuredNarrative | null
}

export interface Skill {
  id: string
  name: string
  category: string
  color: string
  created_at: string
}

export interface Settings {
  id: string
  key: string
  value: string
  updated_at: string
}

export interface ProjectImage {
  id: string
  project_id: string
  image_url: string
  caption: string | null
  display_order: number
  created_at: string
}

export type ProjectFormData = Omit<Project, 'id' | 'created_at' | 'updated_at'>

export interface EducationEntry {
  type: 'education' | 'certification'
  title: string
  issuer: string
  date: string
  url?: string
}

export interface PortfolioSettings {
  bio: string
  contact_email: string
  resume_url: string
  linkedin_url: string
  github_url: string
  twitter_url: string
  site_title: string
  site_description: string
  /** Short status line, e.g. "Building X" / "Open to ML roles" */
  now_line: string
  /** e.g. "San Francisco, CA" */
  location: string
  /** Education and certifications for credibility section */
  education: EducationEntry[]
  /** Headshot URL for hero section */
  photo_url?: string
}
