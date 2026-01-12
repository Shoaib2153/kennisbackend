const express = require("express")
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const router = express.Router();
const Admin=require('../Schema/Admin')
// JWT secret (store this securely in .env)
const JWT_SECRET = 'your_jwt_secret_key';

// Login Route
router.post('/login', async (req, res) => {
  const { userId, password } = req.body;
    console.log("userId password", userId, password)
  try {
    const user = await Admin.findOne({ username: userId });
    
    console.log("user", user)

    if (!user) {
      return res.status(404).json({status:false, message: 'User not found' });
    }

    const isPasswordCorrect = password=== user.password;

    if (!isPasswordCorrect) {
      return res.status(401).json({ status:false,message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });

    res.json({
        status:true,
      username: user.username,
      shortname:user.short_name,
      loginAt: new Date(),
      token,
    });
  } catch (error) {
    console.log("error", error)
    res.status(500).json({status:false, message: 'Server error', error });
  }
});

module.exports = router;
