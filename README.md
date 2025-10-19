# Catalog Scoring & Suggestions API

A serverless backend built with NestJS and AWS DynamoDB for a catalog system with quality scoring and AI-powered suggestions.

## 🚀 Quick Start

**Want to run this immediately?** Just have Docker installed and run:

```bash
docker-compose up
```

The API will be available at http://localhost:3000

👉 **See [QUICKSTART.md](./QUICKSTART.md) for the complete guide with examples**

---

## Description

This application provides a RESTful API for managing catalog items with the following features:

- Create and store catalog items
- Automatic quality score calculation (0-100)
- AI-powered suggestions for improving titles and descriptions
- Admin approval/rejection workflow based on quality scores
- Role-based access control (Admin and User roles)

## Architecture & Folder Structure

```
src/
├── auth/                       # Authentication & Authorization
│   ├── guards/                 # Guard implementations
│   │   ├── auth.guard.ts       # Bearer token authentication
│   │   └── roles.guard.ts      # Role-based authorization
│   ├── decorators/             # Custom decorators
│   │   ├── public.decorator.ts # Mark routes as public
│   │   ├── roles.decorator.ts  # Require specific roles
│   │   └── current-user.decorator.ts
│   ├── interfaces/             # Type definitions
│   │   └── user.interface.ts
│   ├── auth.service.ts         # Token validation service
│   └── auth.module.ts
├── catalog/                    # Catalog module (main business logic)
│   ├── controllers/            # HTTP controllers
│   │   └── catalog.controller.ts
│   ├── dto/                    # Data Transfer Objects
│   │   ├── create-catalog-item.dto.ts
│   │   ├── update-catalog-status.dto.ts
│   │   └── ai-suggestion.dto.ts
│   ├── entities/               # Domain entities
│   │   └── catalog-item.entity.ts
│   ├── services/               # Business logic services
│   │   ├── catalog.service.ts
│   │   ├── catalog-scoring.service.ts
│   │   └── ai-suggestions.service.ts
│   └── catalog.module.ts
├── database/                   # Data persistence layer
│   └── catalog.repository.ts
├── common/                     # Shared utilities
│   ├── config/                 # Configuration
│   │   └── dynamodb.config.ts
│   └── exceptions/             # Custom exceptions
│       └── business.exception.ts
├── app.module.ts               # Root module
└── main.ts                     # Application entry point
```

### Design Principles

- **Separation of Concerns**: Business logic, data access, and API concerns are clearly separated
- **Dependency Injection**: Using NestJS DI container for loose coupling
- **Single Responsibility**: Each service has a focused, single purpose
- **Clean Architecture**: Layered approach (Controllers → Services → Repositories)

## Quality Scoring Rules

The system calculates a quality score (0-100) for each catalog item:

- **Base Score**: 40 points (always)
- **Title Length**: +20 points if between 12 and 50 characters
- **Description Length**: +15 points if 60 characters or more
- **Category**: +10 points if provided
- **Tags**: +10 points for 1-3 tags, +20 points for more than 3 tags
- **No Duplicates**: +5 points if no duplicate title exists

**Approval Requirement**: Items can only be approved if their score is 70 or higher.

## Authentication

The API uses Bearer token authentication for protected endpoints. For testing purposes, the following tokens are available:

| Token | Role | Permissions |
|-------|------|-------------|
| `admin-token-123` | Admin | Create items, approve, reject |
| `user-token-456` | User | Create items only |

### Usage
Include the token in the `Authorization` header:
```bash
-H "Authorization: Bearer admin-token-123"
```

### Access Control
- **Public** (no auth required): GET endpoints (list, read, suggestions)
- **User or Admin**: POST /catalog (create items)
- **Admin only**: POST /catalog/:id/approve, POST /catalog/:id/reject

## API Endpoints

### Create Catalog Item
**Auth Required:** User or Admin
```
POST /catalog
Headers: Authorization: Bearer user-token-456
Body: {
  "title": "Product Title",
  "description": "Product description...",
  "category": "Electronics",
  "tags": ["tag1", "tag2"]
}
```

### Get All Items
**Auth Required:** None (Public)
```
GET /catalog
```

### Get Single Item
**Auth Required:** None (Public)
```
GET /catalog/:id
```

