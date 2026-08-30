# TaskFlow

A personal Kanban workspace for planning work, moving tasks across stages, and seeing progress at a glance.

TaskFlow is a full-stack web app: create boards, organize lists, drag tasks toward done, and track productivity. The interface is available in **English** and **Arabic** (including RTL).

---

## Features

- **Boards, lists, and tasks** — each board is a project; lists are workflow stages; tasks live on a list
- **Drag and drop** — move tasks between columns or reorder them inside a list
- **Board templates** — start from Personal Tasks, Software Project, Study Plan, or a blank To Do / In Progress / Done board
- **Analytics** — total tasks, completed, in progress, and productivity for a board or across the workspace
- **Auth** — email and password signup/login with hashed credentials and JWT sessions
- **i18n** — English and Arabic, with a language switcher and full RTL layout
- **Ownership checks** — boards, lists, and tasks are scoped to the signed-in user

Workflow status is based on **list order**, not list titles:

| Position | Status |
| --- | --- |
| First list | To Do |
| Middle list(s) | In Progress |
| Last list | Done |

Productivity is `completed ÷ total × 100` (0% when the board has no tasks). Renaming a list, including to Arabic, does not change how status is calculated.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | [Next.js](https://nextjs.org/) 16 (App Router) |
| UI | [React](https://react.dev/) 19, [Tailwind CSS](https://tailwindcss.com/) 4 |
| Drag and drop | [@dnd-kit](https://dndkit.com/) |
| Auth | [NextAuth.js](https://next-auth.js.org/) (credentials + JWT) |
| Database | [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/) |
| Language | TypeScript and JavaScript |

---

## Getting started

### Prerequisites

- Node.js 20 or later
- npm
- A MongoDB database (local or [Atlas](https://www.mongodb.com/atlas))

### Install

```bash
git clone <repository-url>
cd TaskFlow
npm install
```

### Environment

Create a `.env.local` file in the project root:

```env
NEXTAUTH_SECRET=replace-with-a-long-random-string
NEXTAUTH_URL=http://localhost:3000
```

Generate a secret:

```bash
openssl rand -base64 32
```

MongoDB is currently connected from `src/lib/db.js`. Point `MONGODB_URI` there at your own cluster before sharing or deploying the project. Do not commit database credentials.

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

---

## How it works

```
User
  └── Board            (project / workspace)
        └── List       (column, ordered)
              └── Task (card, ordered inside its list)
```

1. Sign up and land on the dashboard.
2. Create a board from a template or from scratch.
3. Add tasks to **To Do**, then drag them through middle lists toward **Done**.
4. Analytics update from the ordered lists: first = not started, last = completed, everything between = in progress.

### App routes

| Path | Description |
| --- | --- |
| `/` | Marketing landing page |
| `/signup` | Create an account |
| `/login` | Sign in |
| `/dashboard` | Boards and workspace analytics |
| `/boards/[id]` | Kanban board |

### API

| Endpoint | Purpose |
| --- | --- |
| `POST /api/register` | Create a user |
| `/api/auth/[...nextauth]` | NextAuth session |
| `/api/boards` | List and create boards |
| `/api/boards/[id]` | Update or delete a board |
| `/api/lists` | List and create columns |
| `/api/lists/[id]` | Rename or delete a column |
| `/api/tasks` | List and create tasks |
| `/api/tasks/[id]` | Update or delete a task |
| `/api/analytics` | Board or workspace stats |

---

## Project structure

```
src/
  app/                 Pages and API routes
  components/          Boards, lists, tasks, analytics, layout
  i18n/                English and Arabic copy
  lib/                 Auth, database, templates, analytics
  models/              Mongoose schemas (User, Board, List, Task)
```

---

## License

Private project. Not licensed for reuse unless you add a license file.
