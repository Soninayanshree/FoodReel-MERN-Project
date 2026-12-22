const mongoose = require('mongoose');

const foodPartnerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  contact: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
  },
  profileImage: {
    type: String,
    default: "",
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  followersCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  isEmailVerified: { type: Boolean },            // preserved for existing login check
  welcomeEmailSent: { type: Boolean, default: false },
},
  {
    timestamps: true,
  });

const foodPartnerModel = mongoose.model('foodpartner', foodPartnerSchema);

module.exports = foodPartnerModel;
