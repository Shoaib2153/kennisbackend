const express = require("express")
const multer = require("multer")
const fs = require("fs")
const path = require("path")

const { Class9, Class10, Class11, Class12 } = require("../Schema/Content")
const router = express.Router()

const gradeModelMap = {
  '9th Grade': Class9,
  '10th Grade': Class10,
  '11th Grade': Class11,
  '12th Grade': Class12,
};

// Upload setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/"
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true })
    cb(null, uploadPath)
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname)
  },
})

// Configure multer to expect a single file with field name 'file'
const upload = multer({ storage }).single("file")

router.post("/upload-content", (req, res) => {
  // Use upload as middleware directly in the route handler
  upload(req, res, async (err) => {
    if (err) {
      console.error("Multer error:", err)
      return res.status(500).json({ message: "File upload error", error: err.message })
    }

    try {
      console.log("Request body:", req.body)
      console.log("Request file:", req.file)

      if (!req.body.data) {
        return res.status(400).json({ message: "Missing data field" })
      }

      const { subject, classGrade, items } = JSON.parse(req.body.data)

      const processedItems = items.map((item) => {
        const processedItem = {
          ...item,
          adminApproval: false,
        }

        // If it's a notes item and we have an uploaded file
        if (item.type === "notes" && req.file) {
          processedItem.filePath = req.file.path
          processedItem.fileName = req.file.originalname
        }

        // If it's a blog item and description exists
        if (item.type === "blog" && item.description) {
          const blogFileName = `uploads/blog_${Date.now()}.txt`
          fs.writeFileSync(blogFileName, item.description)
          processedItem.blogPath = blogFileName
        }

        return processedItem
      })

      const contentData = {
        subject,
        classGrade,
        items: processedItems,
        adminApproval: false,
      }

      let ContentModel
      switch (classGrade) {
        case "9th Grade":
          ContentModel = Class9
          break
        case "10th Grade":
          ContentModel = Class10
          break
        case "11th Grade":
          ContentModel = Class11
          break
        case "12th Grade":
          ContentModel = Class12
          break
        default:
          return res.status(400).json({ message: "Invalid class grade." })
      }

      const saved = await ContentModel.create(contentData)
      res.status(200).json({ message: "Content saved successfully.", saved })
    } catch (error) {
      console.error("Error in upload-content route:", error)
      res.status(500).json({ message: "Error saving content", error: error.message })
    }
  })
})

router.get('/unapproved-content', async (req, res) => {
  try {
    const [class9, class10, class11, class12] = await Promise.all([
      Class9.find({ adminApproval: false }),
      Class10.find({ adminApproval: false }),
      Class11.find({ adminApproval: false }),
      Class12.find({ adminApproval: false })
    ]);

    const hasData =
      class9.length > 0 ||
      class10.length > 0 ||
      class11.length > 0 ||
      class12.length > 0;

    if (hasData) {
      res.json({
        status: true,
        message: 'data found',
        data: {
          class9,
          class10,
          class11,
          class12
        }
      });
    } else {
      res.json({
        status: false,
        message: 'no unapproved data found',
      });
    }
  } catch (error) {
    console.error('Error fetching unapproved content:', error);
    res.status(500).json({
      status: false,
      message: 'server error',
      error: error.message
    });
  }
});

router.post('/getcontentbyid', async (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ status: false, message: 'ID is required' });
  }

  try {
    const collections = [
      { model: Class9, name: 'class9' },
      { model: Class10, name: 'class10' },
      { model: Class11, name: 'class11' },
      { model: Class12, name: 'class12' },
    ];

    for (let collection of collections) {
      const data = await collection.model.findById(id);
      if (data) {
        return res.status(200).json({
          status: true,
          message: 'Content found',
          class: collection.name,
          data,
        });
      }
    }

    return res.status(404).json({ status: false, message: 'Content not found' });

  } catch (error) {
    console.error('Error in getcontentbyid:', error);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
});

router.post('/approvecontent', async (req, res) => {
  const { id, grade } = req.body.data;

  console.log(req.body)

  if (!id || !grade) {
    return res.json({status:false, message: 'ID and Grade are required.' });
  }

  const Model = gradeModelMap[grade];

  if (!Model) {
    return res.json({status:false, message: 'Invalid grade provided.' });
  }

  try {
    const updatedDoc = await Model.findOneAndUpdate(
      { _id: id, adminApproval: false },
      { adminApproval: true },
      { new: true }
    );

    if (!updatedDoc) {
      return res.json({status:false, message: 'Document not found or already approved.' });
    }

    return res.status(200).json({status:true, message: 'Content approved successfully.', data: updatedDoc });
  } catch (error) {
    console.error('Error approving content:', error);
    return res.json({status:false, message: 'Internal server error.' });
  }
});

router.get('/approvedcontent', async (req, res) => {
  try {
    const [class9Data, class10Data, class11Data, class12Data] = await Promise.all([
      Class9.find({ adminApproval: true }),
      Class10.find({ adminApproval: true }),
      Class11.find({ adminApproval: true }),
      Class12.find({ adminApproval: true }),
    ]);

    const allApprovedContent = [
      ...class9Data,
      ...class10Data,
      ...class11Data,
      ...class12Data,
    ];

    res.status(200).json({
      status: true,
      message: "All approved content fetched successfully",
      data: allApprovedContent,
    });
  } catch (error) {
    console.error('Error fetching approved content:', error);
    res.status(500).json({
      status: false,
      message: 'Server error while fetching approved content',
    });
  }
});




module.exports = router
