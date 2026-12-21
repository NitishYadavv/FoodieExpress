# FoodieExpress — Online Food Ordering & Management System

A full-stack food ordering and management application built with React, Node.js, Express, MongoDB, and Docker. FoodieExpress enables customers to explore food items, manage their shopping cart, and place orders, while administrators can monitor orders and manage their delivery status through a dedicated dashboard.

> **Project Status:** Academic full-stack project with Docker-based local deployment. Payment integration, administrator authentication, and public production deployment are not included in the current implementation.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Running with Docker](#running-with-docker)
- [Running Without Docker](#running-without-docker)
- [API Documentation](#api-documentation)
- [Database Design](#database-design)
- [Application Screenshots](#application-screenshots)
- [Verification and Testing](#verification-and-testing)
- [Security Considerations](#security-considerations)
- [Future Enhancements](#future-enhancements)
- [Author](#author)
- [License](#license)

---

## Overview

FoodieExpress is a web-based food ordering platform designed to simplify the process of browsing food items and managing customer orders.

The application provides two primary interfaces:

**Customer Interface**

- Explore available food items and their prices.
- Search food items and filter them by category.
- Add products to a shopping cart and manage quantities.
- Enter customer details and delivery information.
- Place demo orders and receive order confirmation.

**Admin Dashboard**

- View all customer orders.
- Monitor order totals and order statistics.
- View customer details and ordered items.
- Update order statuses.
- Refresh the dashboard to retrieve the latest order information.

The backend handles API requests, validates order information, calculates totals using menu prices, and stores order records in MongoDB.

---

## Key Features

### Customer Application

- Dynamic food menu with categories, descriptions, ratings, and prices.
- Food search and category-based filtering.
- Interactive shopping cart with quantity management.
- Customer information and delivery address submission.
- Order confirmation with a generated order ID.
- Responsive and modern user interface.

### Admin Dashboard

- Centralized customer order management.
- Order statistics grouped by status.
- Detailed order information and itemized pricing.
- Order status management:
  - Pending
  - Preparing
  - Delivered
  - Cancelled
- Manual order refresh.

### Backend and Database

- RESTful API developed using Node.js and Express.js.
- MongoDB integration through Mongoose.
- Automatic initial menu seeding when the food collection is empty.
- Server-side validation of order information.
- Server-side calculation of order totals.
- Persistent storage of customer orders.

### Containerization and Deployment

- Separate frontend and backend Docker containers.
- Docker Compose for multi-container orchestration.
- Nginx for serving the production frontend build.
- Environment-based backend configuration.
- Container logs and service management through Docker Desktop.

---

## Technology Stack

| Component               | Technology                   |
| ----------------------- | ---------------------------- |
| Frontend                | React, Vite, JavaScript, CSS |
| Backend                 | Node.js, Express.js          |
| Database                | MongoDB                      |
| ODM                     | Mongoose                     |
| Web Server              | Nginx                        |
| Containerization        | Docker                       |
| Container Orchestration | Docker Compose               |
| Database Management     | MongoDB Compass              |
| Development Environment | Visual Studio Code           |
| Version Control         | Git and GitHub               |

---

## System Architecture

FoodieExpress follows a client-server architecture with separate frontend and backend services.

```text
                 CUSTOMER / ADMIN
                        |
                        |
                   Web Browser
                        |
                        |
              http://localhost:5173
                        |
                        v
              FRONTEND CONTAINER
                 React + Vite
                     Nginx
                        |
                        |
                  REST API Calls
                        |
                        v
              BACKEND CONTAINER
                Node.js + Express
              localhost:5050
                        |
                        |
                  Mongoose ODM
                        |
                        v
                   MongoDB
               localhost:27017
                        |
                        v
               foodieexpress DB
                  /       \
               foods     orders


          DOCKER COMPOSE
          ----------------
          Manages frontend and backend
          container lifecycle and networking.
```

### Application Workflow

1. The customer opens the FoodieExpress website.
2. The frontend retrieves available food items through the backend API.
3. The customer searches for food, selects items, and manages the shopping cart.
4. The customer enters their name, phone number, and delivery address.
5. The frontend submits the order to the Express backend.
6. The backend validates the order and calculates the total amount using the stored menu prices.
7. The order is saved in MongoDB.
8. The customer receives an order confirmation.
9. The administrator opens the dashboard to view customer orders.
10. The administrator updates the order status, and the changes are persisted in MongoDB.

### Why Docker?

Docker is used to containerize the frontend and backend separately.

This provides:

- Consistent application environments.
- Isolation between frontend and backend dependencies.
- Easier application setup and execution.
- Simplified service management using Docker Compose.
- Better portability across development environments.

MongoDB is configured as an external host service in the current local setup; it is not a third Docker Compose service.

---

## Project Structure

```text
FoodieExpress/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
│
├── docs/
│   └── screenshots/
│       ├── 01-customer-homepage.png
│       ├── 02-food-menu.png
│       ├── 03-shopping-cart.png
│       ├── 04-order-confirmation.png
│       ├── 05-admin-dashboard.png
│       ├── 06-mongodb-orders.png
│       └── 07-docker-deployment.png
│
├── .env.example
├── .gitignore
├── compose.yaml
└── README.md
```

---

## Prerequisites

Install the following before running the project:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js](https://nodejs.org/) and npm (for development without Docker).
- [MongoDB Community Server](https://www.mongodb.com/try/download/community).
- [MongoDB Compass](https://www.mongodb.com/products/tools/compass) (optional).
- Git and Visual Studio Code.

**Important:** The current Docker configuration expects MongoDB to be running on the host machine at port `27017`.

---

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd FoodieExpress
```

Replace the placeholder with your actual GitHub repository URL.

### 2. Configure environment variables

The root `.env.example` provides the configuration template.

Create your local environment file:

```bash
cp .env.example .env
```

Update the MongoDB connection string if necessary.

Example local connection:

```env
MONGODB_URI=mongodb://host.docker.internal:27017/foodieexpress
```

Never commit the actual `.env` file.

---

## Running with Docker

Docker Compose is the recommended way to run the complete application.

### Step 1: Start Docker Desktop

Ensure the Docker Engine is running.

### Step 2: Start MongoDB

Start your local MongoDB Community Server and ensure it listens on port `27017`.

### Step 3: Build and start the containers

From the project root:

```bash
docker compose up --build -d
```

This command builds the frontend and backend images and starts both services in detached mode.

### Step 4: Verify container status

```bash
docker compose ps
```

Both frontend and backend services should be running.

### Step 5: Access the application

| Service              | URL                              |
| -------------------- | -------------------------------- |
| Customer Website     | http://localhost:5173            |
| Admin Dashboard      | http://localhost:5173/admin      |
| Backend Health Check | http://localhost:5050/api/health |
| Food Menu API        | http://localhost:5050/api/menu   |

### Step 6: View container logs

Backend:

```bash
docker compose logs --tail=50 backend
```

Frontend:

```bash
docker compose logs --tail=50 frontend
```

### Step 7: Stop the application

```bash
docker compose down
```

This stops and removes the containers and Compose network. The MongoDB data stored in the host database remains intact.

---

## Running Without Docker

For local development, the frontend and backend can also be executed independently.

### Backend Setup

```bash
cd backend
npm ci
cp .env.example .env
npm run start
```

The backend runs on:

```text
http://localhost:5050
```

Ensure MongoDB is running before starting the backend.

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Vite displays the development URL in the terminal, normally:

```text
http://localhost:5173
```

The frontend currently uses `http://localhost:5050` for backend API requests.

---

## API Documentation

The backend exposes the following REST API endpoints:

| HTTP Method | Endpoint                 | Description                       |
| ----------- | ------------------------ | --------------------------------- |
| GET         | `/api/health`            | Check backend and database health |
| GET         | `/api/menu`              | Retrieve available food items     |
| POST        | `/api/orders`            | Create a customer order           |
| GET         | `/api/orders`            | Retrieve customer orders          |
| PATCH       | `/api/orders/:id/status` | Update an order's status          |

### Example API Workflow

**Retrieve the menu**

```http
GET /api/menu
```

**Create an order**

```http
POST /api/orders
Content-Type: application/json
```

**Retrieve customer orders**

```http
GET /api/orders
```

**Update order status**

```http
PATCH /api/orders/:id/status
Content-Type: application/json
```

The backend is responsible for validating incoming order data and calculating the order total using the menu prices stored in MongoDB.

---

## Database Design

FoodieExpress uses MongoDB as its primary database.

Database name:

```text
foodieexpress
```

### Collections

**1. foods**

Stores food menu information.

Typical fields include:

- Food item identifier.
- Name.
- Category.
- Price.
- Emoji.
- Description.
- Rating.

**2. orders**

Stores customer order information.

Typical fields include:

- Customer name.
- Customer phone number.
- Delivery address.
- Ordered items.
- Total amount.
- Order status.
- Creation and update timestamps.

### Database Management

MongoDB Compass can be used to:

- Connect to the local MongoDB instance.
- Inspect the `foodieexpress` database.
- View documents inside the `foods` and `orders` collections.
- Verify that new orders are saved.
- Monitor changes to order statuses.

---

## Application Screenshots

The following screenshots demonstrate the customer interface, ordering workflow, administration dashboard, database persistence, and Docker deployment.

### 1. Customer Interface

![FoodieExpress Homepage](docs/screenshots/01-customer-homepage.png)

### 2. Food Menu

![Food Menu](docs/screenshots/02-food-menu.png)

### 3. Shopping Cart

![Shopping Cart](docs/screenshots/03-shopping-cart.png)

### 4. Order Confirmation

![Order Confirmation](docs/screenshots/04-order-confirmation.png)

### 5. Admin Dashboard

![Admin Dashboard](docs/screenshots/05-admin-dashboard.png)

### 6. MongoDB Order Persistence

![MongoDB Orders](docs/screenshots/06-mongodb-orders.png)

### 7. Docker Container Deployment

![Docker Deployment](docs/screenshots/07-docker-deployment.png)

---

## Verification and Testing

The following manual checks can be used to verify the application.

- [ ] MongoDB is running and accessible.
- [ ] Docker Desktop is running.
- [ ] Docker Compose builds both application services successfully.
- [ ] Frontend and backend containers are running.
- [ ] Backend health endpoint responds successfully.
- [ ] Food menu loads correctly.
- [ ] Search and category filtering work.
- [ ] Shopping cart quantity controls work.
- [ ] Customer can place a demo order.
- [ ] Order is persisted in MongoDB.
- [ ] New order appears in the admin dashboard.
- [ ] Administrator can update order status.
- [ ] Updated status is reflected in MongoDB.

**Testing note:** The current repository uses manual functional verification. An automated unit and integration testing suite has not yet been implemented.

---

## Security Considerations

- Never commit `.env` files, passwords, API keys, or database credentials.
- Keep `.env.example` files limited to placeholder values.
- Use fictional customer information in public screenshots.
- The current admin dashboard does not implement authentication or role-based authorization.
- The order-management API is intended for local academic demonstration and must not be exposed publicly as a production administration service without appropriate access controls.
- The current frontend uses a local backend API address; public deployment requires configurable API endpoints and appropriate network and CORS configuration.

---

## Future Enhancements

Potential improvements for future versions include:

- Administrator authentication and role-based access control.
- Configurable frontend API base URL.
- Automated unit and integration testing.
- Secure online payment gateway integration.
- Order notifications and real-time status updates.
- Delivery tracking.
- Cloud-based deployment.
- Improved monitoring, logging, and production security.

---

## Author

**Nitish Yadav**

B.Tech – Computer Science and Engineering  
Pandit Deendayal Energy University (PDEU)

**Project:** FoodieExpress — Online Food Ordering & Management System

---

## License

No license has been added to this repository. All rights are reserved by the author unless a license is subsequently included.

For reuse, modification, or redistribution permissions, please contact the author.
