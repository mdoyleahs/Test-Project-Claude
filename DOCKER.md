# Docker Development Environment

This project includes a complete Docker setup that replicates the Azure production environment locally for fast development and testing.

## Architecture Overview

The Docker setup mirrors the Azure production environment:

### Production (Azure)
- **Frontend**: Azure Static Web App
- **Backend**: Azure App Service (Django)
- **Database**: Azure PostgreSQL
- **Storage**: Azure Blob Storage (2 containers: `user-files`, `website-assets`)

### Local (Docker)
- **Frontend**: Vite dev server (host machine - port 8080)
- **Backend**: Django container (port 8001, mapped from container port 8000)
- **Database**: PostgreSQL container (port 5433, mapped from container port 5432)
- **Storage**: Azurite emulator (ports 10000-10002)

## Services

### 1. PostgreSQL Database (`kcdc-postgres`)
- **Image**: `postgres:15-alpine`
- **Port**: `5433` (host) → `5432` (container)
- **Database**: `kc_dreamcenter`
- **User**: `dbadmin`
- **Password**: `localdev123`
- **Replaces**: Azure PostgreSQL

### 2. Azurite (Azure Storage Emulator) (`kcdc-azurite`)
- **Image**: `mcr.microsoft.com/azure-storage/azurite`
- **Ports**:
  - `10000` - Blob service
  - `10001` - Queue service
  - `10002` - Table service
- **Containers Created**:
  - `user-files` (private)
  - `website-assets` (public)
- **Replaces**: Azure Blob Storage

### 3. Django Backend (`kcdc-backend`)
- **Build**: Custom Dockerfile (Python 3.11)
- **Port**: `8001` (host) → `8000` (container)
- **Auto-runs**:
  - Database migrations
  - Static file collection
  - Django dev server
- **Replaces**: Azure App Service

### 4. Azurite Initializer (`azurite-init`)
- **Purpose**: Creates blob containers on startup
- **Runs once**: Then exits
- **Script**: `/scripts/init-azurite.sh`

## Quick Start

### Prerequisites
- Docker Desktop installed and running
- Node.js installed (for frontend)

### 1. Start All Services

```bash
# Start all Docker services in background
npm run docker:up

# OR watch logs in foreground
npm run docker:dev
```

This will start:
- ✅ PostgreSQL database
- ✅ Azurite storage emulator
- ✅ Django backend (with migrations)
- ✅ Blob container initialization

### 2. Start Frontend (Vite)

In a separate terminal:

```bash
npm run dev
```

Frontend will be available at: http://localhost:8080

### 3. Access Services

- **Frontend**: http://localhost:8080
- **Django Backend**: http://localhost:8001
- **Django Admin**: http://localhost:8001/admin
- **Azurite Blob Storage**: http://localhost:10000

## Available Commands

### Docker Commands

```bash
# Start services (detached mode)
npm run docker:up

# Start services (watch logs)
npm run docker:dev

# Stop services
npm run docker:down

# Rebuild containers
npm run docker:build

# View logs
npm run docker:logs

# Stop and remove volumes (fresh start)
npm run docker:clean
```

### Individual Service Commands

```bash
# View specific service logs
docker-compose logs -f backend
docker-compose logs -f db
docker-compose logs -f azurite

# Restart a specific service
docker-compose restart backend

# Execute commands in backend container
docker-compose exec backend python manage.py createsuperuser
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py shell
```

## Environment Variables

### Backend (.env.docker)
The backend uses `/backend/.env.docker` when running in Docker:

```env
# Database
DATABASE_URL=postgresql://dbadmin:localdev123@db:5432/kc_dreamcenter

# Azurite Storage
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=http;...
AZURE_CONTAINER_USER_FILES=user-files
AZURE_CONTAINER_WEBSITE_ASSETS=website-assets

# Django Settings
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,backend
```

### Frontend (.env.local)
The frontend continues to use `.env.local`:

```env
VITE_API_URL=http://localhost:8001
VITE_STORAGE_URL=http://localhost:10000/devstoreaccount1
```

