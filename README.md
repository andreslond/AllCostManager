# AllCostManager - Dynamic Costing System

A comprehensive dynamic costing system with historical versioning, built with Node.js/Express backend and Next.js frontend.

## Features

- **Units Management**: Normalized units of measure with validation
- **Input Costing**: Per-purchase cost versioning with automatic unit cost calculation
- **Product Recipes**: Versioned recipes supporting mixed input cost versions
- **Cost Calculations**: Automatic total cost, margin percentage, and CMV calculations
- **Historical Traceability**: Controlled mutability with impact warnings
- **Dashboard**: Version-aware cost visualization with filtering
- **API**: RESTful endpoints with JWT authentication

## Tech Stack

- **Backend**: Node.js, Express.js, PostgreSQL
- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **Database**: PostgreSQL with generated columns for calculations
- **Authentication**: JWT
- **Testing**: Jest
- **Logging**: Comprehensive request/response logging with user tracking

## Prerequisites

- Node.js 18+
- PostgreSQL 12+
- npm or yarn

## Installation

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database credentials:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=allcostmanager
   DB_USER=your_username
   DB_PASSWORD=your_password
   JWT_SECRET=your_jwt_secret
   ```

4. Set up the database:
   - Create a PostgreSQL database named `allcostmanager`
   - Run the schema from `database_schema.md`
   - Run the migration: `psql -d allcostmanager -f migration_units.sql`

5. Start the backend server:
   ```bash
   npm start
   ```
   The server will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   The default configuration should work for local development.

4. Start the frontend development server:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

## API Testing with Insomnia

### Import the Collection

1. Download and install [Insomnia](https://insomnia.rest/)
2. Open Insomnia
3. Click "Create" → "Import from File"
4. Select `backend/resources/AllCostManager_API_Collection.json`
5. The collection "AllCostManager API" will be imported

### Configure Environment

1. In Insomnia, select the "Base Environment" from the dropdown
2. Set the `base_url` variable to `http://localhost:3001/api`
3. For authenticated requests, you'll need to set the `auth_token`:
   - First, run the "Login" request in the Authentication folder
   - Copy the token from the response
   - Set `auth_token` in the environment to `Bearer your_token_here`

### Testing Workflow

#### 1. Authentication
- Use "Login" request to get JWT token
- Update environment variable with the token

#### 2. Units Management
- **GET /units**: List all available units
- **POST /units**: Create a new unit (e.g., {"name": "Liter", "symbol": "L"})
- **GET /units/:id**: Get specific unit details

#### 3. Input Management
- **GET /units**: Get available units first
- **POST /inputs**: Create input with unit_id
- **GET /inputs**: List all inputs with unit information

#### 4. Cost Versioning
- **POST /input-cost-versions**: Create cost version with quantity and total price
  ```json
  {
    "input_id": "input-uuid",
    "quantity_purchased": 100,
    "total_purchase_price": 250.00,
    "start_date": "2026-01-08",
    "source": "Supplier A"
  }
  ```
- **GET /input-cost-versions/history/:input_id**: View cost history

#### 5. Product and Recipe Management
- **POST /products**: Create a product
- **POST /recipe-versions**: Create recipe version
- **POST /recipe-lines**: Add inputs to recipe
- **GET /recipe-versions/:id**: View recipe with cost calculations

#### 6. Dashboard
- **GET /dashboard/products**: View all products with costs and margins
- **GET /dashboard/historical**: Compare historical versions

### Sample Test Data

1. Create a unit:
   ```json
   POST /units
   {
     "name": "Kilogram",
     "symbol": "kg"
   }
   ```

2. Create an input:
   ```json
   POST /inputs
   {
     "normalized_name": "Steel",
     "unit_id": "unit-uuid-from-step-1"
   }
   ```

3. Add cost version:
   ```json
   POST /input-cost-versions
   {
     "input_id": "input-uuid-from-step-2",
     "quantity_purchased": 100,
     "total_purchase_price": 250.00,
     "start_date": "2026-01-08"
   }
   ```

4. Create product and recipe:
   ```json
   POST /products
   {
     "name": "Widget A"
   }

   POST /recipe-versions
   {
     "product_id": "product-uuid",
     "cost_version": "2601",
     "sale_price": 150.00
   }

   POST /recipe-lines
   {
     "recipe_version_id": "recipe-uuid",
     "input_id": "input-uuid",
     "quantity": 10
   }
   ```

5. View dashboard:
   ```
   GET /dashboard/products
   ```

## Database Schema

The database schema is defined in `backend/database_schema.md`. Key tables:

- `units`: Master units of measure
- `inputs`: Input definitions with unit references
- `input_cost_versions`: Per-purchase cost versions
- `products`: Product definitions
- `recipe_versions`: Versioned recipes with generated cost columns
- `recipe_lines`: Recipe components with cost snapshots

## Running Tests

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Logging System

The application includes comprehensive logging for monitoring and debugging:

### Log Files
- **Console Output**: Real-time logs in development
- **File Logs**: Daily log files in `backend/logs/` directory
- **Log Format**: JSON with timestamps, user IDs, and detailed metadata

### Logged Information
- **Request Logs**: HTTP method, path, user ID, IP, user agent, parameters, sanitized body
- **Response Logs**: Status codes, response size, processing time
- **Business Logic**: Controller actions, validation results, database operations
- **Errors**: Detailed error messages with stack traces

### Log Levels
- **INFO**: Successful operations and API calls
- **WARN**: Validation failures and business rule warnings
- **ERROR**: System errors and failed operations

### Example Log Entry
```json
{
  "timestamp": "2026-01-08T18:40:00.000Z",
  "level": "INFO",
  "message": "API Request: POST /api/inputs - 201",
  "method": "POST",
  "path": "/api/inputs",
  "userId": "user-uuid",
  "params": {},
  "query": {},
  "statusCode": 201,
  "responseSize": 245
}
```

## API Documentation

All endpoints require JWT authentication via `Authorization: Bearer <token>` header.

### Response Format
- Success: `{ data: {...}, warnings?: [...] }`
- Error: `{ error: { message: "...", code: "..." } }`

### Margin Validation
- ✅ Good: ≥75%
- ⚠️ Warning: 60-74%
- ❌ Critical: <60%

## Development

### Backend Development
- Controllers: `src/controllers/`
- Routes: `src/routes/`
- Services: `src/services/`
- Tests: `tests/`

### Frontend Development
- Components: `components/`
- Pages: `app/`
- Types: `types/`
- Tests: `__tests__/`

## Deployment

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. Set production environment variables
3. Deploy backend and built frontend to your hosting platform

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit a pull request

## License

MIT License