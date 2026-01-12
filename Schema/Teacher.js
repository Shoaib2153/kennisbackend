const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  teacherName: {
    type: String,
    required: true,
  },
  teacherCode: {
    type: String,
    required: true,
    unique: true,
  },
}, {
  timestamps: true,
  collection:'TeachersCode' 
});

module.exports = mongoose.model('Teacher', teacherSchema);

