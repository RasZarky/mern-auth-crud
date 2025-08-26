# 🚀 Auth CRUD Project

A Node.js RESTful API for authentication and CRUD operations on posts, built with Express, MongoDB, and Mongoose. Includes user registration, login, password reset, and secure post management.

## ✨ Features
- 🔐 User signup and login with JWT authentication
- 🔑 Password hashing with bcrypt
- 📨 Forgot password and reset functionality
- 📝 CRUD operations for posts (create, read, update, delete)
- 🛡️ Input validation using Joi
- 🦺 Security best practices with Helmet and CORS
- 🍪 Cookie parsing for session management

## 📁 Project Structure
```
index.js
package.json
controllers/
  authController.js
  postController.js
middlewares/
  identification.js
  sendMail.js
  validator.js
models/
  postModel.js
  userModel.js
routers/
  authRouter.js
  postsRouter.js
utils/
  hashing.js
```

## ⚡ Getting Started

### 🛠️ Prerequisites
- Node.js (v14 or higher)
- MongoDB instance (local or cloud)

### 📦 Installation
1. Clone the repository:
   ```sh
   git clone https://github.com/RasZarky/mern-auth-crud
   cd mern-auth-crud project
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Create a `.env` file in the root directory and add the following:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   HMAC_SECRET=your_hmac_secret
   ```

### ▶️ Running the Server
```sh
npm run dev
```
The server will start on the port specified in your `.env` file.

## 📡 API Endpoints

### 🔑 Auth
- `POST /api/auth/signup` — Register a new user
- `POST /api/auth/signin` — Login
- `POST /api/auth/forgot-password` — Request password reset
- `POST /api/auth/verify-forgot-password-code` — Verify reset code and set new password

### 📝 Posts
- `GET /api/posts` — Get paginated posts
- `GET /api/posts/single?_id=POST_ID` — Get a single post
- `POST /api/posts` — Create a post (auth required)
- `PUT /api/posts?_id=POST_ID` — Update a post (auth required, owner only)
- `DELETE /api/posts?_id=POST_ID` — Delete a post (auth required, owner only)

## 📝 License
MIT
