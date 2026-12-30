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

An interactive, lightweight CLI for scaffolding full-stack and single-layer web applications with only the technologies you need. Pick your frontend, backend, database, language, and styling in the terminal — **ScaFlow** generates a clean, wired-up workspace in seconds with zero unused boilerplate.

<p align="center">
  <img src="https://raw.githubusercontent.com/saurabhhdev/scaflow-web/main/public/preview.png" alt="ScaFlow CLI" width="700" />
</p>

📦 [npm Package](https://www.npmjs.com/package/create-scaflow) &nbsp;•&nbsp; 💻 [Source Code](https://github.com/saurabhhdev/create-scaflow)

---

## ⚡ Quick Start

```bash
# Interactive (prompts for project name, default: my-app, and stack choices)
npx create-scaflow

# Or pass the project name directly
npx create-scaflow my-project
cd my-project
npm run dev
```

Requires **Node.js `>= 18.0.0`**. The CLI validates your target directory, generates only the selected stack files, optionally runs `npm install`, and configures a root `npm run dev` command.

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

When you run `npx create-scaflow`, the CLI walks you through each layer:

| Step | Prompt | Available Options |
| --- | --- | --- |
| **1. Project Name** | `Project name:` | Folder name (default: `my-app`, lowercase alphanumeric, `-`, `_`, `.`) |
| **2. Frontend** | `Select a frontend framework:` | `Next.js App Router`, `React + Vite`, or `None` |
| **3. Backend** | `Select a backend framework:` | `Express.js` or `None` |
| **4. Database** | `Select a database:` | `PostgreSQL` (`pg`) or `None` |
| **5. Language** | `Select a language:` | `TypeScript` or `JavaScript` |
| **6. Styling** | `Select styling:` *(skipped if Frontend is `None`)* | `Tailwind CSS` or `Default CSS` |
| **7. Dependencies** | `Install dependencies with npm?` | `Yes` (default) or `No` |

> At least a **Frontend** or a **Backend** framework must be selected. ScaFlow never overwrites non-empty target directories.

---

## 🔌 What Gets Wired Up

Depending on your selections, the CLI automatically configures everything needed to run locally out of the box:

| Concern | Configuration Generated |
| --- | --- |
| **Workspace Scripts** | Full-stack projects use `npm workspaces` (`apps/web`, `apps/api`) with `concurrently` for root `npm run dev`, `npm run build`, and `npm run start`. Single-layer projects run directly from the root. |
| **API Endpoints** | Express.js includes `GET /api/health` and `GET /api/hello` routes with CORS pre-configured for `http://localhost:3000` (Next.js) or `http://localhost:5173` (Vite). |
| **Environment Variables** | `.env.example` is tailored to your stack (`PORT=4000`, `CORS_ORIGIN`, `DATABASE_URL`, `NEXT_PUBLIC_API_URL` or `VITE_API_URL`). |
| **Database Layer** | Selecting PostgreSQL adds `pg` connection pooling and a starter SQL schema inside the API workspace. |
| **Repo Hygiene** | Generates `.gitignore` (`node_modules/`, `dist/`, `.next/`, `out/`, `.env*`, logs) and a stack-specific `README.md`. |

---

## ✨ Features

- **Focused interactive CLI** — minimal, fast prompts powered by `@clack/prompts`
- **Zero unused boilerplate** — only writes files, dependencies, and env vars for the stack you picked
- **Full-stack & single-layer modes** — scaffold `Next.js`/`React + Vite` + `Express.js` together in a monorepo, or either layer standalone
- **Safe directory checks** — validates npm-compatible project names and refuses to overwrite existing non-empty folders
- **TypeScript & JavaScript support** — generates matching configs (`tsconfig.json`, types, and scripts) for your chosen language
- **Optional automatic install** — runs `npm install` at the end of scaffolding or lets you install manually later

---

## 📁 Generated Project Structure

### Full-Stack (Frontend + Backend)

```text
my-project/
├── apps/
│   ├── api/          # Express.js server (+ PostgreSQL pool & SQL schema if selected)
│   └── web/          # Next.js App Router or React + Vite frontend
├── .env.example      # Pre-filled ports, CORS origin, API URL, and DATABASE_URL
├── .gitignore
├── package.json      # npm workspaces + root dev, build, and start scripts
└── README.md
```

### Single-Layer (Frontend-only or Backend-only)

Generates a single-package project directly at `my-project/` with root `npm run dev`, `package.json`, `.env.example`, `.gitignore`, and `README.md`.

---

## 🛠️ Local CLI Development

Want to contribute to `create-scaflow` or run it from source?

```bash
git clone https://github.com/saurabhhdev/create-scaflow.git
cd create-scaflow
npm install

npm run typecheck   # Type-check with TypeScript
npm run build       # Bundle CLI with tsup
npm test            # Run Vitest test suite
npm start           # Run dist/index.js locally
```

---

## 🙌 Credits

Built by **[Saurabh](https://github.com/saurabhhdev)** with [TypeScript](https://www.typescriptlang.org/), [@clack/prompts](https://github.com/bombshell-dev/clack), [tsup](https://tsup.egoist.dev/), and [Vitest](https://vitest.dev/).

If this helped you, a ⭐ on the [repo](https://github.com/saurabhhdev/create-scaflow) means a lot!

## 📄 License

MIT
