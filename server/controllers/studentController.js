import Student from "../models/studentModel.js";

export const getAllStudents = async (req, res, next) => {
    try {
        const department = req.query.department;
        const filter = department ? { department } : {};
        const students = await Student.find(filter).sort({ name: 1 });
        return res.status(200).json({ success: true, data: students });
    } catch (error) {
        return next(error);
    }
};

export const getStudentById = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const student = await Student.findOne({studentId});
        if (!student) {
            return res.status(404).json(
                { 
                    success: false,
                    message: "Student not found" 
            });
        }
        return res.status(200).json({
            success:true,
            data:student
        });
    } catch (error) {
        return next(error);
    }
}

export const createStudent = async (req, res, next) => {
    try {
        const {
            studentId,
            name,
            age,
            department
        } = req.body;  // Extract required fields from the request body
        const student = await Student.create({
            studentId,
            name,
            age,
            department
        });
        return res.status(201).json({
            success:true,
            data:student
        });
    } catch (error) {
        return next(error);
    }
};

export const updateStudent = async (req, res, next) => {
    try {
        const {studentId} = req.params;
        
        const {
            name,
            age,
            department
        } = req.body;

        const updateData = {};

        if (name !== undefined) updateData.name = name;
        if (age !== undefined) updateData.age = age;
        if (department !== undefined) updateData.department = department;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update"
            });
        }
        const student = await Student.findOneAndUpdate(
            { studentId },
            { $set: updateData },
            { new: true, runValidators: true }
        );
        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Student updated successfully",
            data: student
        });
    } catch (error) {
        return next(error);
    }
}


export const deleteStudent = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const student = await Student.findOneAndDelete({ studentId });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Student deleted successfully",
            data:student
        });
    } catch (error) {
        return next(error);
    }
};

