// models/TeacherDetails.js
const mongoose = require('mongoose');

const teacherDetailsSchema = new mongoose.Schema({
  teacherCode: { type: String, required: true, unique: true },
  qualification: String,
  lastDegree: String,
  experience: String,
  expertise: String,
  imagePath: String,
  studentscount:String ,
  rating:Number,
  subject: {
    type: String,
    required: true,
  }
});

module.exports = mongoose.model('TeacherDetails', teacherDetailsSchema);
