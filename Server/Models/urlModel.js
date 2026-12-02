import mongoose from "mongoose";

const urlSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        default:null,
        index:true,
    },
    longUrl:{
        type:String,
        required:true,
    },
    shortUrl:{
        type:String,
        required:true,
        unique:true
    },
    shortCode:{
        type:String,
        required:true,
        unique:true,
    },
    clickCount:{
        type:Number,
        default:0,
        min:0,
    },
},{timestamps:true})

const Url = mongoose.model('Url',urlSchema);

export default Url;