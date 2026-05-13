# Docker Quick Start Guide

## 🚀 Start Everything

```bash
# 1. Start all services
npm run docker:up

# 2. Load database schema (ONLY NEEDED FIRST TIME or after docker:clean)
docker exec -i kcdc-postgres psql -U dbadmin -d kc_dreamcenter < backend/schema/schema.sql

# 3. Start frontend (in separate terminal)
npm run dev
```

## 📍 Service URLs

- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:8001
- **PostgreSQL**: localhost:5433
- **Azurite Blob Storage**: http://localhost:10000

## 🗄️ Services Running

✅ **PostgreSQL** (port 5433)
- Database: `kc_dreamcenter`
- User: `dbadmin`
- Password: `localdev123`

✅ **Azurite** (ports 10000-10002)
- Blob containers: `user-files` (private), `website-assets` (public)
- Emulates Azure Blob Storage locally

✅ **Django Backend** (port 8001)
- Connected to local PostgreSQL
- Connected to local Azurite storage
- Hot reload enabled

## 📝 Common Commands

```bash
# Stop services
npm run docker:down

# View logs
npm run docker:logs

# Restart a specific service
docker-compose restart backend

# Fresh start (deletes all data)
npm run docker:clean
npm run docker:up
docker exec -i kcdc-postgres psql -U dbadmin -d kc_dreamcenter < backend/schema/schema.sql

# Access PostgreSQL CLI
docker exec -it kcdc-postgres psql -U dbadmin -d kc_dreamcenter

# Django management commands
docker-compose exec backend python manage.py createsuperuser
docker-compose exec backend python manage.py shell
```

## 🔧 Frontend Configuration

Make sure your frontend `.env.local` points to Docker services:

```env
VITE_API_URL=http://localhost:8001
VITE_STORAGE_URL=http://localhost:10000/devstoreaccount1
```

## 🐛 Troubleshooting

### Backend won't start
```bash
docker-compose logs backend
docker-compose restart backend
```

### Database connection errors
```bash
# Check if database is healthy
docker-compose ps

# Reload schema
docker exec -i kcdc-postgres psql -U dbadmin -d kc_dreamcenter < schema/schema.sql
```

### Port conflicts
If ports 5433, 8001, or 10000-10002 are in use, edit `docker-compose.yml` to change the port mappings.

### Complete reset
```bash
npm run docker:clean  # Removes all containers and volumes
npm run docker:up
docker exec -i kcdc-postgres psql -U dbadmin -d kc_dreamcenter < backend/schema/schema.sql
```

## 📦 What's Different from Azure?

| Production (Azure) | Local (Docker) |
|-------------------|----------------|
| Azure PostgreSQL | PostgreSQL container (port 5433) |
| Azure Blob Storage | Azurite emulator (port 10000) |
| Azure App Service | Django container (port 8001) |
| Azure Static Web App | Vite dev server (port 8080) |

## ✨ Benefits

- 🚫 No Azure costs during development
- 🔌 Work offline
- ⚡ Instant feedback
- 🔄 Easy reset/fresh start
- 🛡️ Safe - can't affect production
