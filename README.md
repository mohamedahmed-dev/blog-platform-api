# Blog Platform API

A comprehensive RESTful API for a blogging platform built with Node.js, Express, and MongoDB. Features include user authentication, posts management, nested comments, email notifications, file uploads, and payment integration.

## Features

### Core Features
- **User Authentication** - Sign up, sign in with JWT tokens, password reset
- **Posts Management** - Create, read, update, delete blog posts with drafts and scheduling
- **Comments System** - Nested comments with reply support (up to 3 levels deep)
- **Likes/Reactions** - Like and unlike posts and comments
- **Follow System** - Follow and unfollow other users
- **Bookmarks** - Save favorite posts for later
- **Notifications** - In-app notifications for interactions
- **Search** - Full-text search for posts and user search

### Advanced Features
- **Email Integration** - Nodemailer with HTML templates (Welcome, Password Reset, Comment/Reply notifications)
- **File Uploads** - Multer + ImageKit for profile pictures and post images
- **Payment Gateway** - Kashier integration for donations
- **Security** - Rate limiting, input validation, XSS protection, password hashing
- **Logging** - Winston + Morgan for comprehensive logging
- **API Versioning** - `/api/v1` endpoints with backward compatibility

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn
- Gmail account (for email features)
- ImageKit account (for file uploads)
- Kashier account (for donations)

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd blog-platform-api
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```env
# Server
PORT=3000

# Database
MONGO_URI=mongodb://localhost:27017
DB_NAME=blog-platform

# JWT
JWT_SECRET=your_secure_random_jwt_secret_key_here

# Email (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
EMAIL_FROM=your-email@gmail.com

# Frontend URL (Optional - for email links to frontend)
FRONTEND_URL=http://localhost:3000

# ImageKit (Optional - for file uploads)
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id

# Kashier Payment Gateway (Optional)
KASHIER_URL=https://api.kashier.io
KASHIER_API_KEY=your_kashier_api_key
KASHIER_SECRET_KEY=your_kashier_secret_key
KASHIER_MERCHANT_ID=your_merchant_id
WEBHOOK_URL=http://localhost:3000/donation/webhook
TEST_MODE=true
```

### 4. Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas connection string in MONGO_URI
```

### 5. Run the server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start at `http://localhost:3000`

## API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

Legacy routes (without `/api/v1` prefix) are also supported for backward compatibility.

### Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### API Endpoints

#### Users
- `POST /users/sign-up` - Register a new user
- `POST /users/sign-in` - Login and get JWT token
- `GET /users` - Get all users (with pagination)
- `GET /users/search` - Search users by name, username, or email
- `GET /users/:id` - Get user by ID
- `PATCH /users/:id` - Update user profile (authenticated)
- `DELETE /users/:id` - Delete user (authenticated)
- `POST /users/change-password` - Change password (authenticated)
- `POST /users/forgot-password` - Request password reset
- `POST /users/reset-password` - Reset password with token

#### Posts
- `GET /posts` - Get all posts (with filters and pagination)
- `GET /posts/search` - Search posts by title/content
- `GET /posts/:id` - Get post by ID
- `POST /posts` - Create a new post (authenticated)
- `PATCH /posts/:id` - Update a post (authenticated)
- `DELETE /posts/:id` - Delete a post (authenticated)
- `POST /posts/:id/schedule` - Schedule a post for future publication (authenticated)

#### Comments
- `GET /comments` - Get all comments
- `GET /comments/post/:postId` - Get comments for a specific post
- `GET /comments/:id` - Get comment by ID
- `POST /comments` - Create a comment (authenticated)
- `PATCH /comments/:id` - Update a comment (authenticated)
- `DELETE /comments/:id` - Delete a comment (authenticated)

**Note:** Comments support nesting up to 3 levels. Use `parentCommentId` to reply to a comment.

#### Likes
- `POST /likes` - Toggle like on a post or comment (authenticated)
- `GET /likes/count` - Get like count for a post or comment (with query params)
- `GET /likes/check` - Check if user liked a post or comment (authenticated, with query params)
- `GET /users/:userId/likes` - Get all likes by a user (authenticated)

#### Follows
- `POST /users/:userId/follow` - Follow a user (authenticated)
- `DELETE /users/:userId/follow` - Unfollow a user (authenticated)
- `GET /users/:userId/followers` - Get user's followers
- `GET /users/:userId/following` - Get users that a user follows

