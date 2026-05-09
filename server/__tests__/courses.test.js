const request = require("supertest");
const app = require("../app");
const dataStore = require("../store/dataStore");

jest.mock("../store/dataStore");

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const seedCourses = [
  {
    id: "test-id-1",
    title: "Intro to Node.js",
    description: "Learn the basics of Node.js and Express.",
    level: "Beginner",
    tags: ["node", "backend", "express"],
    language: "en",
    duration: 4,
    price: 19.99,
    author: "Codecrafthub",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
  },
  {
    id: "test-id-2",
    title: "Advanced TypeScript",
    description: "Deep dive into TypeScript.",
    level: "Advanced",
    tags: ["typescript", "frontend"],
    language: "en",
    duration: 8,
    price: 49.99,
    author: "Shoaib",
    createdAt: "2024-02-01T00:00:00.000Z",
    updatedAt: "2024-02-01T00:00:00.000Z",
  },
];

function freshSeed() {
  return seedCourses.map((c) => ({ ...c }));
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeAll(() => {
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterAll(() => {
  console.error.mockRestore();
});

beforeEach(() => {
  jest.clearAllMocks();
  dataStore.load.mockResolvedValue(freshSeed());
  dataStore.save.mockResolvedValue(undefined);
});

// ---------------------------------------------------------------------------
// GET /api/courses
// ---------------------------------------------------------------------------

describe("GET /api/courses", () => {
  it("responds 200 with all courses", async () => {
    const res = await request(app).get("/api/courses");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      message: "Courses fetched successfully",
      courses: expect.any(Array),
    });
    expect(res.body.courses).toHaveLength(2);
  });

  it("returns every expected field on each course", async () => {
    const res = await request(app).get("/api/courses");
    const course = res.body.courses[0];

    expect(course).toMatchObject({
      id: expect.any(String),
      title: expect.any(String),
      description: expect.any(String),
      level: expect.any(String),
      tags: expect.any(Array),
      language: expect.any(String),
      duration: expect.any(Number),
      price: expect.any(Number),
      author: expect.any(String),
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  it("returns an empty array when the store has no courses", async () => {
    dataStore.load.mockResolvedValue([]);

    const res = await request(app).get("/api/courses");

    expect(res.status).toBe(200);
    expect(res.body.courses).toEqual([]);
  });

  it("responds 500 when the store throws", async () => {
    dataStore.load.mockRejectedValue(new Error("disk error"));

    const res = await request(app).get("/api/courses");

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Internal Server Error");
  });
});

// ---------------------------------------------------------------------------
// GET /api/courses/:id
// ---------------------------------------------------------------------------

describe("GET /api/courses/:id", () => {
  it("responds 200 with the matching course", async () => {
    const res = await request(app).get("/api/courses/test-id-1");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      message: "Course fetched successfully",
      course: expect.objectContaining({ id: "test-id-1" }),
    });
  });

  it("returns all fields on the course object", async () => {
    const res = await request(app).get("/api/courses/test-id-2");

    expect(res.body.course).toMatchObject({
      id: "test-id-2",
      title: "Advanced TypeScript",
      level: "Advanced",
      price: 49.99,
      author: "Shoaib",
      tags: ["typescript", "frontend"],
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  it("responds 404 for an id that does not exist", async () => {
    const res = await request(app).get("/api/courses/no-such-id");

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({
      success: false,
      message: expect.stringMatching(/not found/i),
    });
  });

  it("responds 500 when the store throws", async () => {
    dataStore.load.mockRejectedValue(new Error("disk error"));

    const res = await request(app).get("/api/courses/test-id-1");

    expect(res.status).toBe(500);
  });
});

// ---------------------------------------------------------------------------
// POST /api/courses
// ---------------------------------------------------------------------------

describe("POST /api/courses", () => {
  it("creates a course with all provided fields and responds 201", async () => {
    const payload = {
      title: "React Mastery",
      description: "Learn React from scratch",
      level: "Intermediate",
      tags: ["react", "frontend"],
      language: "fr",
      duration: 6,
      price: 29.99,
      author: "Shoaib",
    };

    const res = await request(app).post("/api/courses").send(payload);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      success: true,
      message: "Course created successfully",
      newCourse: expect.objectContaining({
        title: "React Mastery",
        description: "Learn React from scratch",
        level: "Intermediate",
        tags: ["react", "frontend"],
        language: "fr",
        duration: 6,
        price: 29.99,
        author: "Shoaib",
      }),
    });
  });

  it("auto-generates a unique id, createdAt, and updatedAt", async () => {
    const res = await request(app).post("/api/courses").send({ title: "New Course" });

    expect(res.body.newCourse.id).toBeDefined();
    expect(res.body.newCourse.createdAt).toBeDefined();
    expect(res.body.newCourse.updatedAt).toBeDefined();
    expect(new Date(res.body.newCourse.createdAt).toString()).not.toBe("Invalid Date");
  });

  it("applies defaults for every optional field when only title is sent", async () => {
    const res = await request(app).post("/api/courses").send({ title: "Minimal Course" });

    expect(res.status).toBe(201);
    expect(res.body.newCourse).toMatchObject({
      description: "",
      level: "Beginner",
      tags: [],
      language: "en",
      duration: 1,
      price: 0,
      author: "Codecrafthub",
    });
  });

  it("accepts price: 0 without treating it as falsy", async () => {
    const res = await request(app).post("/api/courses").send({ title: "Free Course", price: 0 });

    expect(res.status).toBe(201);
    expect(res.body.newCourse.price).toBe(0);
  });

  it("coerces a non-array tags value to an empty array", async () => {
    const res = await request(app)
      .post("/api/courses")
      .send({ title: "Course", tags: "node" });

    expect(res.status).toBe(201);
    expect(res.body.newCourse.tags).toEqual([]);
  });

  it("persists the new course to the data store", async () => {
    await request(app).post("/api/courses").send({ title: "Persisted Course" });

    expect(dataStore.save).toHaveBeenCalledTimes(1);
    const saved = dataStore.save.mock.calls[0][0];
    expect(saved).toHaveLength(3);
    expect(saved.at(-1).title).toBe("Persisted Course");
  });

  it("responds 400 when title is missing", async () => {
    const res = await request(app)
      .post("/api/courses")
      .send({ description: "No title here" });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false, message: expect.any(String) });
    expect(dataStore.save).not.toHaveBeenCalled();
  });

  it("responds 400 for an empty body", async () => {
    const res = await request(app).post("/api/courses").send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("responds 400 when title is an empty string", async () => {
    const res = await request(app).post("/api/courses").send({ title: "" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// PUT /api/courses/:id
// ---------------------------------------------------------------------------

describe("PUT /api/courses/:id", () => {
  it("updates the specified fields and responds 200", async () => {
    const res = await request(app)
      .put("/api/courses/test-id-1")
      .send({ title: "Node.js v2", price: 24.99 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      message: "Course updated successfully",
      course: expect.objectContaining({
        title: "Node.js v2",
        price: 24.99,
      }),
    });
  });

  it("preserves fields that were not included in the update body", async () => {
    const res = await request(app)
      .put("/api/courses/test-id-1")
      .send({ title: "Updated Title" });

    const { course } = res.body;
    expect(course.description).toBe(seedCourses[0].description);
    expect(course.author).toBe(seedCourses[0].author);
    expect(course.level).toBe(seedCourses[0].level);
    expect(course.tags).toEqual(seedCourses[0].tags);
  });

  it("refreshes updatedAt but keeps createdAt unchanged", async () => {
    const res = await request(app)
      .put("/api/courses/test-id-1")
      .send({ title: "Timestamp Test" });

    expect(res.body.course.createdAt).toBe(seedCourses[0].createdAt);
    expect(res.body.course.updatedAt).not.toBe(seedCourses[0].updatedAt);
  });

  it("does not allow overwriting the id via the request body", async () => {
    const res = await request(app)
      .put("/api/courses/test-id-1")
      .send({ id: "hacked-id", title: "Legit Update" });

    expect(res.body.course.id).toBe("test-id-1");
  });

  it("does not allow overwriting createdAt via the request body", async () => {
    const res = await request(app)
      .put("/api/courses/test-id-1")
      .send({ createdAt: "1970-01-01T00:00:00.000Z", title: "Date Attack" });

    expect(res.body.course.createdAt).toBe(seedCourses[0].createdAt);
  });

  it("does not allow overwriting updatedAt via the request body", async () => {
    const res = await request(app)
      .put("/api/courses/test-id-1")
      .send({ updatedAt: "1970-01-01T00:00:00.000Z", title: "Date Attack 2" });

    expect(res.body.course.updatedAt).not.toBe("1970-01-01T00:00:00.000Z");
  });

  it("persists the updated course to the data store", async () => {
    await request(app)
      .put("/api/courses/test-id-1")
      .send({ title: "Saved Title" });

    expect(dataStore.save).toHaveBeenCalledTimes(1);
    const saved = dataStore.save.mock.calls[0][0].find((c) => c.id === "test-id-1");
    expect(saved.title).toBe("Saved Title");
  });

  it("responds 404 for an id that does not exist", async () => {
    const res = await request(app)
      .put("/api/courses/no-such-id")
      .send({ title: "Ghost Update" });

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, message: expect.stringMatching(/not found/i) });
    expect(dataStore.save).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/courses/:id
// ---------------------------------------------------------------------------

describe("DELETE /api/courses/:id", () => {
  it("deletes the course and responds 200", async () => {
    const res = await request(app).delete("/api/courses/test-id-1");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      message: expect.stringMatching(/deleted/i),
    });
  });

  it("removes only the targeted course from the data store", async () => {
    await request(app).delete("/api/courses/test-id-1");

    expect(dataStore.save).toHaveBeenCalledTimes(1);
    const saved = dataStore.save.mock.calls[0][0];
    expect(saved).toHaveLength(1);
    expect(saved.find((c) => c.id === "test-id-1")).toBeUndefined();
    expect(saved.find((c) => c.id === "test-id-2")).toBeDefined();
  });

  it("responds 404 for an id that does not exist", async () => {
    const res = await request(app).delete("/api/courses/no-such-id");

    expect(res.status).toBe(404);
  });

  it("does not call save when the course is not found", async () => {
    await request(app).delete("/api/courses/no-such-id");

    expect(dataStore.save).not.toHaveBeenCalled();
  });

  it("responds 500 when the store throws", async () => {
    dataStore.load.mockRejectedValue(new Error("disk error"));

    const res = await request(app).delete("/api/courses/test-id-1");

    expect(res.status).toBe(500);
  });
});
