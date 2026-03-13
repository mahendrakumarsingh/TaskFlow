const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'Member' },
  status: { type: String, enum: ['active', 'in_meeting', 'offline'], default: 'offline' },
  avatar: { type: String, default: '' },
  language: { type: String, default: 'English (US)' },
  theme: { type: String, enum: ['DEEP_PURPLE', 'SNOW_WHITE', 'MIDNIGHT'], default: 'DEEP_PURPLE' },
  notifications: {
    email: { type: Boolean, default: true },
    desktop: { type: Boolean, default: false },
    taskReminders: { type: Boolean, default: true }
  },
  workspace: {
    allowMemberInvites: { type: Boolean, default: true },
    publicVisibility: { type: Boolean, default: false }
  }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);