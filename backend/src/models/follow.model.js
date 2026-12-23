const mongoose = require('mongoose');

const followSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true,
  },
  foodPartner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'foodpartner',
    required: true,
  },
}, {
  timestamps: true,
});

// Prevent duplicate follows by the same user for the same food partner
followSchema.index(
  { user: 1, foodPartner: 1 },
  { unique: true }
);

// Support fast paginated follower listing for a food partner (newest first)
followSchema.index(
  { foodPartner: 1, createdAt: -1 }
);

const followModel = mongoose.model('follow', followSchema);

module.exports = followModel;
