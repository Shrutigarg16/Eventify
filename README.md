# Eventify – Event Ticket Booking System

## Project Overview

Eventify is a full-stack event ticket booking application developed as part of the Incubyte assessment. It allows users to discover events, search and filter events, book tickets, cancel bookings, and manage their booking history. It also provides an admin dashboard for managing events and viewing all customer bookings.

## Features

### Customer Features
- User registration and login.
- Browse available events.
- Search and filter events.
- Book tickets for events.
- View personal booking history.
- Cancel existing bookings.
- Automatic seat availability updates.

### Admin Features
- Create new events.
- Update existing events.
- Delete events.
- Add seats to existing events.
- View all customer bookings.

### Security
- JWT-based authentication.
- Role-based access control for customer and admin accounts.
- Customers can access only their own booking history.
- Admin-only operations are protected by backend authorization checks.

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- HTML and CSS

**Backend**
- Node.js
- Express.js
- JavaScript

**Database**
- SQLite

**Authentication**
- JSON Web Tokens (JWT)
- bcryptjs for password hashing

## Project Structure

```text
Eventify/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── routes/
│   ├── tests/
│   ├── scripts/
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── README.md
├── prompts/
│   └── AI_USAGE.md
├── screenshots/
├── README.md
```

## Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Shrutigarg16/Eventify.git
cd Eventify
```

### 2. Backend Setup

Open a terminal in the project root and run:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory using `.env.example` as a reference.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the environment variables:

```env
PORT=5000
JWT_SECRET=your-secure-random-secret
```

Use a strong, private JWT secret. Do not commit your actual `.env` file.

Start the backend:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

### 4. Running Both Applications

Keep both terminal windows running:
- Backend: `http://localhost:5000`
- Frontend: Use the local development URL displayed by Vite.

## Testing

### Backend Tests

Navigate to the backend directory:

```bash
cd backend
npm test
```

**Verified test results:**
- 3 test files passed.
- 14 tests passed.

The tests cover event and booking functionality, including relevant access-control and booking scenarios.

### Frontend Production Build

Navigate to the frontend directory:

```bash
cd frontend
npm run build
```

The production build completed successfully.

### Code Quality Check

Run the frontend lint command:

```bash
npm.cmd run lint
```

The check reported zero errors and one warning concerning a missing `loadEvents` dependency in a React `useEffect`.

## Screenshots

The following screenshots demonstrate the application's interface and functionality.

### 1. Home Page

![Home Page](screenshots/home.png)

### 2. User Authentication

**Login**

![Login](screenshots/Log%20in.png)

**Registration**

![Registration](screenshots/Register.png)

### 3. Events and Filtering

**Upcoming Events**

![Upcoming Events](screenshots/Upcoming%20Event.png)

**City Filter**

![City Filter](screenshots/City.png)

**Event Filter**

![Event Filter](screenshots/Filter.png)

### 4. Booking

**Confirmed Booking**

![Confirmed Booking](screenshots/Confirmed%20booking.png)

**Customer Booking Details (Admin Page)**

![Customer Booking Details](screenshots/Customer%20booking%20deatils%28Admin%20page%29.png)

### 5. Admin Functionality

**Create New Event**

![Admin Create Event](screenshots/Admin-Create%20new%20Event.png)

### 6. Error Handling

![Error Handling](screenshots/Error.png)

## My AI Usage

AI tools were used as supporting resources throughout the development of Eventify.

### How AI Assisted

1. **Requirement Analysis:** Helped break down the assessment requirements into manageable development tasks.
2. **Backend Development:** Assisted with understanding Express routes, controllers, authentication, database operations, and API implementation.
3. **Frontend Development:** Helped troubleshoot React components, state management, page navigation, and UI styling.
4. **Debugging:** Assisted in identifying errors and understanding possible solutions during development.
5. **Testing:** Helped review test scenarios and interpret test results.
6. **Documentation:** Assisted in preparing project documentation and setup instructions.

### My Contribution

I worked through the assessment requirements, made implementation decisions, tested the application, reviewed the suggested changes, and refined the functionality during development. I also performed manual verification of important customer and admin workflows.

### Reflection

AI assistance helped me understand unfamiliar implementation details, troubleshoot issues, and work through development tasks more efficiently. I reviewed and tested suggested changes rather than relying on them without verification.

Additional AI usage documentation is available in the `prompts/AI_USAGE.md` file.

## Future Improvements

- Online payment integration.
- Email notifications for booking confirmations.
- Improved event discovery and recommendations.
- Enhanced responsive design.

## Author

**Shruti Garg**

GitHub: [Shrutigarg16](https://github.com/Shrutigarg16)