#### Bookmarks
- `POST /posts/:postId/bookmark` - Bookmark a post (authenticated)
- `DELETE /posts/:postId/bookmark` - Remove bookmark (authenticated)
- `GET /bookmarks` - Get all bookmarks for authenticated user

#### Notifications
- `GET /notifications` - Get all notifications for authenticated user
- `GET /notifications/unread-count` - Get count of unread notifications (authenticated)
- `PATCH /notifications/:notificationId/read` - Mark notification as read (authenticated)
- `PATCH /notifications/read-all` - Mark all notifications as read (authenticated)
- `DELETE /notifications/:notificationId` - Delete notification (authenticated)

#### Donations
- `POST /donation/donate` - Create a donation payment
- `POST /donation/webhook` - Kashier webhook endpoint (do not call manually)

### Request Examples

#### Sign Up
```bash
curl -X POST http://localhost:3000/api/v1/users/sign-up \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "username": "johndoe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "repeatPassword": "SecurePass123",
    "age": 25,
    "bio": "Software developer"
  }'
```

#### Sign In
```bash
curl -X POST http://localhost:3000/api/v1/users/sign-in \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

#### Create Post
```bash
curl -X POST http://localhost:3000/api/v1/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "My First Post",
    "content": "<p>This is my first blog post!</p>",
    "author": "johndoe",
    "tags": ["introduction", "hello"],
    "status": "published"
  }'
```

#### Create Comment
```bash
curl -X POST http://localhost:3000/api/v1/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "content": "Great post!",
    "postId": "POST_ID_HERE"
  }'
```

## Security Features

### Rate Limiting
- **General API**: 100 requests per 15 minutes
- **Authentication endpoints**: 5 requests per 15 minutes
- **Sign up**: 5 requests per hour
- **Password reset**: 3 requests per hour
- **File uploads**: 10 requests per hour

### Input Validation
- All requests validated using Joi schemas
- XSS protection with HTML sanitization for post content and comments
- Password strength requirements enforced

### Password Security
- Passwords hashed using bcrypt
- Password reset tokens expire after 15 minutes
- Tokens are hashed before storage in database

## Email Features

The system sends automated emails for:
1. **Welcome Email** - Sent upon successful registration
2. **Password Reset** - Contains secure reset link
3. **Password Reset Confirmation** - Confirms successful password change
4. **Comment Notification** - Notifies post author of new comments
5. **Reply Notification** - Notifies comment author of replies

All emails use professional HTML templates located in `templates/emails/`.

### Gmail Setup
1. Enable 2-Factor Authentication on your Google Account
2. Generate an App Password:
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - App Passwords → Select Mail and Windows Computer
   - Copy the 16-character password
3. Use this password in `.env` as `SMTP_PASS`

## File Upload Features

Users can upload:
- **Profile pictures** - Stored in ImageKit cloud storage
- **Post images** - Attached to blog posts

Features:
- File type validation (images only)
- File size limits (2MB for profiles, 5MB for posts)
- Automatic image optimization via ImageKit
- CDN delivery for fast loading

## Testing

The project includes comprehensive test files:

```bash
# Test all APIs
node test-all-apis.js

# Test email functionality
node test-email.js

# Test comment and reply email notifications
node test-comment-email.js

# Test email flow (signup, password reset)
node test-email-flow.js

