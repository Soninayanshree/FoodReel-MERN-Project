const mongoose = require('mongoose');
const { FOOD_STATUS } = require('../../constants/enums');

const foodSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    video: {
        type: String,
        required: true
    },
    videoFileId: {
        type: String,
        default: ""
    },
    description: {
        type: String,
        trim: true
    },
    foodPartner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "foodpartner",
        required: true
    },
    likeCount: {
        type: Number,
        default: 0,
        min: 0
    },
    savesCount: {
        type: Number,
        default: 0,
        min: 0
    },
    commentCount: {
        type: Number,
        default: 0,
        min: 0
    },
    status: {
        type: String,
        enum: Object.values(FOOD_STATUS),
        default: FOOD_STATUS.PUBLISHED
    },
    idempotencyKey: {
        type: String,
        sparse: true
    },
},
    {
        timestamps: true
    });
// Ensure idempotency key is unique for each food partner
foodSchema.index(
    { foodPartner: 1, idempotencyKey: 1 },
    { unique: true, sparse: true }
);

const foodModel = mongoose.model('food', foodSchema);

module.exports = foodModel;