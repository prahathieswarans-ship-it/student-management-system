# CampusDesk — MERN Student Management System

A student directory built with MongoDB, Express, React, and Node.js. The React client uses Vite in development and is built into static assets served by Express for production.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB (local or hosted)

## Run locally

1. Start MongoDB.
2. In `server`, copy `.env.example` to `.env` and set `MONGODB_URI` and a long, unique `JWT_SECRET`.
3. Install server and client dependencies:

   ```sh
   cd server
   npm install
   cd ../client
   npm install
   ```

4. Start the API and React development server in separate terminals:

   ```sh
   cd server
   npm run dev
   ```

   ```sh
   cd client
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173), create an account, and sign in. Vite proxies `/api` requests to Express on port 5000.

For production, build the React client and start Express:

```sh
cd client
npm run build
cd ../server
npm start
```

The production app is served at [http://localhost:5000](http://localhost:5000). Run `npm test` from `server` to build the client and run backend/API tests.

## Student permissions

All signed-in users can view, add, and edit students. Deleting a student is restricted to users with the `admin` role. New registrations receive the `student` role. To grant administrator access, update the role for a trusted account directly in MongoDB after registering:

```javascript
db.users.updateOne(
  { email: "admin@school.edu" },
  { $set: { role: "admin" } }
)
```

Sign out and sign back in after changing the role so the account receives a new token.

## API

All endpoints are served from the same origin as the client.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API and database connection status |
| `POST` | `/api/auth/register` | Public | Create an account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Sign in and receive a bearer token |
| `GET` | `/api/students` | Signed in | List students; optionally filter with `?department=...` |
| `GET` | `/api/students/:studentId` | Signed in | Get a student by student ID |
| `POST` | `/api/students` | Signed in | Add a student (`studentId`, `name`, `age`, `department`) |
| `PUT` | `/api/students/:studentId` | Signed in | Update supplied student fields |
| `DELETE` | `/api/students/:studentId` | Admin | Delete a student |
