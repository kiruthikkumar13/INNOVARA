/**
 * Integration readiness configuration.
 * External providers (Supabase, Gemini server proxy) are intentionally decoupled
 * behind this module so Stage 2+ can attach live services without refactoring UI code.
 * Never place private API keys in client-side code.
 */
export const APP_CONFIG = {
  appName: 'INNOVARA',
  fullName: 'Inclusive Innovation & Opportunity Network',
  tagline: 'Every Idea Deserves a Fair Opportunity.',
  platformLabel: 'Fair Opportunity · Attributable Authorship · Transparent Governance',
  integrations: {
    supabaseConfigured: Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
    geminiProxyEndpoint: '/api/ai/evaluate',
    authMode: 'demo-local' as 'demo-local' | 'supabase',
    dataMode: 'sample-local' as 'sample-local' | 'supabase',
  },
} as const;
