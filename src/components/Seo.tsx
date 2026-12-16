import { SITE_URL } from '@/data/site'

interface Props {
  title?: string
  description?: string
  /** Path such as "/projects". */
  path?: string
}

const DEFAULT_TITLE = 'ezTxmMC – Fullstack developer & infrastructure engineer'

/** React 19 hoists these into <head>. */
export function Seo({ title, description, path = '/' }: Props) {
  const full = title ? `${title} · ezTxmMC` : DEFAULT_TITLE
  const url = `${SITE_URL}${path === '/' ? '' : path}`
  return (
    <>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={url || `${SITE_URL}/`} />
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={url || `${SITE_URL}/`} />
    </>
  )
}
