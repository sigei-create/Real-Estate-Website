# 🏡 Real Estate Website

A modern, full-stack real estate platform built with the MERN stack. The application allows users to create accounts, publish property listings, browse available properties, manage their listings, and connect directly with property owners.

**Built with React, Node.js, Express, MongoDB and Cloudinary.**

## ✨ Features

### 🔐 Authentication & User Management
- User registration and login.
- Google authentication.
- Secure password hashing.
- JWT-based authentication using HTTP-only cookies.
- Protected routes for authenticated users.
- Profile management and avatar uploads.

### 🏠 Property Management
- Create and publish property listings.
- Edit and update existing listings.
- Delete property listings.
- Upload multiple property images.
- Upload and display property videos.
- Manage property information, including price, bedrooms, bathrooms, parking and furnishing.

### 🔎 Property Search
- Browse available properties.
- Search properties by location and keywords.
- Filter by rent or sale.
- Filter by price and property features.
- View individual property details.

### 💬 Owner Communication
- Direct WhatsApp contact with property owners.
- Pre-filled property inquiry messages.
- Owner information displayed on property listings.

### 📱 User Experience
- Responsive React interface.
- Mobile-friendly navigation.
- Property image galleries.
- Clean property listing cards.
- Redux Toolkit for application state management.

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| State Management | Redux Toolkit, Redux Persist |
| Media Storage | Cloudinary |
| Routing | React Router |
| Version Control | Git and GitHub |

## 📁 Project Structure

```text
Real-Estate-Website/
│
├── api/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── utilis/
│   ├── utils/
│   ├── .env
│   └── index.js
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── redux/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── package.json
├── package-lock.json
└── README.md
```

## ⚙️ Getting Started

Follow these instructions to run the application locally.

### 1. Clone the repository

```bash
git clone https://github.com/sigei-create/Real-Estate-Website.git
```

### 2. Navigate into the project

```bash
cd Real-Estate-Website
```

### 3. Install backend dependencies

```bash
npm install
```

### 4. Install frontend dependencies

```bash
cd client
npm install
cd ..
```

### 5. Configure environment variables

Create a `.env` file inside the `api` directory.

Add the following variables:

```env
MONGO=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

NODE_ENV=development
PORT=3001
```

**Important:** Never upload your `.env` file or expose your database credentials, API keys or JWT secret publicly.

### 6. Start the backend

From the project root:

```bash
npm run dev
```

### 7. Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local development URL provided by Vite in your browser.

## 🔒 Security

The application incorporates several security measures:

- Password hashing with bcryptjs.
- JWT authentication.
- HTTP-only authentication cookies.
- Protected backend routes.
- Ownership checks for listing modifications.
- Environment variables for sensitive credentials.

## 🎯 Project Goals

This project was developed to demonstrate practical full-stack web development skills, including:

- Building RESTful APIs.
- Designing and managing MongoDB data models.
- Implementing authentication and authorization.
- Integrating third-party cloud services.
- Managing frontend application state.
- Building responsive user interfaces.
- Connecting frontend and backend applications.

## 🚀 Future Improvements

- Complete production deployment.
- Further responsive design improvements.
- Stronger backend validation and security.
- Improved image replacement and media management.
- Additional property discovery features.

## 👨‍💻 Developer

**Wesley Kipkoech Sigei**

Full-Stack Web Developer | React | Node.js | Express | MongoDB

GitHub: [@sigei-create](https://github.com/sigei-create)

LinkedIn: [Wesley Sigei](https://www.linkedin.com/in/wesley-sigei-90b3983ab/)

---

*Built with dedication, continuous learning and a passion for creating practical software solutions.*