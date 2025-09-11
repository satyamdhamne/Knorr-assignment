# Knorr Assignment - Lab Asset Manager

## Overview

The Lab Asset Manager is a comprehensive web application designed to efficiently manage laboratory assets, reservations, and user access. This full-stack application provides a user-friendly interface for tracking lab equipment, managing asset reservations, and maintaining an organized inventory system.

### Key Features

- **Asset Management**: Track and manage laboratory equipment with detailed information including serial numbers, purchase dates, and warranty information
- **Reservation System**: Allow users to reserve assets for specific time periods with approval workflows
- **User Authentication**: Secure login system with JWT-based authentication and role-based access control
- **Admin Dashboard**: Administrative interface for managing users, assets, and reservations
- **Real-time Status Updates**: Automatic updates for reservation statuses and asset availability
- **Responsive Design**: Modern, mobile-friendly interface built with Angular Material

## Prerequisites

Before setting up the application, ensure you have the following installed:

- **Node.js** (version 18.x or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **MySQL** (version 8.0 or higher) - [Download](https://dev.mysql.com/downloads/)
- **Git** for version control
- A modern web browser (Chrome, Firefox, Safari, or Edge)

## Getting Started

### Project Structure

```
Knorr-assignment/
├── Knorr_Fsd _UX_Assignment_Task/
│   ├── lab-asset-manager-frontend/     # Angular 17 frontend application
│   │   ├── src/                        # Source code
│   │   ├── package.json               # Frontend dependencies
│   │   └── angular.json               # Angular configuration
│   └── lab-asset-manager-backend/      # Node.js/Express backend API
│       ├── controllers/               # API controllers
│       ├── routes/                    # API routes
│       ├── config/                    # Configuration files
│       ├── scripts/                   # Database and utility scripts
│       ├── middleware/                # Custom middleware
│       ├── package.json              # Backend dependencies
│       └── app.js                    # Main application file
└── README.md                         # This file
```

### Backend Setup

1. **Navigate to the backend directory**
   ```bash
   cd "Knorr_Fsd _UX_Assignment_Task/lab-asset-manager-backend"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Database Setup**
   
   a. Create a MySQL database:
   ```sql
   CREATE DATABASE lab_asset_manager;
   ```
   
   b. Import the database schema:
   ```bash
   mysql -u your_username -p lab_asset_manager < scripts/schema.sql
   ```

4. **Configure Environment Variables**
   
   Create a `.env` file in the backend directory with the following variables:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASS=your_mysql_password
   DB_NAME=lab_asset_manager
   
   # Server Configuration
   PORT=5000
   
   # JWT Configuration
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRES_IN=24h
   ```

5. **Create Admin User**
   ```bash
   npm run create-admin
   ```
   Follow the prompts to create an administrative user.

6. **Start the backend server**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

   The backend server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to the frontend directory**
   ```bash
   cd "Knorr_Fsd _UX_Assignment_Task/lab-asset-manager-frontend"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment (if needed)**
   
   If you're running the backend on a different port or host, update the API base URL in:
   - `src/environments/environment.ts` (development)
   - `src/environments/environment.prod.ts` (production)

4. **Start the development server**
   ```bash
   npm start
   # or
   ng serve
   ```

   The frontend application will start on `http://localhost:4200`

## Running the Application

### Development Mode

1. **Start the backend server** (in one terminal):
   ```bash
   cd "Knorr_Fsd _UX_Assignment_Task/lab-asset-manager-backend"
   npm run dev
   ```

2. **Start the frontend server** (in another terminal):
   ```bash
   cd "Knorr_Fsd _UX_Assignment_Task/lab-asset-manager-frontend"
   npm start
   ```

3. **Access the application**:
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:5000

### Production Mode

1. **Build the frontend**:
   ```bash
   cd "Knorr_Fsd _UX_Assignment_Task/lab-asset-manager-frontend"
   npm run build
   ```

2. **Start the backend in production mode**:
   ```bash
   cd "Knorr_Fsd _UX_Assignment_Task/lab-asset-manager-backend"
   npm start
   ```

## Environment Variables

### Backend Environment Variables

| Variable | Description | Default Value |
|----------|-------------|---------------|
| `DB_HOST` | MySQL database host | `localhost` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASS` | MySQL password | *(empty)* |
| `DB_NAME` | Database name | `lab_asset_manager` |
| `PORT` | Server port | `5000` |
| `JWT_SECRET` | JWT signing secret | *(generated default)* |
| `JWT_EXPIRES_IN` | JWT expiration time | `24h` |

### Frontend Environment Variables

The frontend uses environment files located in `src/environments/`:
- `environment.ts` - Development configuration
- `environment.prod.ts` - Production configuration

## Database Schema

The application uses the following main tables:

- **users** - User accounts with role-based access
- **assets** - Laboratory equipment and resources
- **reservations** - Asset booking and reservation records

Sample data is automatically inserted when running the schema script.

## API Endpoints

### Authentication
- `POST /api/users/login` - User login
- `POST /api/users/register` - User registration

### Assets
- `GET /api/assets` - List all assets
- `POST /api/assets` - Create new asset
- `PUT /api/assets/:id` - Update asset
- `DELETE /api/assets/:id` - Delete asset

### Reservations
- `GET /api/reservations` - List reservations
- `POST /api/reservations` - Create reservation
- `PUT /api/reservations/:id` - Update reservation status

## Testing

### Frontend Testing
```bash
cd "Knorr_Fsd _UX_Assignment_Task/lab-asset-manager-frontend"
npm test
```

### Backend Testing
Currently, backend tests are not implemented. You can run manual API testing using tools like Postman or curl.

## Development Guidelines

### Code Style
- Frontend: Follow Angular style guide and use TypeScript
- Backend: Use ES6+ features and consistent naming conventions
- Use meaningful commit messages

### Adding New Features
1. Create feature branch from main
2. Implement changes with appropriate tests
3. Update documentation as needed
4. Submit pull request for review

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify MySQL is running
   - Check database credentials in `.env` file
   - Ensure database exists and schema is imported

2. **Port Already in Use**
   - Change the PORT in `.env` file
   - Kill existing processes on the port

3. **CORS Issues**
   - Verify frontend URL is in CORS configuration
   - Check that both frontend and backend are running

4. **JWT Token Issues**
   - Ensure JWT_SECRET is set in environment variables
   - Check token expiration settings

### Reset Database
```bash
cd "Knorr_Fsd _UX_Assignment_Task/lab-asset-manager-backend"
mysql -u your_username -p lab_asset_manager < scripts/schema.sql
npm run create-admin
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Setup for Contributors
- Follow the installation instructions above
- Use consistent code formatting
- Write clear, descriptive commit messages
- Update documentation for new features

## License

This project is licensed under the ISC License. See the package.json files for more details.

## Support

For support and questions:
- Create an issue in the repository
- Review existing documentation
- Check troubleshooting section above

---

**Note**: This application is part of the Knorr Full Stack Developer Assignment and demonstrates a complete lab asset management system with modern web technologies.