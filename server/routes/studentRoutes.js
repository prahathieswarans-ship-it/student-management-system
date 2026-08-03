import express from "express";
import { 
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent

} from "../controllers/studentController.js";

import students from "../models/studentModel.js";

import {validateStudent} from "../middleware/validateStudent.js";

const router = express.Router();

router.get("/students", getAllStudents);

router.get("/students/:studentId",getStudentById);

router.post("/students", validateStudent, createStudent);

router.put("/students/:studentId",updateStudent);


router.delete("/students/:studentId",deleteStudent);

export default router;


