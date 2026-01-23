# Tariguro

A simple, self-hosted activity tracking application built with Nuxt 3 and SQLite.

## Features

- 🔐 **User Authentication** - Register and login with username/password
- 📋 **Activity Management** - Create, edit, and delete your list of activities
- ✅ **Track Completions** - Record when activities are done with a simple date picker
- 📊 **Statistics** - View your activity completion patterns with charts
- 💾 **SQLite Database** - Simple deployment with no external database needed

## Tech Stack

- **Framework**: Nuxt 3
- **Database**: SQLite with Drizzle ORM
- **Auth**: JWT-based authentication with HTTP-only cookies
- **Charts**: Chart.js with vue-chartjs
- **UI**: Nuxt UI + Custom CSS

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

1. Clone the repository:

```bash
git clone <your-repo-url>
cd tariguro
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file (optional):

```bash
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

4. Start the development server:

```bash
npm run dev
```

5. Open http://localhost:3000 in your browser

### Production

Build and preview the production version:

```bash
npm run build
npm run preview
```

For deployment, the SQLite database file (`tariguro.db`) will be created automatically in the project root.

## Docker Deployment

The easiest way to deploy Tariguro is with Docker.

### Quick Start with Docker Compose

1. Clone the repository:

```bash
git clone <your-repo-url>
cd tariguro
```

2. Create a `.env` file with your secret:

```bash
echo "JWT_SECRET=$(openssl rand -base64 32)" > .env
```

3. Build and start the container:

```bash
docker compose up -d --build
```

4. Access the app at http://localhost:32620

### Docker Commands

```bash
# Build the image
docker compose build

# Start the container
docker compose up -d

# View logs
docker compose logs -f

# Stop the container
docker compose down

# Stop and remove volumes (deletes database!)
docker compose down -v
```

### Environment Variables

| Variable          | Description               | Default                   |
| ----------------- | ------------------------- | ------------------------- |
| `JWT_SECRET`    | Secret key for JWT tokens | (required for production) |
| `DATABASE_PATH` | Path to SQLite database   | `./tariguro.db`     |

### Data Persistence

The SQLite database is stored in a Docker volume (`tariguro-data`) to persist data between container restarts. To backup your data:

```bash
# Create a backup
docker compose exec tariguro cat /app/data/tariguro.db > backup.db

# Restore from backup
docker compose cp backup.db tariguro:/app/data/tariguro.db
```

## Project Structure

```
├── app.vue                 # Root app component
├── nuxt.config.ts          # Nuxt configuration
├── composables/            # Vue composables
│   ├── useAuth.ts          # Authentication state
│   ├── useActivities.ts    # Activities CRUD
│   └── useEntries.ts       # Activity entries
├── layouts/
│   └── default.vue         # Main layout with nav
├── pages/
│   ├── index.vue           # Dashboard
│   ├── login.vue           # Login/Register
│   ├── activities.vue      # Activity management
│   └── stats.vue           # Statistics
└── server/
    ├── api/                # API routes
    │   ├── auth/           # Auth endpoints
    │   ├── activities/     # Activities CRUD
    │   ├── entries/        # Entries CRUD
    │   └── stats/          # Statistics
    ├── database/
    │   ├── index.ts        # Database connection
    │   └── schema.ts       # Drizzle schema
    └── utils/
        └── auth.ts         # Auth utilities
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Sign in
- `POST /api/auth/logout` - Sign out
- `GET /api/auth/me` - Get current user

### Activities

- `GET /api/activities` - List user's activities
- `POST /api/activities` - Create an activity
- `PUT /api/activities/:id` - Update an activity
- `DELETE /api/activities/:id` - Delete an activity

### Entries

- `GET /api/entries` - List activity entries
- `POST /api/entries` - Record an activity completion
- `DELETE /api/entries/:id` - Delete an entry

### Statistics

- `GET /api/stats?days=30` - Get completion statistics

## License

MIT
