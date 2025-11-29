# Express + PostgreSQL Docker App

A simple Express API connected to PostgreSQL, fully containerized with Docker Compose.

---

## Project Structure

```
app-docker/
├── docker-compose.yml    # Container orchestration
├── Dockerfile            # Express app image definition
├── README.md             # This file
└── express-app/
    ├── package.json      # Dependencies and scripts
    └── index.js          # Express server
```

---

## Features

- Express.js REST API
- PostgreSQL database connection
- Hot reload with Nodemon
- Persistent database storage with Docker volumes
- Service communication via Docker networking

---

## Prerequisites

- Docker Desktop installed and running
- Docker Compose (included with Docker Desktop)

---

## Quick Start

### 1. Start the application

```bash
docker compose up --build
```

### 2. Create the users table

```bash
docker compose exec database psql -U postgres -c "CREATE TABLE users (id INT, name TEXT, email TEXT);"
```

### 3. Insert sample data

```bash
docker compose exec database psql -U postgres -c "INSERT INTO users VALUES (1, 'Alice', 'alice@test.com'), (2, 'Bob', 'bob@test.com'), (3, 'Charlie', 'charlie@test.com');"
```

### 4. Test the API

```bash
curl http://localhost:3000/users
```

**Expected response:**
```json
{
  "users": [
    {"id": 1, "name": "Alice", "email": "alice@test.com"},
    {"id": 2, "name": "Bob", "email": "bob@test.com"},
    {"id": 3, "name": "Charlie", "email": "charlie@test.com"}
  ]
}
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users` | Get all users from database |

---

## Docker Configuration

### docker-compose.yml

```yaml
services:
  api:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./express-app:/app
      - /app/node_modules

  database:
    image: postgres:15
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    ports:
      - "5434:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Dockerfile

```dockerfile
FROM node:20
WORKDIR /app
COPY ./express-app/package.json .
RUN npm install
COPY ./express-app/ .
CMD ["npm", "run", "dev"]
```

---

## Development

### Hot Reload

The app uses **Nodemon** for automatic restarts when code changes.

1. Edit `express-app/index.js`
2. Save the file
3. Nodemon automatically restarts the server
4. Changes are immediately available

**No rebuild required!**

### Adding New Routes

Edit `express-app/index.js`:

```javascript
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});
```

Save the file and test:

```bash
curl http://localhost:3000/health
```

---

## Common Commands

### Start Services

```bash
# Foreground (see logs)
docker compose up

# Background
docker compose up -d

# Rebuild and start (Otherwise if the image exists without --build it would take the cached image)
docker compose up --build
```

### Stop Services

```bash
# Stop and remove containers
docker compose down

# Stop, remove containers AND volumes (DATA LOSS!)
docker compose down -v
```

### View Logs

```bash
# All services
docker compose logs

# Specific service
docker compose logs api

# Follow logs (live)
docker compose logs -f api
```

### Database Commands

```bash
# Open psql shell
docker compose exec database psql -U postgres

# Run SQL command
docker compose exec database psql -U postgres -c "SELECT * FROM users;"

# List tables
docker compose exec database psql -U postgres -c "\dt"
```

### Restart Services

```bash
# Restart all
docker compose restart

# Restart specific service
docker compose restart api
```

### Check Status

```bash
docker compose ps
```

---

## Database Connection

The Express app connects to PostgreSQL using these settings:

| Parameter | Value |
|-----------|-------|
| Host | `database` (service name) |
| Port | `5432` |
| User | `postgres` |
| Password | `password` |
| Database | `postgres` |

**Note:** Use service name `database` as host, not `localhost`. Docker Compose automatically handles DNS resolution between containers.

---

## Volumes

### Bind Mount (Development)

```yaml
- ./express-app:/app
```

- Mounts local `express-app` folder into container
- Enables hot reload
- Changes on laptop instantly visible in container

### Named Volume (Database)

```yaml
- postgres_data:/var/lib/postgresql/data
```

- Docker-managed storage
- Data persists after `docker compose down`
- Only deleted with `docker compose down -v`

---

## Troubleshooting

### Container exits immediately

**Check logs:**
```bash
docker compose logs api
```

**Common causes:**
- Syntax error in code
- Missing dependencies
- Wrong CMD in Dockerfile

### Can't connect to database

**Ensure database is running:**
```bash
docker compose ps
```

**Check you're using service name:**
```javascript
// ✅ Correct
host: 'database'

// ❌ Wrong
host: 'localhost'
```

### Changes not appearing

**With hot reload:**
- Check Nodemon is running in logs
- Ensure bind mount is configured

**Without hot reload:**
```bash
docker compose restart api
```

### Data disappeared

**Make sure you have named volume:**
```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data
```

**Don't use `-v` flag when stopping:**
```bash
docker compose down      # ✅ Keeps data
docker compose down -v   # ❌ Deletes data
```

---

## File Contents

### express-app/package.json

```json
{
  "name": "my-app",
  "dependencies": {
    "express": "^4.18.0",
    "pg": "^8.11.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  },
  "scripts": {
    "dev": "nodemon index.js"
  }
}
```

### express-app/index.js

```javascript
const express = require('express');
const { Client } = require('pg');

const app = express();

app.get('/users', async (req, res) => {
  const client = new Client({
    host: 'database',
    port: 5432,
    user: 'postgres',
    password: 'password',
    database: 'postgres'
  });
  
  try {
    await client.connect();
    const result = await client.query('SELECT * FROM users');
    await client.end();
    res.json({ users: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

---

## Ports

| Service | Container Port | Host Port |
|---------|---------------|-----------|
| API | 3000 | 3000 |
| Database | 5432 | 5434 |

**Access:**
- API: http://localhost:3000
- Database: `localhost:5434` (from host machine)

---

## Next Steps

- Add more API endpoints (POST, PUT, DELETE)
- Add environment variables for configuration
- Add health check endpoint
- Add database migrations
- Add tests
- Add frontend service

---

## License

MIT
