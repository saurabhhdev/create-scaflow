# 🚀 ScaFlow CLI (`create-scaflow`)

<p align="left">
  <a href="https://github.com/saurabhhdev/create-scaflow/stargazers" target="_blank">
    <img src="https://img.shields.io/github/stars/saurabhhdev/create-scaflow?style=social" alt="GitHub stars" />
  </a>
  <a href="https://github.com/saurabhhdev/create-scaflow/network/members" target="_blank">
    <img src="https://img.shields.io/github/forks/saurabhhdev/create-scaflow?style=social" alt="GitHub forks" />
  </a>
  <a href="https://www.npmjs.com/package/create-scaflow" target="_blank">
    <img src="https://img.shields.io/npm/v/create-scaflow?color=cb3837&logo=npm" alt="NPM version" />
  </a>
  <a href="https://www.npmjs.com/package/create-scaflow" target="_blank">
    <img src="https://img.shields.io/npm/dt/create-scaflow?color=cb3837&logo=npm" alt="NPM downloads" />
  </a>
  <a href="https://opensource.org/licenses/MIT" target="_blank">
    <img src="https://img.shields.io/npm/l/create-scaflow?color=brightgreen" alt="License" />
  </a>
</p>

Scaffold your stack, skip the setup. **ScaFlow** (`create-scaflow`) is a lightweight, interactive CLI for generating full-stack and single-layer web applications with only the technologies you need — built for **Next.js App Router**, **React + Vite**, **Express.js**, **PostgreSQL**, **TypeScript**, and **Tailwind CSS**.

<p align="center">
  <img src="https://raw.githubusercontent.com/saurabhhdev/scaflow-web/main/public/preview.png" alt="ScaFlow CLI" width="700" />
</p>

