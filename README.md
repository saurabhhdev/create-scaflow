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

Scaffold your stack, skip the setup. **ScaFlow** (`create-scaflow`) is a lightweight, interactive CLI for scaffolding full-stack and single-layer web applications with only the technologies you choose — built for **Next.js App Router**, **React + Vite**, **Express.js**, **PostgreSQL**, **TypeScript**, and **Tailwind CSS**.

<p align="center">
  <img src="https://raw.githubusercontent.com/saurabhhdev/scaflow-web/main/public/preview.png" alt="ScaFlow CLI" width="700" />
</p>

🌐 [Website Repo](https://github.com/saurabhhdev/scaflow-web) &nbsp;•&nbsp; 📦 [npm Package](https://www.npmjs.com/package/create-scaflow)

---

## ⚡ Quick Start

```bash
# Interactive (prompts for project name and stack choices)
npx create-scaflow

# Or pass the project name directly
npx create-scaflow my-project
cd my-project
npm run dev
```

The CLI guides you through choosing your stack, scaffolds only the files you need, optionally runs `npm install`, and wires up a single root `npm run dev` command.

### CLI Options

```text
Usage:
  npx create-scaflow [project-name] [options]

Options:
  -h, --help       Show this help message
  -v, --version    Show CLI version
```

---

## 🧩 Supported Stack

Pick only the layers your project needs:

| Layer | Options |
| --- | --- |
| **Frontend** | `Next.js App Router`, `React + Vite`, or `None` |
| **Backend** | `Express.js` or `None` |
| **Database** | `PostgreSQL (pg)` or `None` |
| **Language** | `TypeScript` or `JavaScript` |
| **Styling** | `Tailwind CSS` or `Default CSS` |
| **Package Manager** | `npm` (`npm workspaces` for full-stack) |

---

## ✨ Features

- **Minimal interactive prompts** powered by `@clack/prompts`
- **Zero bloat** — generates only the technologies you select
- **Full-stack API wiring** — connects your frontend and Express.js backend with sample `/api/hello` and `/api/health` endpoints
- **PostgreSQL ready** — includes `pg` connection pooling and a sample SQL schema when PostgreSQL is selected
- **Safe scaffolding** — validates project names, stack selections, and target directories without overwriting existing files
- **Ready-to-run workspace** — generates `.env.example`, `.gitignore`, project `README.md`, and root `npm run dev`
- **Optional automatic install** — runs `npm install` for you right after generation

---

## 📁 Generated Project Structure

### Full-Stack (Frontend + Backend)

```text
my-project/
├── apps/
│   ├── api/          # Express.js backend (+ PostgreSQL pool & schema if selected)
│   └── web/          # Next.js App Router or React + Vite frontend
├── .env.example
├── .gitignore
├── package.json      # npm workspaces + root `npm run dev`
└── README.md
```

### Single-Layer (Frontend-only or Backend-only)

Generates a clean single-package project directly at `my-project/` with a root `npm run dev` script.

---

## 🛠️ Local Development

```bash
npm install
npm run typecheck
npm run build
npm test
```

---

## 🙌 Credits

Built by **[Saurabh](https://github.com/saurabhhdev)** with [TypeScript](https://www.typescriptlang.org/), [@clack/prompts](https://github.com/bombshell-dev/clack), and [tsup](https://tsup.egoist.dev/).

If this helped you, a ⭐ on the [repo](https://github.com/saurabhhdev/create-scaflow) means a lot!

## 📄 License

MIT
