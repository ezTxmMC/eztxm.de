import { Link } from 'react-router'

import { Seo } from '@/components/Seo'

export function Component() {
  return (
    <div className="wrap py-24 md:py-36">
      <Seo title="Page not found" path="/404" />
      <p
        className="text-[clamp(6rem,3rem+18vw,16rem)] font-extrabold leading-[0.8] tracking-tight text-muted/50"
        aria-hidden
      >
        404
      </p>
      <h1 className="mt-8 text-3xl font-bold md:text-4xl">This page doesn’t exist.</h1>
      <p className="lede mt-3">
        The link may be old, or the address mistyped. Here is where to go instead.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className="btn btn-primary">
          Go home
        </Link>
        <Link to="/projects" className="btn">
          Browse projects
        </Link>
        <Link to="/docs" className="btn">
          Read the docs
        </Link>
      </div>
    </div>
  )
}
