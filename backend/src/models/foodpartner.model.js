const mongoose = require('mongoose');
const { FOOD_PARTNER_STATUS } = require('../../constants/enums');

const foodPartnerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  businessName: {
    type: String,
    trim: true,
    default: "",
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
  status: {
    type: String,
    enum: Object.values(FOOD_PARTNER_STATUS),
    default: FOOD_PARTNER_STATUS.PENDING,
  },
  followersCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  uploadQuota: {
    dayKey: { type: String, default: "" },
    dayCount: { type: Number, default: 0, min: 0 },
    monthKey: { type: String, default: "" },
    monthCount: { type: Number, default: 0, min: 0 },
  },
  isEmailVerified: { type: Boolean },            // preserved for existing login check
  welcomeEmailSent: { type: Boolean, default: false },
},
  {
    timestamps: true,
  });

foodPartnerSchema.index({ status: 1, createdAt: -1 });

const foodPartnerModel = mongoose.model('foodpartner', foodPartnerSchema);

module.exports = foodPartnerModel;
