# CI/CD Performance Audit Tool

A comprehensive tool to automate performance, accessibility, SEO, and functional testing of web applications. It can be integrated into CI/CD pipelines or used manually to monitor application quality continuously.

## Features

- **Manual URL Audits**: Enter a URL to run Lighthouse audits immediately (works for guest users)
- **Guest Mode**: Run audits without signing in; results displayed temporarily
- **User Authentication**: Optional login/signup to save audit history and register projects
- **Project Management**: Register projects to track historical trends over time (requires login)
- **Automated Scheduling**: Schedule automatic audits using cron expressions (requires login)
- **Multi-Project Comparison**: Compare metrics across multiple projects with charts (requires login)
- **Threshold Alerts**: Get notified when metrics fall below configured thresholds
- **Historical Trends**: Visualize performance trends over time with line charts (requires login)
- **Export Functionality**: Export audit results as CSV or JSON

## Tech Stack

- **Frontend**: React 19, Vite, Recharts
- **Backend**: Node.js, Express
- **Database**: MongoDB with Mongoose
- **Audit Tools**: Lighthouse CLI, Cypress (optional)
- **Containerization**: Docker, Docker Compose

## Project Structure

```
ci-cd/
├── frontend/          # React SPA dashboard
├── backend/           # Node.js/Express API
├── audit-runner/      # Dockerized Lighthouse + Cypress
├── docker-compose.yml # Orchestration
└── README.md
```

## Prerequisites

- Node.js 18+ and npm
- MongoDB (local or remote)
- Docker and Docker Compose (optional, for containerized deployment)
- Lighthouse CLI (optional, falls back to mock data if not installed)

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd ci-cd
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Set Up Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cicd-audit
NODE_ENV=development
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Start MongoDB

If using local MongoDB:

```bash
# macOS (using Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:7
```

### 6. Install Lighthouse (Optional)

For actual Lighthouse audits:

```bash
npm install -g lighthouse
```

If Lighthouse is not installed, the tool will use mock data for development.

## Running the Application

### Development Mode

#### Start Backend

```bash
cd backend
npm start
# or with nodemon for auto-reload
npm run dev
```

The backend will run on `http://localhost:5000`

#### Start Frontend

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is taken)

### Docker Compose (Production-like)

```bash
docker-compose up -d
```

This will start:

- MongoDB on port 27017
- Backend API on port 5000
- Frontend on port 3000

## Usage

### Guest Mode (No Login Required)

- **Manual URL Audits**: You can run audits immediately without creating an account
- Results are displayed but not saved to the database
- Perfect for quick one-time audits
- To save history and register projects, you'll need to sign up

### Authentication

1. Click "Login" in the navbar to sign in, or "Sign up" to create a new account
2. After logging in, you'll have access to:
   - Project registration and management
   - Historical trend tracking
   - Scheduled audits
   - Project comparison features

### Manual URL Audit

1. Navigate to the Dashboard
2. Enter a URL in the "Manual URL Audit" section
3. Optionally provide an email for alerts
4. Click "Run Audit"
5. View results in summary cards, alerts, and functional tests table
6. **Note**: For guest users, results are temporary. Login to save audit history.

### Project Management (Requires Login)

1. Click "Register Project" (will prompt login if not authenticated)
2. Register a new project with a name and URL
3. Select the project from the dropdown
4. Run audits for the project (results are saved to database)
5. View historical trends in line charts
6. Set up scheduled audits using cron expressions

### Scheduled Audits

1. Select a registered project
2. Configure schedule in the "Schedule Automatic Audits" section
3. Choose a cron expression (e.g., `0 0 * * *` for daily at midnight)
4. Enable the schedule
5. Audits will run automatically and results will be saved

### Project Comparison (Requires Login)

1. Navigate to "Compare Projects" (login required)
2. Select multiple projects using checkboxes
3. Click "Compare Projects"
4. View radar chart comparison and individual trend charts

### Export Data

