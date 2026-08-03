import Student from "../models/studentModel.js";




export const getAllStudents = async (req, res) => {
    
    try {
        const department = req.query.department;
        
        if (department) {
    
            const students = await Student.find({
                department
            });
    
            return res.json(students);
        
        }
        const students = await Student.find();
    
        return res.json(students);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        });
    }

};

export const getStudentById = async (req,res) => {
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
        console.error(error);
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        });
    }
}

export const createStudent = async (req,res) => {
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
    }catch (error){

        console.error(error);
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success:false,
                message:"Invalid Student Data"
            });
        }
        if (error.code === 11000){
            return res.status(409).json({
                success:false,
                message: "Student ID already exists"
            })
        }
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
export const updateStudent = async (req,res) => {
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
        console.error(error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Student Data"
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Student ID already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}

/* export const updateStudent = (req,res) => {
    const {studentId} = req.params;

    const student = students.find(
        s => s.studentId === studentId
    );

    if (!student){
        return res.status(404).json({
            success: false,
            message: "Student not found"
        });
    }

    const {
        name,
        age,
        department
    } = req.body;


    if (!name || !age || !department){
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }
    student.name = name;
    student.age = age;
    student.department = department;
    return res.status(200).json({
        success: true,
        message: "Student updated successfully",
        data: student
    });
}
 */
export const deleteStudent = async (req, res) => {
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
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }
};

/* export const deleteStudent = (req,res) => {
    const studentId = req.params.studentId;

    const index = students.findIndex(
        s => s.studentId === studentId
    );

    if (index === -1){
        return res.status(404).json({
            success:false,
            message : "Student not found"
        });
    }
    
    students.splice(index,1);

    return res.status(200).json({
        success:true,
        message:"Student deleted successfully"
    });
} */