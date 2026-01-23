# Deployment Guide

## Database Migrations on VPS

This guide explains how to run database migrations on your VPS without replacing the entire database file.

### Prerequisites

1. Your VPS has Node.js and npm installed
2. The `tariguro.db` file exists on your VPS
3. You have SSH access to your VPS

### Migration Process

#### Option 1: Using the Safe Migration Script (Recommended)

The safe migration script checks if columns/tables exist before adding them, making it safe to run multiple times.

1. **SSH into your VPS** and navigate to your project directory:
   ```bash
   cd /path/to/your/project
   ```

2. **Backup your database first** (IMPORTANT):
   ```bash
   cp tariguro.db tariguro.db.backup-$(date +%Y%m%d-%H%M%S)
   ```

3. **Pull the latest code** (if using git):
   ```bash
   git pull origin main
   ```

4. **Install dependencies** (if new packages were added):
   ```bash
   npm install
   ```

5. **Set the database path** (if different from default):
   ```bash
   export DATABASE_PATH=/path/to/tariguro.db
   ```
   
   Or if using a `.env` file:
   ```bash
   echo "DATABASE_PATH=/path/to/tariguro.db" >> .env
   ```

6. **Run migrations**:
   ```bash
   npm run db:migrate
   ```

   This will:
   - Check if tables exist, create them if missing
   - Check if columns exist before adding them
   - Only apply changes that haven't been made yet
   - Preserve all existing data
   - Show detailed output of what's being done

7. **Verify the migration**:
   ```bash
   # Check if the new columns exist (example for archived column)
   sqlite3 tariguro.db "PRAGMA table_info(rewards);"
   
   # Should show 'archived' column in the output
   ```

#### Option 2: Manual Migration (If script fails)

If the migration script encounters issues, you can manually run the SQL:

1. **Backup your database first**:
   ```bash
   cp tariguro.db tariguro.db.backup
   ```

2. **Check which migrations have been applied**:
   ```bash
   sqlite3 tariguro.db "SELECT name FROM sqlite_master WHERE type='table' AND name='__drizzle_migrations';"
   ```

3. **Run the migration SQL manually**:
   ```bash
   sqlite3 tariguro.db < server/database/migrations/0001_perpetual_malcolm_colcord.sql
   ```

   Or for the archived column specifically:
   ```bash
   sqlite3 tariguro.db "ALTER TABLE rewards ADD COLUMN archived INTEGER DEFAULT 0;"
   ```

### How It Works

The migration system uses Drizzle ORM's migrator, which:

1. **Tracks applied migrations** in a `__drizzle_migrations` table
2. **Only runs new migrations** that haven't been applied yet
3. **Preserves all existing data** - it only adds new columns/tables
4. **Is idempotent** - safe to run multiple times

### Migration Files

Migrations are stored in `server/database/migrations/`:
- `0000_cooing_george_stacy.sql` - Initial schema
- `0001_perpetual_malcolm_colcord.sql` - Reward points columns
- Future migrations will be numbered sequentially

### Troubleshooting

#### Error: "table already exists"
- This means the migration was partially applied
- Check which columns already exist
- You may need to manually apply only the missing parts

#### Error: "column already exists"
- The column was already added (possibly via the manual ALTER TABLE in `index.ts`)
- This is safe to ignore - the migration will skip it

#### Database locked
- Make sure no other process is using the database
- Stop your application before running migrations
- Or use `WAL` mode: `sqlite3 tariguro.db "PRAGMA journal_mode=WAL;"`

### Best Practices

1. **Always backup before migrating**:
   ```bash
   cp tariguro.db tariguro.db.backup-$(date +%Y%m%d-%H%M%S)
   ```

2. **Test migrations locally first** with a copy of production data

3. **Run migrations during maintenance window** or when traffic is low

4. **Verify after migration**:
   - Check that all columns exist
   - Verify data integrity
   - Test the application

5. **Keep migration files in version control** - they're already in the repo

### Environment Variables

The migration script respects the `DATABASE_PATH` environment variable:

```bash
# Set for current session
export DATABASE_PATH=/var/www/app/tariguro.db

# Or in .env file
DATABASE_PATH=/var/www/app/tariguro.db
```

### Example Deployment Script

```bash
#!/bin/bash
# deploy.sh

set -e  # Exit on error

echo "🚀 Starting deployment..."

# Set database path (adjust to your VPS path)
export DATABASE_PATH=/var/www/app/tariguro.db

# Backup database
echo "📦 Backing up database..."
cp "$DATABASE_PATH" "${DATABASE_PATH}.backup-$(date +%Y%m%d-%H%M%S)"

# Pull latest code
echo "📥 Pulling latest code..."
git pull origin main

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Run migrations
echo "🔄 Running database migrations..."
npm run db:migrate

# Build application
echo "🏗️  Building application..."
npm run build

# Restart application (adjust based on your setup)
echo "🔄 Restarting application..."
pm2 restart app || systemctl restart your-app

echo "✅ Deployment complete!"
```

### Quick Migration Command

For a quick migration without the full deployment:

```bash
# Set database path
export DATABASE_PATH=/path/to/tariguro.db

# Backup
cp "$DATABASE_PATH" "${DATABASE_PATH}.backup"

# Run migration
npm run db:migrate
```

### Notes

- The `server/database/index.ts` file contains manual ALTER TABLE statements for development
- These are safe to run multiple times (they catch errors)
- For production, use the migration system (`npm run db:migrate`) instead
- The migration system is more reliable and tracks what's been applied
