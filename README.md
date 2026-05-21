<div align="center">
  <h1>🌟 RateHub</h1>
  <p><strong>A sleek, modern platform to discover, rate, and manage local stores.</strong></p>

  [![Status](https://img.shields.io/badge/Status-Active-success.svg)]()
  [![License](https://img.shields.io/badge/License-MIT-blue.svg)]()
  [![Node.js](https://img.shields.io/badge/Node.js-Backend-green.svg)]()
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-blue.svg)]()
</div>

---

## 📖 About RateHub

**RateHub** is a full-stack, role-based access platform designed to streamline store discovery and ratings. Boasting a modern **Glassmorphism UI**, the platform offers a premium aesthetic and an intuitive user experience for both regular users and system administrators. 

Whether you're exploring the best local businesses, leaving a detailed review, or managing the overall system, RateHub delivers seamless, responsive performance.

## ✨ Key Features

- 🔍 **Discover & Rate:** Easily find local stores and leave your ratings and reviews.
- 🔐 **Role-Based Access Control:** Secure authentication with distinct roles (User, Admin, Store Owner).
- 🎛️ **Admin Dashboard:** A fully interactive system administrator dashboard to manage users, stores, and platform activities.
- 🎨 **Glassmorphism Theme:** A stunning, vibrant, and highly responsive user interface featuring modern design tokens and micro-animations.
- ⚡ **Demo Account Autofill:** Experience the platform seamlessly with one-click demo account access.

## 🛠️ Technology Stack

- **Frontend:** Vanilla HTML, CSS (Glassmorphism), JavaScript
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (with `pg` driver)
- **Authentication:** JWT (JSON Web Tokens) & bcryptjs
- **Deployment:** Vercel (Frontend), Render (Backend)

## 🚀 Getting Started

Follow these steps to set up the project locally.

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [PostgreSQL](https://www.postgresql.org/)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd "Store Rating/store-rating-platform"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy the example environment file and update it with your PostgreSQL credentials and JWT secret.
   ```bash
   cp .env.example .env
   ```

4. **Setup the Database:**
   Initialize the PostgreSQL schema.
   ```bash
   npm run setup
   ```
   *Note: This will execute `psql -f sql/schema.sql`.*

5. **Seed the Database (Optional but recommended):**
   ```bash
   npm run seed
   ```

### Running the Application

Start the development server:
```bash
npm run dev
```
The server will run on the specified port (default is usually 3000). You can access the frontend by navigating to the `public/` directory or setting up a local static server.

## 🌍 Deployment

- **Frontend:** The `vercel.json` file is configured for easy deployment on [Vercel](https://vercel.com).
- **Backend:** Designed to be easily deployed on cloud platforms like [Render](https://render.com). Ensure you map the `FRONTEND_URL` environment variable properly to handle CORS.

---

<div align="center">
  <i>Built with ❤️ for a better rating experience.</i>
</div>
