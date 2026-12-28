# Buyting Backend API

The Buyting backend API with authentication, product management, order processing, and more.

## Features

- User authentication (email/password and Google OAuth)
- Email verification with OTP
- Product management
- Order processing
- RESTful API design
- Swagger API documentation

## API Documentation

Once running, the API documentation is available at:
- Local: http://localhost:8000/api-docs

## Tech Stack

- Node.js with Express
- MongoDB with Mongoose
- JWT authentication
- Email verification with OTP
- Google OAuth integration
- Swagger for API documentation

## Getting Started

### Prerequisites

- Node.js (v16+)
- MongoDB

### Installation

1. Clone the repository:
```bash
git clone https://github.com/hsr108/Buyting.git
cd buyting-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```
Then edit the `.env` file with your actual configuration values.

4. Start the development server:
```bash
npm run dev
```

## API Routes

### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/verify-email` - Verify email with OTP
- `POST /api/v1/auth/resend-otp` - Resend verification OTP
- `POST /api/v1/auth/login` - Login with email/password
- `POST /api/v1/auth/google` - Login/register with Google
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `POST /api/v1/auth/logout` - Logout (requires authentication)

### Other API Routes
- More routes will be added as the application grows

## License

ISC
