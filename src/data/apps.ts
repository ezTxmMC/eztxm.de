import type { MDXProps } from 'mdx/types'
import type { ComponentType } from 'react'

import LumenSnippet from '@/content/snippets/lumen-addon.mdx'
import QuorumSnippet from '@/content/snippets/quorum-cli.mdx'
import VoltSnippet from '@/content/snippets/volt-dev.mdx'
import type { Platform, Release } from '@/lib/releases'

import lumenSnapshot from './releases/lumen.json'
import quorumSnapshot from './releases/quorum.json'
import voltSnapshot from './releases/volt-launcher.json'

export interface AppInfo {
  id: 'lumen' | 'quorum' | 'volt-launcher'
  name: string
  tagline: string
  summary: string
  mark: string
  repo: string
  license: string
  /** Short honest note about maturity, shown next to the version. */
  status?: string
  highlights: { title: string; text: string }[]
  stack: string[]
  install: Partial<Record<Platform, { title: string; steps: string[]; code?: string }>>
  /** Shown when no build is published for a platform. */
  missing?: Partial<Record<Platform, string>>
  snippet: { title: string; caption: string; Content: ComponentType<MDXProps> }
  docs: string
  /** Where the rolling development build lives, when there is one. */
  devBuild?: { url: string; text: string }
  /** Build-time snapshot of the latest release. */
  release: Release
  /** Where newer releases are looked up at runtime. Omit for apps that don't publish on GitHub. */
  github?: { repo: string; stable: boolean }
}

export const lumen: AppInfo = {
  id: 'lumen',
  name: 'Lumen',
  tagline: 'A lightweight, modern IDE.',
  summary:
    'Flat design, themes with optional effects, project handling with templates and package managers for every language, and an add-on system that is just one object.',
  mark: '/img/apps/lumen.webp',
  repo: 'https://github.com/ezTxmMC/lumen-ide',
  license: 'AGPL-3.0',
  highlights: [
    {
      title: 'It reads your build',
      text: 'Open a folder and Lumen recognises the build system and package manager from its files: CMake, Maven, Gradle, npm, pnpm, Bun, Cargo, Go modules, uv, Docker Compose and more. Tasks, dependencies and environment variables show up in the project panel.',
    },
    {
      title: '30 project templates',
      text: 'Every language add-on brings at least one. The wizard shows every file before anything is created, then sets up Git and runs the first install for you.',
    },
    {
      title: 'Add-ons are one object',
      text: 'No manifest, no build step, no registration API. A new language is often nothing but lists of words, and gets highlighting, completion, comment toggling and a run menu entry.',
    },
    {
      title: 'Search everywhere',
      text: 'Press Shift twice to search files, symbols, actions, tasks and full text. Type File.ts:42 to jump straight to a line.',
    },
    {
      title: 'A real terminal',
      text: 'Real shells through node-pty and xterm.js: colours, vim and htop, tabs, login shells, clickable paths and links.',
    },
    {
      title: 'Updates itself, politely',
      text: 'It checks for a new version shortly after startup and every six hours, verifies the checksum and applies the update when you quit. You can switch it off.',
    },
  ],
  stack: ['Electron', 'React', 'TypeScript', 'Vite', 'Tailwind CSS 4', 'CodeMirror 6'],
  install: {
    linux: {
      title: 'Linux',
      steps: [
        'AppImage: make it executable and run it. Updates replace the file next to it, so keep it in a folder you can write to.',
        '.deb: install it with your package manager.',
      ],
      code: `chmod +x Lumen-*-linux-x86_64.AppImage\n./Lumen-*-linux-x86_64.AppImage\n\n# or\nsudo apt install ./lumen-ide_*_amd64.deb`,
    },
    windows: {
      title: 'Windows',
      steps: [
        'Run the setup. The builds are unsigned, so Windows SmartScreen asks once on first launch.',
        'Prefer no installer? The ZIP runs from any folder.',
      ],
    },
    macos: {
      title: 'macOS (Apple Silicon)',
      steps: [
        'Unzip, move Lumen.app to Applications, then clear the quarantine flag once. Without it, Gatekeeper calls the app damaged.',
      ],
      code: 'xattr -cr /Applications/Lumen.app',
    },
  },
  snippet: {
    title: 'A language in 20 lines',
    caption:
      'This is a complete add-on. Register it in one list and Lumen highlights, completes, indents and runs Lua.',
    Content: LumenSnippet,
  },
  docs: '/docs/lumen/getting-started',
  release: lumenSnapshot as unknown as Release,
}