## Storage Access

### Azurite Connection String
```
DefaultEndpointsProtocol=http;
AccountName=devstoreaccount1;
AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;
BlobEndpoint=http://localhost:10000/devstoreaccount1;
```

### Access Blob Storage
- **From Django**: Uses internal Docker network (`http://azurite:10000`)
- **From Host**: Use `http://localhost:10000`
- **Storage Explorer**: Connect using the connection string above

## Database Management

### Create Superuser
```bash
docker-compose exec backend python manage.py createsuperuser
```

### Run Migrations
```bash
docker-compose exec backend python manage.py makemigrations
docker-compose exec backend python manage.py migrate
```

### Access PostgreSQL CLI
```bash
docker-compose exec db psql -U dbadmin -d kc_dreamcenter
```

### Reset Database
```bash
# Stop services and remove volumes
npm run docker:clean

# Start fresh
npm run docker:up
```

## Development Workflow

### Typical Development Flow

1. **Start Docker services** (one time per session):
   ```bash
   npm run docker:up
   ```

2. **Start frontend dev server**:
   ```bash
   npm run dev
   ```

3. **Make changes** - both frontend and backend have hot reload

4. **View logs** if needed:
   ```bash
   npm run docker:logs
   ```

5. **Stop when done**:
   ```bash
   npm run docker:down
   ```

### Backend Code Changes
- Changes to Python files are reflected immediately (Django dev server auto-reloads)
- Model changes require migrations:
  ```bash
  docker-compose exec backend python manage.py makemigrations
  docker-compose exec backend python manage.py migrate
  ```

### Frontend Code Changes
- Vite auto-reloads on file changes
- No restart needed

## Troubleshooting

### Port Already in Use
```bash
# Check what's using the port
lsof -i :8001
lsof -i :5433

# Stop the conflicting service or change ports in docker-compose.yml
```

### Database Connection Errors
```bash
# Check if database is healthy
docker-compose ps

# Restart database
docker-compose restart db

# Check logs
docker-compose logs db
```

### Azurite Issues
```bash
# Check Azurite logs
docker-compose logs azurite

# Verify containers were created
docker-compose logs azurite-init

# Manually create containers
docker-compose exec azurite-init /scripts/init-azurite.sh
```

### Fresh Start
```bash
# Complete reset (removes all data)
npm run docker:clean
npm run docker:up
```

### Backend Won't Start
```bash
# Check logs
docker-compose logs backend

# Common fixes:
docker-compose build backend  # Rebuild
docker-compose restart backend # Restart
```

## File Structure

```
/
├── docker-compose.yml           # Main Docker Compose configuration
├── .dockerignore               # Files to exclude from Docker build
├── backend/
│   ├── Dockerfile              # Django backend container definition
│   └── .env.docker             # Docker environment variables
└── scripts/
    └── init-azurite.sh         # Azurite initialization script
```

## Differences from Production

| Feature | Production (Azure) | Local (Docker) |
|---------|-------------------|----------------|
| Database | Azure PostgreSQL (managed) | PostgreSQL container |
| Storage | Azure Blob Storage | Azurite emulator |
| Backend | Azure App Service | Docker container |
| Frontend | Azure Static Web App | Vite dev server |
| SSL/HTTPS | Enabled | Disabled |
| Domain | Custom domains | localhost |

## Benefits

✅ **Complete local environment** - No Azure services needed
✅ **Fast iteration** - No deployment wait times
✅ **Consistent environment** - Same as production
✅ **Easy reset** - Fresh database/storage anytime
✅ **Cost effective** - No Azure costs during development
✅ **Offline development** - Work without internet

## Next Steps

1. **Create a superuser** for Django admin:
   ```bash
   docker-compose exec backend python manage.py createsuperuser
   ```

2. **Load sample data** if available:
   ```bash
   docker-compose exec backend python manage.py loaddata fixtures/sample_data.json
   ```

3. **Access Django admin**: http://localhost:8001/admin

4. **Start developing** without pushing to GitHub!