### Get AI Suggestions
**Auth Required:** None (Public)
```
GET /catalog/:id/suggestions
Response: {
  "suggestedTitle": "Improved Title",
  "suggestedDescription": "Improved description...",
  "reasoning": "Explanation of changes"
}
```

### Approve Item
**Auth Required:** Admin only
```
POST /catalog/:id/approve
Headers: Authorization: Bearer admin-token-123
```
Note: Only items with score >= 70 can be approved

### Reject Item
**Auth Required:** Admin only
```
POST /catalog/:id/reject
Headers: Authorization: Bearer admin-token-123
```

## Project Setup

### Prerequisites
- Node.js 18+
- AWS account with DynamoDB access
- OpenAI API key (optional, for AI suggestions)

### Installation

```bash
npm install
```

### Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Configure your environment variables:
```env
PORT=3000
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
CATALOG_TABLE_NAME=CatalogItems
OPENAI_API_KEY=your_openai_key  # Optional
```

### DynamoDB Table Setup

Create a DynamoDB table with the following configuration:
- Table Name: `CatalogItems`
- Primary Key: `id` (String)

AWS CLI command:
```bash
aws dynamodb create-table \
  --table-name CatalogItems \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

For local development with DynamoDB Local:
```bash
# Run DynamoDB Local
docker run -p 8000:8000 amazon/dynamodb-local

# Set DYNAMODB_ENDPOINT in .env
DYNAMODB_ENDPOINT=http://localhost:8000
```

## Running the Application

### Docker (Recommended for Quick Setup)

**Easiest way to run everything with a single command:**

```bash
# Start everything (API + DynamoDB + Admin UI)
docker-compose up

# Or with npm script
npm run docker:up
```

**What gets started:**
- NestJS API at http://localhost:3000
- DynamoDB Local at http://localhost:8000
- DynamoDB Admin UI at http://localhost:8001

**Other Docker commands:**
```bash
# Rebuild and start
npm run docker:up:build

# Stop services
npm run docker:down

# Stop and remove data
npm run docker:down:clean

# View logs
npm run docker:logs
```

### Local Development (Traditional)

```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000`

### Serverless Deployment (AWS Lambda)

This application is fully serverless-ready using AWS Lambda + API Gateway.

#### Local Testing with Serverless Offline

```bash
# Test serverless setup locally
npm run sls:offline
```

This will start the API at `http://localhost:3000` simulating AWS Lambda environment.

#### Deploy to AWS

```bash
# Deploy to dev stage (default)
npm run sls:deploy:dev

# Deploy to production
npm run sls:deploy:prod

# Deploy with custom configuration
serverless deploy --stage staging --region eu-west-1
```

After deployment, you'll receive:
- API Gateway endpoint URL
- Lambda function name
- DynamoDB table name (auto-created)

#### Monitor Logs

```bash
# Tail logs in real-time
npm run sls:logs

# Or specific stage
serverless logs -f api --stage prod --tail
```

#### Remove Deployment

```bash
# Remove all AWS resources
npm run sls:remove
```


## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Example Usage

### Create an item with high score
```bash
curl -X POST http://localhost:3000/catalog \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Premium Wireless Headphones",
    "description": "High-quality wireless headphones with noise cancellation and premium sound quality. Perfect for music lovers.",
    "category": "Electronics",
    "tags": ["audio", "wireless", "premium", "headphones"]
  }'
```

### Get AI suggestions
```bash
curl http://localhost:3000/catalog/{id}/suggestions
```

### Approve an item
```bash
curl -X POST http://localhost:3000/catalog/{id}/approve
```

## Key Technologies

- **NestJS**: Progressive Node.js framework
- **TypeScript**: Type-safe development
- **AWS Lambda**: Serverless compute
- **AWS API Gateway**: REST API management (created by serverless framework afer deployment)
- **AWS DynamoDB**: NoSQL database for serverless architecture
- **@codegenie/serverless-express**: AWS Lambda adapter for Express/NestJS
- **Serverless Framework**: Infrastructure as Code for deployment
- **OpenAI API**: AI-powered content suggestions
- **class-validator**: DTO validation
- **class-transformer**: Object transformation


## License

MIT