export const quorum: AppInfo = {
  id: 'quorum',
  name: 'Quorum',
  tagline: 'All models. One table.',
  summary:
    'A native Rust desktop workspace for AI chats and coding agents: Claude Code, GPT Codex, Antigravity, Kimi Code, OpenCode, Ollama and OpenAI-compatible APIs, with workflows, a 3D Studio and a multi-agent mode.',
  mark: '/img/apps/quorum.svg',
  repo: 'https://github.com/ezTxmMC/quorum',
  license: 'MIT',
  status: 'Builds come in three channels: dev, beta and release. Expect rough edges.',
  highlights: [
    {
      title: 'Your logins, your models',
      text: 'Quorum runs the Claude Code, GPT Codex, Antigravity, Kimi Code and OpenCode CLIs headlessly with the logins you already have. ACP agents, Ollama and local GGUF models are supported too, and any OpenAI- or Anthropic-compatible API works with a base URL.',
    },
    {
      title: 'Multi-agent mode',
      text: 'Models work together, check each other and hand back one shared result. A quorum is the minimum number of votes a group needs to decide, and that is the idea.',
    },
    {
      title: 'Live usage and limits',
      text: 'See how much of your Claude Code, GPT Codex, Antigravity and Kimi Code limits you have used, in the settings and right in the chat composer.',
    },
    {
      title: 'Workflows, terminal and 3D Studio',
      text: 'Chain agents into workflows, work in multi-tab terminals with a real PTY, and build scenes in the built-in 3D Studio.',
    },
    {
      title: 'Quorum Remote',
      text: 'Reach your desktop from your phone through a WebSocket relay. There is an Android client built in Rust.',
    },
    {
      title: 'Chats outlive the window',
      text: 'Each chat runs under its own supervisor with an event journal. Close the window and running chats can finish; restart and they reattach with their results.',
    },
    {
      title: 'The terminal too',
      text: 'quorum --tui runs a terminal UI that also works over SSH without a display. quorum -p "prompt" prints a one-shot answer to stdout, read-only by default. Workspace plans have their own quorum plan CLI.',
    },
  ],
  stack: ['Rust', 'GPUI', 'SQLite', 'TypeScript', 'Node.js'],
  install: {
    linux: {
      title: 'Linux (x64)',
      steps: [
        'Install the .deb, or make the AppImage executable and run it.',
        'Quorum drives the provider CLIs you already use, so sign in to those first.',
        'Check a download against the published SHA-256 sums.',
      ],
      code: `sudo apt install ./Quorum-*-linux-amd64.deb\n\n# or\nchmod +x Quorum-*-linux-x86_64.AppImage\n./Quorum-*-linux-x86_64.AppImage\n\n# verify\nsha256sum -c SHA256SUMS.txt --ignore-missing`,
    },
    windows: {
      title: 'Windows (x64)',
      steps: [
        'Run the installer (.exe). The ZIP runs from any folder.',
        'The builds are not code-signed, so Windows SmartScreen may ask for confirmation the first time.',
      ],
    },
    macos: {
      title: 'macOS (Apple Silicon)',
      steps: [
        'Open the DMG and drag Quorum to Applications. The builds are neither signed nor notarized, so on first launch right-click the app and choose Open.',
      ],
    },
  },
  snippet: {
    title: 'From the command line',
    caption: 'The app, a terminal UI and one-shot prompts share the same chats.',
    Content: QuorumSnippet,
  },
  docs: '/docs/quorum/getting-started',
  release: quorumSnapshot as unknown as Release,
  github: { repo: 'ezTxmMC/quorum', stable: false },
}

