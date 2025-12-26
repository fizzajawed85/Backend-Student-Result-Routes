const express = require("express");
const fs = require("fs");
const router = express.Router();

const filePath = "results.json"; // JSON file to store student results

// Read existing results
function readResults() {
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, "[]"); // create empty file if not exists
  return JSON.parse(fs.readFileSync(filePath, "utf-8")); // read and parse JSON
}

// Write results to file
function writeResults(results) {
  fs.writeFileSync(filePath, JSON.stringify(results, null, 2)); // save results as JSON
}

// Calculate result based on marks
function calculateResult(name, marks) {
  const subjectMarks = Object.values(marks); // get all marks
  const totalMarks = subjectMarks.reduce((sum, m) => sum + m, 0); // sum of marks
  const percentage = (totalMarks / (subjectMarks.length * 100)) * 100; // calculate percentage

  // Determine grade
  const grade =
    percentage >= 90 ? "A+" :
    percentage >= 80 ? "A" :
    percentage >= 70 ? "B" :
    percentage >= 60 ? "C" :
    percentage >= 50 ? "D" :
    "F";

  const status = percentage >= 40 ? "Pass" : "Fail"; // determine pass/fail

  return {
    studentName: name,
    subjects: marks,
    totalMarks,
    percentage: percentage.toFixed(2), // 2 decimal points
    grade,
    status
  };
}

// CREATE: Add new student result
router.post("/", (req, res) => {
  const { name, marks } = req.body;
  if (!name || !marks || Object.keys(marks).length === 0) {
    return res.status(400).json({ error: "Name and marks are required" }); // validation
  }

  const results = readResults();
  const nextId = results.length > 0 ? results[results.length - 1].id + 1 : 1; // auto-increment ID

  const result = { id: nextId, ...calculateResult(name, marks) };
  results.push(result); // add to results array
  writeResults(results); // save to file

  res.json(result); // send response
});

// READ: Get all results
router.get("/", (req, res) => {
  const results = readResults();
  res.json(results); // return all results
});

// READ: Get single student by ID
router.get("/:id", (req, res) => {
  const results = readResults();
  const student = results.find(r => r.id === parseInt(req.params.id)); // find student
  student
    ? res.json(student)
    : res.status(404).json({ error: "Student not found" }); // handle not found
});

// UPDATE: Update student marks by ID
router.put("/:id", (req, res) => {
  const { marks } = req.body;
  if (!marks || Object.keys(marks).length === 0) {
    return res.status(400).json({ error: "Marks are required for update" }); // validation
  }

  const results = readResults();
  const index = results.findIndex(r => r.id === parseInt(req.params.id)); // find index
  if (index === -1) return res.status(404).json({ error: "Student not found" });

  const updatedResult = { id: results[index].id, ...calculateResult(results[index].studentName, marks) };
  results[index] = updatedResult; // update marks
  writeResults(results); // save to file

  res.json(updatedResult); // send updated result
});

// DELETE: Delete student result by ID
router.delete("/:id", (req, res) => {
  const results = readResults();
  const index = results.findIndex(r => r.id === parseInt(req.params.id)); // find index
  if (index === -1) return res.status(404).json({ error: "Student not found" });

  const deleted = results.splice(index, 1); // remove student
  writeResults(results); // save updated array

  res.json({ message: `Deleted student: ${deleted[0].studentName}` }); // confirm deletion
});

module.exports = router; // export router


