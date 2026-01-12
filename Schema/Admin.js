const mongoose = require('mongoose');

// Define Admin schema
const AdminSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    short_name: { type: String, required: true },
    password: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  {
    collection: 'Admin',
  }
);

module.exports = mongoose.model('Admin', AdminSchema);