# Test comments and replies
node test-comments-replies.js
```

**Note:** Update the test files with your email addresses and credentials before running.

## Database Schema

### Users
- name, username (unique), email (unique), password (hashed)
- age, bio, profilePicture, role
- passwordResetToken, passwordResetExpires
- Indexed on: email, username

### Posts
- title, content (HTML sanitized), author, tags[]
- status (draft/scheduled/published), scheduledFor
- views, createdAt, updatedAt
- Indexed on: author, status, createdAt, tags

### Comments
- content (HTML sanitized), author, postId
- parentCommentId (for nested replies), depth (max 3)
- createdAt, updatedAt
- Indexed on: postId, author, parentCommentId

### Likes
- targetId, targetType (Post/Comment), userId
- Indexed on: targetId, userId

### Follows
- followerId, followingId
- Indexed on: followerId, followingId

### Bookmarks
- userId, postId
- Indexed on: userId, postId

### Notifications
- userId, type, message, relatedId, isRead
- Indexed on: userId, isRead

### Donations
- userId, amount, currency, status
- kashierOrderId, kashierResponse

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens), bcrypt
- **Email**: Nodemailer (Gmail SMTP)
- **File Storage**: Multer, ImageKit
- **Validation**: Joi
- **Logging**: Winston, Morgan
- **Security**: express-rate-limit, sanitize-html
- **Payment**: Kashier Payment Gateway
- **Utilities**: crypto, underscore, query-string

## Project Structure

```
blog-platform-api/
├── config/
│   └── logger.js              # Winston logger configuration
├── controllers/               # Request handlers
│   ├── users.js
│   ├── posts.js
│   ├── comments.js
│   ├── likes.js
│   ├── follows.js
│   ├── bookmarks.js
│   ├── notifications.js
│   └── donations.js
├── middlewares/              # Custom middleware
│   ├── authenticate.js       # JWT authentication
│   ├── errorHandler.js       # Global error handler
│   ├── rateLimiter.js       # Rate limiting
│   ├── restrictTo.js        # Role-based access
│   ├── upload.js            # File upload handling
│   └── validate.js          # Request validation
├── models/                   # Mongoose schemas
│   ├── users.js
│   ├── posts.js
│   ├── comments.js
│   ├── likes.js
│   ├── follows.js
│   ├── bookmarks.js
│   ├── notifications.js
│   └── donations.js
├── routers/                  # Express routes
│   └── v1/                  # API v1 routes
│       ├── users.js
│       ├── posts.js
│       ├── comments.js
│       ├── likes.js
│       ├── follows.js
│       ├── bookmarks.js
│       ├── notifications.js
│       └── donation.js
├── schemas/                  # Joi validation schemas
│   ├── users/
│   ├── posts/
│   ├── comments/
│   ├── likes/
│   ├── follows/
│   ├── bookmarks/
│   └── notifications/
├── services/                 # Business logic
│   ├── users.js
│   ├── posts.js
│   ├── comments.js
│   ├── email.js
│   ├── imageKit.js
│   ├── likes.js
│   ├── follows.js
│   ├── bookmarks.js
│   ├── notifications.js
│   └── donations.js
├── templates/
│   └── emails/              # HTML email templates
│       ├── welcome.html
│       ├── passwordReset.html
│       ├── passwordResetConfirmation.html
│       ├── commentNotification.html
│       └── replyNotification.html
├── utils/
│   └── APIError.js          # Custom error class
├── logs/                     # Application logs
├── postman/                  # Postman collection
│   ├── blog-platform-api.postman_collection.json
│   └── blog-platform-api.postman_environment.json
├── .env                      # Environment variables (create from template)
├── .gitignore
├── index.js                  # Express app entry point
├── package.json
└── README.md
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| PORT | Server port number | No (default: 3000) |
| MONGO_URI | MongoDB connection URI | Yes |
| DB_NAME | MongoDB database name | Yes |
| JWT_SECRET | Secret key for JWT signing | Yes |
| SMTP_HOST | SMTP server host | Yes |
| SMTP_PORT | SMTP server port | Yes |
| SMTP_USER | SMTP username | Yes |
| SMTP_PASS | SMTP password/app password | Yes |
| EMAIL_FROM | From email address | Yes |
| FRONTEND_URL | Frontend URL for email links | No |
| IMAGEKIT_PUBLIC_KEY | ImageKit public key | No |
| IMAGEKIT_PRIVATE_KEY | ImageKit private key | No |
| IMAGEKIT_URL_ENDPOINT | ImageKit URL endpoint | No |
| KASHIER_URL | Kashier API URL | No |
| KASHIER_API_KEY | Kashier API key | No |
| KASHIER_SECRET_KEY | Kashier secret key | No |
| KASHIER_MERCHANT_ID | Kashier merchant ID | No |
| WEBHOOK_URL | Webhook URL for payments | No |
| TEST_MODE | Enable Kashier test mode | No |

## Scripts

```json
{
  "start": "node index.js",
  "dev": "nodemon index.js"
}
```

## Error Handling

The API uses centralized error handling with consistent responses:

```json
{
  "status": "error",
  "message": "Error description",
  "stack": "Stack trace (only in development)"
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Logging

Application logs are stored in `logs/`:
- `error.log` - Error level logs
- `combined.log` - All logs

Console logging is enabled for development.

## Postman Collection

Import the Postman collection from `postman/` directory:
- `blog-platform-api.postman_collection.json` - All API endpoints
- `blog-platform-api.postman_environment.json` - Environment variables

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Author

Mohamed Ahmed

## Support

For issues and questions, please open an issue in the GitHub repository.

## Acknowledgments

- Express.js for the web framework
- MongoDB for the database
- Nodemailer for email service
- ImageKit for image optimization
- Kashier for payment integration
