const express = require('express');
const router = express.Router();
const Teacher = require('../Schema/Teacher');
const TeacherDetails = require('../Schema/TeacherDeatils')
const { body, validationResult } = require('express-validator');
const multer = require("multer");
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // make sure this folder exists or create programmatically
  },
  filename: function (req, file, cb) {
    // unique filename with timestamp + originalname
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });


router.post('/register', async (req, res) => {
  try {
    const { teacherName, teacherCode } = req.body;
    const existing = await Teacher.findOne({ teacherCode });
    if (existing) {
      return res.status(400).json({ message: 'Teacher code already exists' });
    }
    const newTeacher = new Teacher({ teacherName, teacherCode });
    await newTeacher.save();

    res.status(201).json({ message: 'Teacher added successfully', teacher: newTeacher });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


router.post(
  '/join',
  upload.single('TeacherImage'),
  async (req, res) => {
    try {
      const { qualification, lastDegree, experience, expertise, code, studentscount,subject } = req.body;
      const count = Number(studentscount);

      let rating = 1;

      if (count > 100 && count <= 500) {
        rating = 2;
      } else if (count > 500 && count <= 1000) {
        rating = 3;
      } else if (count > 1000 && count <= 1500) {
        rating = 4;
      } else if (count > 1500) {
        rating = 5;
      }

      const teacherExists = await Teacher.findOne({ teacherCode: code });
      if (!teacherExists) {
        return res.json({ status: false, message: 'Teacher code not registered' });
      }

      const existingDetails = await TeacherDetails.findOne({ teacherCode: code });
      if (existingDetails) {
        return res.json({ status: false, message: 'Teacher details already submitted' });
      }

      const imagePath = req.file ? req.file.path : null;

      const newDetails = new TeacherDetails({
        teacherCode: code,
        qualification,
        lastDegree,
        experience,
        expertise,
        imagePath,
        studentscount,
        rating,
        subject
      });

      await newDetails.save();

      res.json({ status: true, message: 'Teacher details saved successfully' });
    } catch (error) {
      res.json({ status: false, message: 'Server error', error: error.message });
    }
  }
);


router.get('/all', async (req, res) => {
  try {
    // Join Teacher with TeacherDetails based on teacherCode
    const teachers = await Teacher.aggregate([
      {
        $lookup: {
          from: 'teacherdetails', // MongoDB collection name (usually lowercase plural)
          localField: 'teacherCode',
          foreignField: 'teacherCode',
          as: 'details',
        },
      },
      {
        $unwind: {
          path: '$details',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          teacherName: 1,
          teacherCode: 1,
          qualification: '$details.qualification',
          lastDegree: '$details.lastDegree',
          experience: '$details.experience',
          expertise: '$details.expertise',
          studentscount: '$details.studentscount',
          subjects:'$details.subject',
          rating: '$details.rating',
          imageUrl: {
            $cond: [
              { $ifNull: ['$details.imagePath', false] },
              { $concat: [req.protocol, '://', req.get('host'), '/', '$details.imagePath'] },
              null,
            ],
          },
        },
      },
    ]);

    res.json({ teachers });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { teacherCode } = req.body;
    if (!teacherCode) {
      return res.status(400).json({ status: false, message: 'Teacher code is required' });
    }
    const teacher = await Teacher.findOne({ teacherCode });
    if (!teacher) {
      return res.status(404).json({ status: false, message: 'Invalid teacher code' });
    }
    return res.status(200).json({
      status: true,
      message: 'Login successful',
      teacherId: teacher._id,
      teacherName: teacher.teacherName,
    });
  } catch (error) {
    return res.status(500).json({ status: false, message: 'Server error', error: error.message });
  }
});

router.post('/CreateProfile', async (req, res) => {
  try {
    const { name, code } = req.body;

    if (!name || !code) {
      return res.json({status:false, message: 'Name and Code are required.' });
    }
    const existingTeacher = await Teacher.findOne({ teacherCode: code });

    if (existingTeacher) {
      return res.json({status:false, message: 'Teacher with this code already exists.' });
    }
    const newTeacher = new Teacher({
      teacherName: name,
      teacherCode: code
    });

    await newTeacher.save();

    res.json({ status: true, message: 'Teacher profile created successfully.', teacher: newTeacher });
  } catch (error) {
    console.error('Error creating teacher profile:', error);
    res.json({ status: false, message: 'Internal server error' });
  }
});

router.get('/allteacher', async (req, res) => {
  try {
    const teachers = await Teacher.find({}, 'teacherName teacherCode createdAt');

    res.status(200).json({
      status: true,
      message: 'data found',
      data: teachers
    });
  } catch (error) {
    console.error('Error fetching teacher data:', error);
    res.status.json({
      status: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
