// Configuration file for the application
module.exports = {
  // Database Configuration
  database: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'lab_asset_manager'
  },
  
  // Server Configuration
  server: {
    port: process.env.PORT || 5000
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'ed13d5a0bf11d0b367f01054fe3b158cb82fa0efb728bfba276a5c6a0652eef1e1952c951140a545df5e1b2d50267333254f6407d4c05ecd4e826d78b72c0445',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },
  
  // CORS Configuration
  cors: {
    origin: ['http://localhost:4200', 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }
};
