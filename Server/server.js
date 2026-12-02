import 'dotenv/config'
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import connectDB from './config/mongodb.js';
import { authRouter } from './Routes/authRoutes.js';
connectDB();
const PORT = process.env.PORT;


const app = express();
app.use(cookieParser());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json())

app.get('/login',(req,res) => res.send("Api is working"));
app.use('/api/auth',authRouter);

app.listen(PORT,() => {
    console.log(`Server is listening at PORT: ${PORT}`)
})
