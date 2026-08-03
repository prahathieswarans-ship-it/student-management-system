import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
    studentId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    name:{
        type:String,
        required:true,
        trim:true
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
        trim:true
    }
});

const Student = mongoose.model(
    "Student",
    studentSchema
);
export default Student;
