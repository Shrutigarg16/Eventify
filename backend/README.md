# Eventify – Event Ticket Booking System

Eventify is a web-based event ticket booking application that allows users to explore events, book tickets, and manage their bookings. Administrators can create and manage events and update available seats.

## Features

### User
- User registration and login using JWT authentication.
- Browse upcoming events.
- Search and filter events.
- Book tickets by selecting the required quantity.
- View personal bookings.
- Cancel bookings before the event starts.
- Available seats are automatically restored after cancellation.

### Admin
- Create new events with poster images.
- Update and delete events.
- Add seats to existing events.
- Manage event information.

## Technology Stack

**Frontend**
- React
- Vite
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- SQLite
- JWT Authentication
- bcryptjs
- Multer

**Testing**
- Vitest
- Supertest

## Project Structure

```text
Eventify/
├── backend/
│   ├── src/
│   ├── tests/
│   ├── package.json
│   └── eventify.sqlite
├── frontend/
│   ├── src/
│   └── package.json
└── prompts/
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd Eventify
```

### 2. Backend setup

```bash
cd backend
npm install
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Running Tests

From the backend directory:

```bash
npm test
```

## Production Build

From the frontend directory:

```bash
npm run build
```

## Test Results

The backend test suite was executed successfully:

- 3 test files passed.
- 14 tests passed.

The frontend production build completed successfully.

## My AI Usage

AI tools were used as development assistance during this project for:
- Understanding requirements and breaking down the assessment.
- Debugging and resolving implementation issues.
- Reviewing frontend and backend code.
- Improving UI and user experience.
- Understanding testing and documentation requirements.

All implementation and testing decisions were reviewed during development. The project was tested locally.

## Author

Shruti Garg

B.Tech – Information Technology
