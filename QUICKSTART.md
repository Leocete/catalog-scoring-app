# Quick Start Guide

Get the Catalog Scoring API running in **under 2 minutes** with Docker!

## Prerequisites

- [Docker](https://www.docker.com/get-started) installed
- [Docker Compose](https://docs.docker.com/compose/install/) installed

That's it! No Node.js, no AWS account, no database setup needed.

## One-Command Setup

```bash
docker-compose up
```

Wait for the services to start (~30 seconds), then the API will be available at:
- **API**: http://localhost:3000
- **DynamoDB Admin UI**: http://localhost:8001

## What Gets Started?

The single command above starts:

1. **DynamoDB Local** - Amazon DynamoDB running locally (port 8000)
2. **DynamoDB Admin** - Web UI to browse your data (port 8001)
3. **Auto-Init Script** - Creates the `CatalogItems` table automatically
4. **NestJS API** - Your catalog scoring application (port 3000)

## Quick Test

### 1. Check API Health

```bash
curl http://localhost:3000
```

Response:
```json
{
  "status": "ok",
  "service": "Catalog Scoring & Suggestions API",
  "version": "1.0.0",
  "timestamp": "2025-10-18T22:00:00.000Z"
}
```

### 2. Create a Catalog Item

```bash
curl -X POST http://localhost:3000/catalog \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Premium Wireless Headphones",
    "description": "High-quality wireless headphones with active noise cancellation, premium sound quality, and 30-hour battery life. Perfect for audiophiles.",
    "category": "Electronics",
    "tags": ["audio", "wireless", "premium", "headphones"]
  }'
```

Response:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Premium Wireless Headphones",
  "description": "High-quality wireless headphones...",
  "category": "Electronics",
  "tags": ["audio", "wireless", "premium", "headphones"],
  "score": 100,
  "status": "PENDING",
  "createdAt": "2025-10-18T22:00:00.000Z",
  "updatedAt": "2025-10-18T22:00:00.000Z"
}
```

**Score: 100** - Perfect! This item can be approved.

### 3. Get All Items

```bash
curl http://localhost:3000/catalog
```

### 4. Approve the Item

```bash
# Replace {id} with the ID from step 2
curl -X POST http://localhost:3000/catalog/{id}/approve
```

### 5. View Data in DynamoDB Admin

Open http://localhost:8001 in your browser to see your data with a nice UI!

## Test Different Scores

### Low Score Example (45 points)
```bash
curl -X POST http://localhost:3000/catalog \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Shirt",
    "description": "A shirt"
  }'
```

Score breakdown:
- Base: 40
- Title: 0 (too short, needs 12-50 chars)
- Description: 0 (too short, needs 60+ chars)
- Category: 0 (not provided)
- Tags: 0 (not provided)
- No duplicate: +5
- **Total: 45** ❌ Cannot be approved (needs 70+)

### Approval Attempt (Will Fail)
```bash
curl -X POST http://localhost:3000/catalog/{low-score-id}/approve
```

Response:
```json
{
  "statusCode": 400,
  "message": "Cannot approve item. Current score: 45, Required score: 70"
}
```

## Stop Everything

```bash
docker-compose down
```

To also remove the database data:
```bash
docker-compose down -v
```

## Rebuild After Code Changes

```bash
docker-compose up --build
```

## View Logs

```bash
# All services
docker-compose logs -f

# Just the API
docker-compose logs -f app

# Just DynamoDB
docker-compose logs -f dynamodb
```

## Optional: AI Suggestions

To enable AI-powered title/description suggestions, add your OpenAI API key:

```bash
OPENAI_API_KEY=sk-your-key-here docker-compose up
```

Then test:
```bash
curl http://localhost:3000/catalog/{id}/suggestions
```

## Troubleshooting

### Port Already in Use

If you see `port is already allocated`:

```bash
# Change ports in docker-compose.yml
ports:
  - "3001:3000"  # Use 3001 instead
```

### Permission Denied on init-dynamodb.sh

```bash
chmod +x scripts/init-dynamodb.sh
```

### Can't Connect to API

1. Check if all containers are running:
```bash
docker-compose ps
```

2. Check app logs:
```bash
docker-compose logs app
```

3. Verify DynamoDB health:
```bash
curl http://localhost:8000
```

## Architecture

```
┌─────────────────────────────────────────────────────┐
│  Your Browser / curl                                │
└────────────────────┬────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────┐
│  NestJS API Container (port 3000)                   │
│  - Express Server                                   │
│  - Validation                                       │
│  - Business Logic                                   │
└────────────────────┬────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────┐
│  DynamoDB Local Container (port 8000)               │
│  - Amazon DynamoDB running locally                  │
│  - CatalogItems table (auto-created)                │
└─────────────────────────────────────────────────────┘
```
