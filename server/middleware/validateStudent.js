export const validateStudent = (req, res, next) => {
    const { studentId, name, age, department } = req.body;

    if (!studentId){
        return res.status(400).json({
            success: false,
            message: "Student ID is required"
        });
    }
    if (!name) {
        return res.status(400).json({
            success: false,
            message: "Student Name is required"
        });
    }
    if (age === undefined) {
        return res.status(400).json({
            success: false,
            message: "Age is required"
        });
    }
    if (!department) {
        return res.status(400).json({
            success: false,
            message: "Department is required"
        });
    }
    next();

}