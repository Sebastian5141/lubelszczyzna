/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_MAPS_API_KEY?: string
  readonly VITE_GOOGLE_MAP_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module 'virtual:places-summary' {
  const summaries: import('./data/schema').PlaceSummary[]
  export default summaries
}

declare module 'virtual:places-details' {
  const details: Record<string, import('./data/schema').PlaceDetails>
  export default details
}

declare module 'virtual:daily-facts' {
  const facts: import('./lib/dailyFact').DailyFact[]
  export default facts
}
