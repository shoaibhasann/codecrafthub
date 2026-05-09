const dataStore = require("../store/dataStore.js");

// Simple id generator (not cryptographically strong, just for demo)

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Helper: ensure data exists
async function ensureData() {
  const data = await dataStore.load();
  if (!Array.isArray(data)) {
    await dataStore.save([]);
    return [];
  }
  return data;
}

async function getAllCourses(req, res, next) {
  try {
    const courses = await dataStore.load();

    res.status(200).json({
      success: true,
      message: "Courses fetched successfully",
      courses,
    });
  } catch (error) {
    next(error);
  }
}

async function getCourse(req, res, next) {
  try {
    const id = req.params.id;
    const courses = await dataStore.load();

    const course = courses.find((c) => c.id === id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "course not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Course fetched successfully",
      course,
    });
  } catch (error) {
    next(error);
  }
}

async function createCourse(req, res, next) {
  try {
    const payload = req.body;

    if (!payload || !payload.title) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid data",
      });
    }

    const newCourse = {
      id: generateId(),
      title: payload.title,
      description: payload.description || "",
      level: payload.level || "Beginner",
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      language: payload.language || "en",
      duration: payload.duration || 1,
      price: payload.price ?? 0,
      author: payload.author || "Codecrafthub",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const courses = await ensureData();
    courses.push(newCourse);

    await dataStore.save(courses);

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      newCourse,
    });
  } catch (error) {
    next(error);
  }
}

async function updateCourse(req, res, next) {
  try {
    const id = req.params.id;
    const payload = req.body;

    const courses = await ensureData();
    const idx = courses.findIndex((c) => c.id === id);

    if (idx === -1) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const course = courses[idx];
    const { id: _id, createdAt: _ca, updatedAt: _ua, ...safePayload } = payload;

    Object.assign(course, safePayload);
    course.updatedAt = new Date().toISOString();

    await dataStore.save(courses);
    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      course,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteCourse(req, res, next) {
  try {
    const id = req.params.id;
    const courses = await ensureData();
    const newCourses = courses.filter((c) => c.id !== id);

    if (newCourses.length === courses.length) {
      return res.status(404).json({
        error: "Course not found",
      });
    }

    await dataStore.save(newCourses);
    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
};
