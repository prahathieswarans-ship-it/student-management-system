import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    email:{
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    password:{
        type: String,
        required: true
    },
    role:{
        type: String,
        enum: ["admin", "student"],
        default: "student"
    }
});

export default mongoose.model(
    'User', 
    userSchema
);