📦 [npm Package](https://www.npmjs.com/package/create-scaflow) &nbsp;•&nbsp; 💻 [CLI Source](https://github.com/saurabhhdev/create-scaflow) &nbsp;•&nbsp; 🌐 [Website & Docs Repo](https://github.com/saurabhhdev/scaflow-web)

---

## ⚡ Quick Start

Requires **Node.js `>= 18.0.0`** and **npm**.

```bash
# Interactive mode (prompts for project name, default: my-app, and stack choices)
npx create-scaflow

# Direct mode (pass the project name upfront)
npx create-scaflow my-project
cd my-project
cp .env.example .env
npm run dev
```

The CLI validates your project name and target folder, scaffolds only the files for your chosen stack, optionally runs `npm install`, and wires up a single root `npm run dev` command.

### CLI Usage & Options

```text
Usage:
  npx create-scaflow [project-name] [options]

Options:
  -h, --help       Show this help message
  -v, --version    Show CLI version
```

---

## 🧩 Interactive Prompt Flow

When you run `npx create-scaflow`, `@clack/prompts` guides you through each architectural decision:

| Step | Prompt | Options & Validation |
| --- | --- | --- |
| **1. Project Name** | `Project name:` | Default `my-app` · lowercase letters, numbers, `-`, `_`, `.` (max 214 chars, no paths) |
| **2. Frontend** | `Select a frontend framework:` | `Next.js App Router`, `React + Vite`, or `None` |
| **3. Backend** | `Select a backend framework:` | `Express.js` or `None` |
| **4. Database** | `Select a database:` | `PostgreSQL` (`pg`) or `None` |
| **5. Language** | `Select a language:` | `TypeScript` or `JavaScript` |
| **6. Styling** | `Select styling:` *(only shown if Frontend ≠ `None`)* | `Tailwind CSS` or `Default CSS` |
| **7. Install** | `Install dependencies with npm?` | `Yes` (default) or `No` |

> **Stack & Safety Rules**
> - At least a **Frontend** or a **Backend** framework must be selected.
> - ScaFlow refuses to overwrite an existing file or non-empty target directory.
> - Pressing `Ctrl+C` at any prompt exits cleanly without writing partial files.

---

## 🔌 What Gets Wired Up

ScaFlow generates production-ready starter code and configuration tailored strictly to your choices:

### 1. Workspace & Scripts
- **Full-Stack (`Frontend + Backend`)**: Configured as an `npm workspaces` monorepo (`apps/web` + `apps/api`) using `concurrently`:
  - `npm run dev` — runs `apps/api` and `apps/web` side by side with color-coded logs
  - `npm run build` — builds both workspaces
  - `npm run start` — starts both production servers
- **Single-Layer (`Frontend-only` or `Backend-only`)**: Generates a flat single-package project directly at `my-project/` with root `dev`, `build`, and `start` scripts.

### 2. Express.js API & Endpoints
When `Express.js` is selected, ScaFlow generates an ESM Express server (`src/index.ts` or `src/index.js`) with `cors`, `dotenv`, JSON body parsing, and two starter routes:
- `GET /api/health` — returns `{ status: "ok", timestamp }` (plus `database: "connected" | "disconnected"` when PostgreSQL is enabled)
- `GET /api/hello` — returns `{ message: "Hello from <project> Express API!", database }`
- Uses `tsx watch` (`TypeScript`) or `node --watch` (`JavaScript`) in development.

### 3. PostgreSQL (`pg`) Setup
When `PostgreSQL` is selected, ScaFlow generates:
- `src/db/pool.ts` (or `.js`) — configured `pg.Pool` instance reading `process.env.DATABASE_URL` plus a `checkDatabaseConnection()` helper (`SELECT 1`)
- `src/db/schema.sql` — starter `items` table schema (`id SERIAL PRIMARY KEY`, `name TEXT NOT NULL`, `created_at TIMESTAMPTZ`)

### 4. Environment Variables (`.env.example`)
Generated automatically based on your stack:

```env
# Included when Express.js is selected
PORT=4000
CORS_ORIGIN=http://localhost:3000   # or http://localhost:5173 for React + Vite

# Included when PostgreSQL is selected
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/my_project

# Included when Frontend + Express.js are selected together
NEXT_PUBLIC_API_URL=http://localhost:4000   # Next.js
VITE_API_URL=http://localhost:4000          # React + Vite
```

---

## ✨ Features

- **Zero unused boilerplate** — never writes Express files for a frontend-only app or PostgreSQL files when `None` is selected
- **Full-stack API integration** — frontend starter page automatically connects to your Express `/api/hello` endpoint when both layers are present
- **TypeScript or JavaScript** — generates matching `tsconfig.json`, type definitions, and scripts across all selected workspaces
- **Tailwind CSS or Default CSS** — configures Tailwind (`@import "tailwindcss";`) or clean minimal CSS on your chosen frontend
- **Repo hygiene out of the box** — includes `.gitignore` (`node_modules/`, `dist/`, `.next/`, `out/`, `.env*`, logs), `.env.example`, and a stack-specific `README.md`
- **Optional automatic `npm install`** — installs dependencies immediately or lets you skip and install later

---

## 📁 Generated Project Structure

### Full-Stack (Frontend + Backend)

```text
my-project/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── db/
│   │   │   │   ├── pool.ts       # pg.Pool + checkDatabaseConnection() (if PostgreSQL)
│   │   │   │   └── schema.sql    # Starter SQL table schema (if PostgreSQL)
│   │   │   └── index.ts          # Express server + /api/health & /api/hello
│   │   ├── package.json
│   │   └── tsconfig.json         # (if TypeScript)
│   └── web/                      # Next.js App Router or React + Vite frontend
├── .env.example
├── .gitignore
├── package.json                  # npm workspaces + concurrently dev/build/start
└── README.md
```

### Single-Layer (Frontend-only or Backend-only)

Generates a clean single-package layout directly inside `my-project/` (without `apps/`) with root `package.json`, `.env.example`, `.gitignore`, and `README.md`.

---

## 🛠️ Local CLI Development

To contribute to `create-scaflow` or run the CLI from source:

```bash
git clone https://github.com/saurabhhdev/create-scaflow.git
cd create-scaflow
npm install

npm run typecheck   # Type-check with tsc --noEmit
npm run build       # Bundle CLI to dist/index.js with tsup
npm test            # Run Vitest unit & integration tests
npm start           # Execute dist/index.js locally
```

---

## 🙌 Credits

Built by **[Saurabh](https://github.com/saurabhhdev)** with [TypeScript](https://www.typescriptlang.org/), [@clack/prompts](https://github.com/bombshell-dev/clack), [tsup](https://tsup.egoist.dev/), and [Vitest](https://vitest.dev/).

If this helped you, a ⭐ on the [repo](https://github.com/saurabhhdev/create-scaflow) means a lot!

## 📄 License

MIT
