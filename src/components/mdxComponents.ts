import { Callout, Kbd, MdxLink, MdxPre, MdxTable } from './mdx'

/** Passed to every compiled MDX page. Capitalised names are usable in the MDX itself. */
export const mdxComponents = {
  a: MdxLink,
  pre: MdxPre,
  table: MdxTable,
  Callout,
  Kbd,
}