export const voltLauncher: AppInfo = {
  id: 'volt-launcher',
  name: 'Volt Launcher',
  tagline: 'A modern Minecraft launcher.',
  summary:
    'A native Minecraft launcher written completely in Novus: multiple accounts, all common mod loaders, synced packs, and content from Modrinth, CurseForge, Technic and FTB, in one standalone app.',
  mark: '/img/apps/volt-launcher.webp',
  repo: 'https://github.com/ezTxmMC/volt-launcher',
  license: 'AGPL-3.0',
  status: 'Pre-1.0. Builds come as stable releases, betas and a rolling dev build.',
  highlights: [
    {
      title: 'Every common loader',
      text: 'Profiles for Vanilla, Fabric, Quilt, Forge and NeoForge, each with its own game folder, memory, Java path and JVM arguments. Switch the Minecraft version or loader of a profile in place, with automatic mod updates and warnings.',
    },
    {
      title: 'Content from four sources',
      text: 'Browse Modrinth, CurseForge, Technic and FTB. CurseForge needs a developer key that can’t live inside a desktop app, so it goes through a small bridge service. Without it, the other three keep working.',
    },
    {
      title: 'Synced Packs',
      text: 'Keep mod lists in sync across profiles, with a Latest Mode, rename, copy and collapse, and an automatic sync before every launch.',
    },
    {
      title: 'Accounts, skins and game data',
      text: 'Use several Microsoft accounts side by side, manage skins, and look after worlds, servers, screenshots, logs and backups. Import from other launchers.',
    },
    {
      title: 'One native app',
      text: 'The backend and the .nvh interface are a single Novus program. It opens as a native window with WebKitGTK, WebView2 or WKWebView, with no Electron and no separate backend process.',
    },
    {
      title: 'Built for daily use',
      text: 'A split-pane settings window with search and font scaling, Temurin Java 25 handling, a Java Edition news hub for releases and snapshots, live logs, and German and English translations.',
    },
    {
      title: 'Runs where you play',
      text: 'Linux and Windows on x64 and ARM64, and macOS on Apple Silicon, as deb, rpm, AppImage, setup, MSI, MSIX, pkg, DMG or a plain archive.',
    },
  ],
  stack: ['Novus', '.nvh', 'Tailwind CSS 4.3', 'WebKitGTK', 'WebView2', 'WKWebView'],
  install: {
    linux: {
      title: 'Linux',
      steps: [
        'AppImage: make it executable and run it.',
        'Prefer a package? The .deb and .rpm files install the usual way. All of them come for x64 and ARM64.',
      ],
      code: `chmod +x VoltLauncher-*-linux-x86_64.AppImage\n./VoltLauncher-*-linux-x86_64.AppImage\n\n# or\nsudo apt install ./VoltLauncher-*-linux-amd64.deb\nsudo dnf install ./VoltLauncher-*-linux-x86_64.rpm`,
    },
    windows: {
      title: 'Windows',
      steps: [
        'Run the setup (.exe), or the MSI or MSIX if you prefer one. The ZIP runs from any folder.',
        'The builds are not code-signed, so Windows SmartScreen may ask for confirmation the first time.',
      ],
    },
    macos: {
      title: 'macOS (Apple Silicon)',
      steps: [
        'Open the DMG and drag Volt Launcher to Applications, or run the .pkg installer. The builds are neither signed nor notarized, so on first launch right-click the app and choose Open.',
      ],
    },
  },
  snippet: {
    title: 'Run it from source',
    caption:
      'Volt Launcher is a single Novus project, so with novusc on your PATH it is one command to start.',
    Content: VoltSnippet,
  },
  devBuild: {
    url: 'https://github.com/ezTxmMC/volt-launcher/releases/tag/dev',
    text: 'Want the newest changes? A rolling dev build is published as the “dev” release on GitHub.',
  },
  docs: '/docs/volt-launcher/getting-started',
  release: voltSnapshot as unknown as Release,
  // Best channel wins: a release beats a beta, which beats the rolling "dev" build.
  github: { repo: 'ezTxmMC/volt-launcher', stable: true },
}

// Lumen is switched off for now: add it back here to bring its page, card and downloads back.
export const apps = [quorum, voltLauncher] as const
