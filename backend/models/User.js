const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String }, // hashed
  googleId: { type: String },
  name: { type: String },
});

module.exports = mongoose.models.User || mongoose.model('User', userSchema); 