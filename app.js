const express = require('express');
const teacherRoutes = require('./Routes/Teacher');
const ContentRoutes = require('./Routes/Content')
const AdminRoute = require('./Routes/Admin')
const cors=require('cors')

const app = express();
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5174,http://localhost:5173").split(",")

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("Blocked origin:", origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use('/uploads', express.static('uploads'));

app.use(express.json()); // for parsing application/json
app.use('/teacher', teacherRoutes); // mount routes
app.use('/Content', ContentRoutes)
app.use('/admin', AdminRoute)

module.exports = app;
