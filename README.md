# Codecrafthub

A full-stack e-learning platform that lets users browse, create, update, and delete courses. The backend exposes a JSON REST API; the frontend (coming soon) will consume it from a React app.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Scripts](#scripts)
- [Author](#author)

---

## Features

- Full CRUD for courses (Create, Read, Update, Delete)
- JSON file-based persistence — no database required to run locally
- Input validation with meaningful error messages
- Protected fields — `id` and `createdAt` cannot be overwritten via API
- Global error handler that returns consistent JSON error shapes
- CORS configured for allowed frontend origins
- 30 automated tests covering happy paths, defaults, edge cases, and error paths

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Runtime    | Node.js 22+                       |
| Framework  | Express 5                         |
| Persistence| JSON file (`server/data/courses.json`) |
| Testing    | Jest + Supertest                  |
| Dev server | Nodemon                           |

---

## Project Structure

```
codecrafthub/
├── client/                     # Frontend (React — coming soon)
└── server/
    ├── __tests__/
    │   └── courses.test.js     # Full test suite (30 tests)
    ├── controllers/
    │   └── course.controllers.js  # Route handler logic
    ├── data/
    │   └── courses.json        # Persisted course records
    ├── models/
    │   └── course.model.js     # JSDoc type definition for Course
    ├── routes/
    │   └── course.routes.js    # Express router
    ├── store/
    │   └── dataStore.js        # File I/O helpers (load / save)
    ├── app.js                  # Express app (no listener — importable for tests)
    ├── server.js               # Entry point — binds app to a port
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher

### Install

```bash
cd server
npm install
```

### Run (development)

```bash
npm run dev
```

The API will be available at `http://localhost:5000`.

> **macOS note:** Port 5000 is reserved by Apple AirPlay. Set `PORT=4000` (or any free port) to avoid the conflict:
> ```bash
> PORT=4000 npm run dev
> ```

### Run (production)

```bash
npm start
```

---

## Environment Variables

| Variable | Default | Description              |
|----------|---------|--------------------------|
| `PORT`   | `5000`  | Port the server listens on |

---

## API Reference

Base URL: `http://localhost:5000/api`

All responses are JSON. Successful responses always include `"success": true`.

---

### Get all courses

```
GET /api/courses
```

**Response `200`**

```json
{
  "success": true,
  "message": "Courses fetched successfully",
  "courses": [
    {
      "id": "abc123",
      "title": "Intro to Node.js",
      "description": "Learn Node.js and Express.",
      "level": "Beginner",
      "tags": ["node", "backend"],
      "language": "en",
      "duration": 4,
      "price": 19.99,
      "author": "Codecrafthub",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### Get a single course

```
GET /api/courses/:id
```

**Response `200`**

```json
{
  "success": true,
  "message": "Course fetched successfully",
  "course": { ...courseObject }
}
```

**Response `404`**

```json
{
  "success": false,
  "message": "course not found"
}
```

---

### Create a course

```
POST /api/courses
Content-Type: application/json
```

**Request body**

| Field         | Type       | Required | Default        |
|---------------|------------|----------|----------------|
| `title`       | `string`   | Yes      | —              |
| `description` | `string`   | No       | `""`           |
| `level`       | `string`   | No       | `"Beginner"`   |
| `tags`        | `string[]` | No       | `[]`           |
| `language`    | `string`   | No       | `"en"`         |
| `duration`    | `number`   | No       | `1`            |
| `price`       | `number`   | No       | `0`            |
| `author`      | `string`   | No       | `"Codecrafthub"` |

**Response `201`**

```json
{
  "success": true,
  "message": "Course created successfully",
  "newCourse": { ...courseObject }
}
```

**Response `400`** — when `title` is missing or empty

```json
{
  "success": false,
  "message": "Please enter valid data"
}
```

---

### Update a course

```
PUT /api/courses/:id
Content-Type: application/json
```

Send only the fields you want to change. The `id` and `createdAt` fields are **protected** — they are silently ignored even if sent in the body. `updatedAt` is always refreshed automatically.

**Request body example**

```json
{
  "title": "Advanced Node.js",
  "price": 39.99
}
```

**Response `200`**

```json
{
  "success": true,
  "message": "Course updated successfully",
  "course": { ...updatedCourseObject }
}
```

**Response `404`**

```json
{
  "success": false,
  "message": "Course not found"
}
```

---

### Delete a course

```
DELETE /api/courses/:id
```

**Response `200`**

```json
{
  "success": true,
  "message": "Course deleted successfully"
}
```

**Response `404`**

```json
{
  "error": "Course not found"
}
```

---

### Error responses

Any unhandled server error returns:

```json
{
  "error": "Internal Server Error"
}
```

---

## Testing

Tests use **Jest** and **Supertest**. The data store is fully mocked — no files are read or written during a test run.

```bash
# Run all tests once
npm test

# Watch mode (re-runs on file save)
npm run test:watch

# With coverage report
npm run test:coverage
```

### Test coverage

| Route                  | Scenarios tested |
|------------------------|-----------------|
| `GET /api/courses`     | All courses, empty store, store error |
| `GET /api/courses/:id` | Found, not found, store error |
| `POST /api/courses`    | Full data, defaults, price 0, bad tags, missing title, empty body, empty string title, persistence |
| `PUT /api/courses/:id` | Partial update, field preservation, timestamp rules, id protection, createdAt protection, updatedAt protection, persistence, not found |
| `DELETE /api/courses/:id` | Success, correct record removed, not found, no save on 404, store error |

**30 tests — 0 failures**

---

## Scripts

| Command               | Description                        |
|-----------------------|------------------------------------|
| `npm start`           | Start the server (production)      |
| `npm run dev`         | Start with Nodemon (auto-restart)  |
| `npm test`            | Run all tests once                 |
| `npm run test:watch`  | Run tests in watch mode            |
| `npm run test:coverage` | Run tests and generate coverage  |

---

## Author

**Mohd Shoaib Ansari**
