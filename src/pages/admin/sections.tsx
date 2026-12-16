import type { Dispatch, SetStateAction } from 'react'

import {
  SOCIAL_IDS,
  type FeaturedConfig,
  type OrgConfig,
  type SiteConfig,
  type SocialConfig,
  type StackGroup,
} from '@/lib/siteConfig'

import {
  AddButton,
  Field,
  inputClass,
  ItemCard,
  LinesInput,
  TextArea,
  TextInput,
  Toggle,
  Wide,
} from './fields'
import { moveItem } from './lists'

type Draft = SiteConfig
type SetDraft = Dispatch<SetStateAction<Draft>>

/** Replace one entry of a list in the draft. */
function patchAt<T>(list: T[], index: number, patch: Partial<T>): T[] {
  return list.map((item, i) => (i === index ? { ...item, ...patch } : item))
}

const without = <T,>(list: T[], index: number) => list.filter((_, i) => i !== index)

// ---- Teams -------------------------------------------------------------------------

const newOrg = (): OrgConfig => ({
  login: '',
  name: '',
  summary: '',
  site: '',
  logo: '',
  browsable: false,
})

export function OrgsSection({ draft, setDraft }: { draft: Draft; setDraft: SetDraft }) {
  const set = (orgs: OrgConfig[]) => setDraft((d) => ({ ...d, orgs }))
  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-muted">
        The teams shown on the home page, in this order. “Show repositories” also lists a team’s
        public GitHub repositories on the Projects page and gives it its own page.
      </p>
      {draft.orgs.map((org, i) => (
        <ItemCard
          key={i}
          title={org.name || `New team ${i + 1}`}
          index={i}
          count={draft.orgs.length}
          onMove={(by) => set(moveItem(draft.orgs, i, by))}
          onRemove={() => set(without(draft.orgs, i))}
        >
          <TextInput
            label="Name"
            value={org.name}
            onChange={(name) => set(patchAt(draft.orgs, i, { name }))}
            maxLength={60}
          />
          <TextInput
            label="GitHub login"
            value={org.login}
            onChange={(login) => set(patchAt(draft.orgs, i, { login }))}
            hint="The name in github.com/<login>."
            maxLength={39}
          />
          <Wide>
            <TextArea
              label="Summary"
              value={org.summary}
              onChange={(summary) => set(patchAt(draft.orgs, i, { summary }))}
              maxLength={400}
            />
          </Wide>
          <TextInput
            label="Website"
            type="url"
            value={org.site}
            placeholder="https://"
            onChange={(site) => set(patchAt(draft.orgs, i, { site }))}
          />
          <TextInput
            label="Logo"
            value={org.logo}
            placeholder="/img/orgs/name.png or https://…"
            hint="A file in public/img/orgs, or an https address. Empty shows the first letter."
            onChange={(logo) => set(patchAt(draft.orgs, i, { logo }))}
          />
          <Wide>
            <Toggle
              label="Show repositories"
              hint="Adds this team's public repos to the Projects page and creates /org/<login>."
              checked={org.browsable}
              onChange={(browsable) => set(patchAt(draft.orgs, i, { browsable }))}
            />
          </Wide>
        </ItemCard>
      ))}
      <AddButton onClick={() => set([...draft.orgs, newOrg()])}>Add a team</AddButton>
    </div>
  )
}

// ---- Featured projects -------------------------------------------------------------

const newFeatured = (): FeaturedConfig => ({
  repo: '',
  title: '',
  summary: '',
  language: '',
  docs: '',
  site: '',
  archived: false,
})

export function FeaturedSection({ draft, setDraft }: { draft: Draft; setDraft: SetDraft }) {
  const set = (featured: FeaturedConfig[]) => setDraft((d) => ({ ...d, featured }))
  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-muted">
        The projects under “More I’ve built”. The text below is what shows first; stars and the last
        push are added live from GitHub. Lumen and Quorum have their own pages and aren’t listed
        here.
      </p>
      {draft.featured.map((f, i) => (
        <ItemCard
          key={i}
          title={f.title || `New project ${i + 1}`}
          index={i}
          count={draft.featured.length}
          onMove={(by) => set(moveItem(draft.featured, i, by))}
          onRemove={() => set(without(draft.featured, i))}
        >
          <TextInput
            label="Title"
            value={f.title}
            onChange={(title) => set(patchAt(draft.featured, i, { title }))}
            maxLength={60}
          />
          <TextInput
            label="GitHub repository"
            value={f.repo}
            placeholder="owner/name"
            onChange={(repo) => set(patchAt(draft.featured, i, { repo }))}
          />
          <Wide>
            <TextArea
              label="Summary"
              value={f.summary}
              onChange={(summary) => set(patchAt(draft.featured, i, { summary }))}
              maxLength={400}
            />
          </Wide>
          <TextInput
            label="Main language"
            value={f.language}
            onChange={(language) => set(patchAt(draft.featured, i, { language }))}
            maxLength={30}
          />
          <TextInput
            label="Docs path"
            value={f.docs}
            placeholder="/docs/novus/getting-started"
            hint="A page on this site. Optional."
            onChange={(docs) => set(patchAt(draft.featured, i, { docs }))}
          />
          <TextInput
            label="Download or website"
            type="url"
            value={f.site}
            placeholder="https://"
            hint="Shown as “Get it”. Optional."
            onChange={(site) => set(patchAt(draft.featured, i, { site }))}
          />
          <Toggle
            label="Archived"
            hint="Shows an “Archived” tag."
            checked={f.archived}
            onChange={(archived) => set(patchAt(draft.featured, i, { archived }))}
          />
        </ItemCard>
      ))}
      <AddButton onClick={() => set([...draft.featured, newFeatured()])}>Add a project</AddButton>
    </div>
  )
}

