
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const crypto = require("crypto");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const studentSchema = new mongoose.Schema(
  {
    studentName: String,
    studentId: { type: String, unique: true },
    email: { type: String, unique: true },
    phone: String,
    dob: Date,
    gender: String,
    department: String,
    course: String,
    year: String,
    password: String,
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

app.get("/", (req, res) => {
  res.json({
    message: "Student registration backend is running",
    health: "http://localhost:5000/api/health",
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "Backend is running" });
});

app.post("/api/register", async (req, res) => {
  try {
    const {
      studentName,
      studentId,
      email,
      phone,
      dob,
      gender,
      department,
      course,
      year,
      password,
      confirmPassword,
    } = req.body;

    if (
      !studentName ||
      !studentId ||
      !email ||
      !phone ||
      !dob ||
      !gender ||
      !department ||
      !course ||
      !year ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    const studentExists = await Student.findOne({
      $or: [{ studentId }, { email: email.toLowerCase() }],
    });

    if (studentExists) {
      return res.status(409).json({
        message: "Student ID or email already exists",
      });
    }

    const student = await Student.create({
      studentName,
      studentId,
      email: email.toLowerCase(),
      phone,
      dob,
      gender,
      department,
      course,
      year,
      password: hashPassword(password),
    });

    res.status(201).json({
      message: "Student registration successful",
      studentId: student.studentId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
    });
  }
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Backend running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });