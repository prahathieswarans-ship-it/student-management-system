export const validateStudent = (req, res, next) => {
    const fields = ["studentId", "name", "age", "department"];
    const requiredFields = req.method === "POST" ? fields : [];

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({ success: false, message: "A student object is required" });
    }

    for (const field of requiredFields) {
        if (req.body[field] === undefined || req.body[field] === null || req.body[field] === "") {
            return res.status(400).json({ success: false, message: `${field} is required` });
        }
    }

    for (const field of fields) {
        if (req.body[field] === undefined) continue;

        if (field === "age") {
            if (typeof req.body.age !== "number" && typeof req.body.age !== "string") {
                return res.status(400).json({ success: false, message: "Age must be a whole number between 1 and 120" });
            }
            const age = Number(req.body.age);
            if (!Number.isInteger(age) || age < 1 || age > 120) {
                return res.status(400).json({ success: false, message: "Age must be a whole number between 1 and 120" });
            }
            req.body.age = age;
        } else if (typeof req.body[field] !== "string" || !req.body[field].trim()) {
            return res.status(400).json({ success: false, message: `${field} must be a non-empty string` });
        } else {
            req.body[field] = req.body[field].trim();
        }
    }

    next();
}