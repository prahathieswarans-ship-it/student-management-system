import express from "express";
import { 
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
} from "../controllers/studentController.js";

import {validateStudent} from "../middleware/validateStudent.js";

import {authMiddleware} from "../middleware/authMiddleware.js";

import {authorizeRoles} from "../middleware/authorizeRoles.js";

const router = express.Router();

router.get("/students",authMiddleware,getAllStudents);

router.get("/students/:studentId",authMiddleware,getStudentById);

router.post("/students",authMiddleware,validateStudent, createStudent);

router.put("/students/:studentId",authMiddleware,validateStudent,updateStudent);


router.delete("/students/:studentId",authMiddleware,authorizeRoles("admin"),deleteStudent);

export default router;