- Click "Export CSV" or "Export JSON" buttons to download audit results
- Available for individual audits and historical data

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create a new user account (email, password, name)
- `POST /api/auth/login` - Authenticate and receive JWT token (email, password)
- `POST /api/auth/logout` - Logout (client-side token removal)
- `GET /api/auth/me` - Get current user info (requires authentication)

### Audits

- `POST /api/audits/manual-audit` - Run manual audit for a URL (public, no auth required)

### Projects (All require authentication)

- `POST /api/projects` - Create a new project (requires authentication)
- `GET /api/projects` - Get all user's projects (requires authentication)
- `GET /api/projects/:id` - Get project details (requires authentication, ownership verified)
- `GET /api/projects/:id/audits` - Get audit history for a project (requires authentication, ownership verified)
- `POST /api/projects/:id/audits` - Run audit for a project (requires authentication, ownership verified)
- `GET /api/projects/comparison/compare?ids=id1,id2` - Compare multiple projects (requires authentication, only user's projects)

### Schedules (All require authentication)

- `POST /api/schedules` - Create or update schedule (requires authentication)
- `GET /api/schedules/:projectId` - Get schedule for a project (requires authentication)
- `PUT /api/schedules/:projectId` - Update schedule (requires authentication)
- `DELETE /api/schedules/:projectId` - Delete schedule (requires authentication)
- `GET /api/schedules/:projectId/status` - Get schedule status (requires authentication)

## Configuration

### Thresholds

Default thresholds are defined in `backend/services/alertsEngine.js`:

```javascript
const DEFAULT_THRESHOLDS = {
  performance: 80,
  accessibility: 90,
  seo: 80,
  bestPractices: 80,
};
```

Modify these values or make them configurable per project as needed.

### Cron Expressions

Common cron expressions:

- `0 0 * * *` - Daily at midnight
- `0 0 * * 0` - Weekly on Sunday
- `0 0 1 * *` - Monthly on 1st
- `0 */6 * * *` - Every 6 hours

## Development

### Backend Structure

```
backend/
├── server.js           # Express server entry point
├── routes/             # API route definitions
├── controllers/        # Request handlers
├── models/             # Mongoose models
├── services/           # Business logic (audit runner, scheduler, alerts)
└── middleware/         # Express middleware
```

### Frontend Structure

```
frontend/src/
├── App.jsx             # Main app component with routing
├── pages/              # Page components (Dashboard, Comparison)
├── components/         # Reusable UI components
├── services/           # API client functions
└── utils/              # Utility functions (export, etc.)
```

## Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running
- Check `MONGODB_URI` in backend `.env` file
- Verify MongoDB is accessible on the specified port

### Lighthouse Not Working

- Install Lighthouse globally: `npm install -g lighthouse`
- The tool will use mock data if Lighthouse is not available
- Check Chrome/Chromium is installed for Lighthouse

### CORS Issues

- Ensure backend CORS is configured to allow frontend origin
- Check `VITE_API_URL` in frontend `.env` matches backend URL

### Authentication Issues

- Ensure `JWT_SECRET` is set in backend `.env` file
- Check that JWT token is being sent in Authorization header: `Bearer <token>`
- Token expires after 7 days by default (configurable via `JWT_EXPIRES_IN`)
- Clear localStorage and login again if token is invalid

## Authentication & Authorization

### Guest Users

- Can run manual URL audits
- Results are displayed temporarily (not saved to database)
- Cannot register projects or view historical trends
- Cannot schedule audits or compare projects

### Authenticated Users

- All guest features plus:
- Can register and manage projects
- Audit results are saved to database
- Can view historical trends and charts
- Can schedule automatic audits
- Can compare multiple projects
- Projects are isolated per user (users can only see their own projects)

### Security

- Passwords are hashed using bcrypt
- JWT tokens are used for authentication
- All project-related endpoints verify ownership
- Manual audit endpoint remains public for guest access

## Future Enhancements

- Email notifications for threshold breaches
- Cypress test suite integration
- CI/CD pipeline integration (GitHub Actions, GitLab CI)
- Advanced AI recommendations for optimization
- Webhook support for external integrations
- Token refresh mechanism
- Password reset functionality
- OAuth integration (Google, GitHub, etc.)

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