// ---- Links -------------------------------------------------------------------------

const NETWORK_NAMES: Record<SocialConfig['id'], string> = {
  github: 'GitHub',
  youtube: 'YouTube',
  twitch: 'Twitch',
  discord: 'Discord',
  x: 'X',
  bluesky: 'Bluesky',
  instagram: 'Instagram',
}

export function SocialsSection({ draft, setDraft }: { draft: Draft; setDraft: SetDraft }) {
  const set = (socials: SocialConfig[]) => setDraft((d) => ({ ...d, socials }))
  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-muted">
        The profile links in the contact section and the footer. The icon comes from the network.
      </p>
      {draft.socials.map((s, i) => (
        <ItemCard
          key={i}
          title={s.label || `Link ${i + 1}`}
          index={i}
          count={draft.socials.length}
          onMove={(by) => set(moveItem(draft.socials, i, by))}
          onRemove={() => set(without(draft.socials, i))}
        >
          <Field label="Network">
            {({ id }) => (
              <select
                id={id}
                value={s.id}
                onChange={(e) => {
                  const next = e.target.value as SocialConfig['id']
                  set(
                    patchAt(draft.socials, i, {
                      id: next,
                      label:
                        s.label && s.label !== NETWORK_NAMES[s.id] ? s.label : NETWORK_NAMES[next],
                    }),
                  )
                }}
                className={inputClass}
              >
                {SOCIAL_IDS.map((id) => (
                  <option key={id} value={id}>
                    {NETWORK_NAMES[id]}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <TextInput
            label="Label"
            value={s.label}
            onChange={(label) => set(patchAt(draft.socials, i, { label }))}
            maxLength={30}
          />
          <Wide>
            <TextInput
              label="Address"
              type="url"
              value={s.href}
              placeholder="https://"
              onChange={(href) => set(patchAt(draft.socials, i, { href }))}
            />
          </Wide>
        </ItemCard>
      ))}
      <AddButton
        onClick={() => set([...draft.socials, { id: 'github', label: 'GitHub', href: 'https://' }])}
      >
        Add a link
      </AddButton>
    </div>
  )
}

// ---- Profile -----------------------------------------------------------------------

export function ProfileSection({ draft, setDraft }: { draft: Draft; setDraft: SetDraft }) {
  const p = draft.profile
  const set = (patch: Partial<Draft['profile']>) =>
    setDraft((d) => ({ ...d, profile: { ...d.profile, ...patch } }))
  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-muted">
        Used in the home page intro, the About page, the footer and the contact section. The legal
        details on the Impressum page are separate and not editable here.
      </p>
      <div className="grid gap-x-6 gap-y-5 rounded-2xl border border-line bg-surface/70 p-5 sm:p-6 md:grid-cols-2">
        <TextInput
          label="First name"
          value={p.name}
          onChange={(name) => set({ name })}
          maxLength={40}
        />
        <TextInput
          label="Contact email"
          type="email"
          value={p.email}
          onChange={(email) => set({ email })}
        />
        <TextInput
          label="Role"
          value={p.role}
          onChange={(role) => set({ role })}
          hint="Shown as “Tom, <role> from <location>.”"
          maxLength={100}
        />
        <TextInput
          label="Location"
          value={p.location}
          onChange={(location) => set({ location })}
          maxLength={60}
        />
        <Wide>
          <TextInput
            label="Current status"
            value={p.training}
            onChange={(training) => set({ training })}
            hint="Completes “I’m currently …”."
            maxLength={160}
          />
        </Wide>
      </div>
    </div>
  )
}

// ---- Stack -------------------------------------------------------------------------

export function StackSection({ draft, setDraft }: { draft: Draft; setDraft: SetDraft }) {
  const setGroups = (groups: StackGroup[]) =>
    setDraft((d) => ({ ...d, stack: { ...d.stack, groups } }))
  const groups = draft.stack.groups
  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-muted">
        “What I work with”: named groups of tools, one item per line.
      </p>
      {groups.map((g, i) => (
        <ItemCard
          key={i}
          title={g.name || `New group ${i + 1}`}
          index={i}
          count={groups.length}
          onMove={(by) => setGroups(moveItem(groups, i, by))}
          onRemove={() => setGroups(without(groups, i))}
        >
          <TextInput
            label="Group name"
            value={g.name}
            onChange={(name) => setGroups(patchAt(groups, i, { name }))}
            maxLength={40}
          />
          <LinesInput
            label="Items"
            hint="One per line."
            rows={6}
            value={g.items}
            onChange={(items) => setGroups(patchAt(groups, i, { items }))}
          />
        </ItemCard>
      ))}
      <AddButton onClick={() => setGroups([...groups, { name: '', items: [] }])}>
        Add a group
      </AddButton>

      <div className="rounded-2xl border border-line bg-surface/70 p-5 sm:p-6">
        <LinesInput
          label="Learning right now"
          hint="One per line. Shown under the stack and on the About page."
          value={draft.stack.learning}
          onChange={(learning) => setDraft((d) => ({ ...d, stack: { ...d.stack, learning } }))}
        />
      </div>
    </div>
  )
}
