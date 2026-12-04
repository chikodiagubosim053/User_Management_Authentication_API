# User Authentication and Account Management API

## Project Description

This project is a RESTful API built with Node.js, Express.js and MongoDB. It provides user registration, email verification, authentication, password management, profile management and profile image uploads.

The API uses JWT for authentication, bcrypt for password hashing, Joi for request validation, Brevo for sending OTP emails, and Cloudinary for image storage.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Bcrypt
- Joi
- Brevo
- OTP Generator
- Multer
- Cloudinary
- Helmet
- CORS
- Express Rate Limit

## Features

1. User registration.
2. Email verification using a six-digit OTP.
3. Secure password hashing with bcrypt.
4. User login with JWT authentication.
5. Protected routes using authentication middleware.
6. Forgot password functionality.
7. Password reset using email OTP.
8. Change password functionality.
9. Get user profile.
10. Update user profile.
11. Upload profile pictures using Multer and Cloudinary.
12. Replace existing profile pictures.
13. Global error handling.
14. Request rate limiting.

## Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Enter the project directory

```bash
cd User_Account_Management_API
```

### 3. Install dependencies

```bash
npm install
```

### 4. Create your environment file

Create a `.env` file in the root directory.

Add the following environment variables:

```env
PORT=3000
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_email
BREVO_SENDER_NAME=User Authentication API

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Replace the placeholder values with your actual credentials.

### 5. Start the application

For development:

```bash
npm run dev
```

For production:

```bash
npm start
```

The server runs on:

```text
http://localhost:4400
```

## API Endpoints

### Authentication Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/send-otp` | Send email verification OTP |
| POST | `/api/auth/resend-otp` | Re-Send email verification OTP |
| POST | `/api/auth/verify-otp` | Verify email OTP |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/forgot-password` | Request password reset OTP |
| POST | `/api/auth/reset-password` | Reset forgotten password |
| PUT | `/api/auth/change-password` | Change current password |

### User Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/profile` | Get logged-in user's profile |
| PUT | `/api/users/profile` | Update user profile |
| PUT | `/api/users/profile-picture` | Upload or replace profile picture |

## Authentication

Protected routes require a JWT token.

In Postman, select:

Authorization → Bearer Token

Paste the token received after login.

## Image Upload

Profile pictures are uploaded using:

- Multer for handling file uploads.
- Cloudinary for online image storage.

Supported image formats:

- JPEG
- PNG
- WebP

Maximum image size: 5MB.

## Testing

All endpoints can be tested using Postman.

For successful authentication, register a user, verify their email and log in to obtain a JWT token.

Use the token when testing protected endpoints.

## Environment Variables

Never upload your actual `.env` file or expose your API keys and database credentials.

Use `.env.example` to show the required environment variables.

## Author

Backend Development Project.