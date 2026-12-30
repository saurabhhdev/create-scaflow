# ScaFlow (`create-scaflow`)

A lightweight, interactive CLI for scaffolding full-stack web applications with only the technologies you need.

## Quick Start

```bash
npx create-scaflow my-project
```

Or run interactively without specifying a project name upfront:

```bash
npx create-scaflow
```

### Options

```text
Usage:
  npx create-scaflow [project-name] [options]

Options:
  -h, --help       Show this help message
  -v, --version    Show CLI version
```

## Supported Stack

- **Frontend**: Next.js App Router, React + Vite, or None
- **Backend**: Express.js or None
- **Database**: PostgreSQL (`pg`) or None
- **Language**: TypeScript or JavaScript
- **Styling**: Tailwind CSS or Default CSS
- **Package Manager**: `npm`

## Features

- Minimal interactive prompts powered by `@clack/prompts`
- Validates project names, stack selections, and target directories (never overwrites existing files)
- Generates only the selected technologies
- Wires frontend and Express.js backend with a sample `/api/hello` and `/api/health` API
- Includes PostgreSQL connection pooling and sample SQL schema when PostgreSQL is selected
- Generates `.env.example`, `.gitignore`, project `README.md`, and a root `npm run dev` command
- Optional automatic `npm install`

## Generated Project Structure

### Full-Stack (Frontend + Backend)

```text
my-project/
├── apps/
│   ├── api/          # Express.js backend (+ PostgreSQL pool/schema if selected)
│   └── web/          # Next.js App Router or React + Vite frontend
├── .env.example
├── .gitignore
├── package.json      # npm workspaces + root `npm run dev`
└── README.md
```

### Single-Layer (Frontend-only or Backend-only)

Generates a clean single-package project directly at `my-project/` with root `npm run dev`.

## Local Development

```bash
npm install
npm run typecheck
npm run build
npm test
```

## License

MIT
