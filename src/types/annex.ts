export type AnnexSection = { heading: string; body: string }
export type AnnexContent = { title: string; updated: string; sections: AnnexSection[] }
export type AnnexKind = 'terms' | 'privacy' | 'help'
