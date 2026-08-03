import express from "express";
import { 
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent

} from "../controllers/studentController.js";

import students from "../models/studentModel.js";

const router = express.Router();

router.get("/students", getAllStudents);

router.get("/students/:studentId",getStudentById);

router.post("/students",createStudent);

router.put("/students/:studentId",updateStudent);


router.delete("/students/:studentId",deleteStudent);

export default router;
