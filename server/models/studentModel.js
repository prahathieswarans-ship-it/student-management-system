import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
    studentId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        maxlength: 40
    },
    name:{
        type:String,
        required:true,
        trim:true,
        maxlength: 100
    },
    age:{
        type:Number,
        required:true,
        min:1,
        max:120
    },
    department:{
        type:String,
        required:true,
        trim:true,
        maxlength: 100
    }
});

const Student = mongoose.model(
    "Student",
    studentSchema
);
export default Student;
