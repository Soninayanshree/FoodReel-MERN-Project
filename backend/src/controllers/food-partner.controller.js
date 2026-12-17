const foodPartnerModel = require('../models/foodpartner.model');
const foodModel = require('../models/food.model');
const commentModel = require("../models/comment.model");
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getFoodPartnerById = asyncHandler(async (req, res) => {
    const foodPartnerId = req.params.id;
    const foodPartner = await foodPartnerModel.findById(foodPartnerId);

    if (!foodPartner) {
        throw new ApiError(404, "Food partner not found");
    }
    const foodItemsByFoodPartner = await foodModel.find({ foodPartner: foodPartnerId })

    res.status(200).json({
        message: "food partner retrieve successfully",
        foodPartner: {
            _id: foodPartner._id,
            name: foodPartner.name,
            email: foodPartner.email,
            contact: foodPartner.contact,
            address: foodPartner.address,
            foodItems: foodItemsByFoodPartner
        }
    });
});

const getFoodPartnerDashboard = asyncHandler(async (req, res) => {
    const foodPartnerId = req.foodPartner._id;

    const [[dashboardStats], recentReels, partnerFoodIds] = await Promise.all([
        foodModel.aggregate([
            {
                $match: {
                    foodPartner: foodPartnerId
                }
            },
            {
                $group: {
                    _id: null,

                    // Total reels created by this food partner
                    totalReels: { $sum: 1 },

                    // Count reels based on their status
                    publishedReels: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "published"] }, 1, 0]
                        }
                    },
                    featuredReels: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "featured"] }, 1, 0]
                        }
                    },
                    draftReels: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "draft"] }, 1, 0]
                        }
                    },

                    // Calculate total engagement
                    totalLikes: { $sum: "$likeCount" },
                    totalSaves: { $sum: "$savesCount" },
                    totalComments: { $sum: "$commentCount" }
                }
            },
            {
                $project: {
                    _id: 0
                }
            }
        ]),
        foodModel
            .find({ foodPartner: foodPartnerId })
            .sort({ createdAt: -1 })
            .limit(6)
            .lean(),
        foodModel.distinct("_id", {
            foodPartner: foodPartnerId
        })
    ]);

    // Fetch latest 5 comments across all partner reels
    const recentComments = partnerFoodIds.length > 0
        ? await commentModel
            .find({ food: { $in: partnerFoodIds } })
            .populate("user", "fullName")
            .populate("food", "name")
            .sort({ createdAt: -1 })
            .limit(5)
            .lean()
        : [];

    return res.status(200).json({
        success: true,
        message: "Dashboard stats retrieved successfully",
        stats: dashboardStats || {
            totalReels: 0,
            publishedReels: 0,
            featuredReels: 0,
            draftReels: 0,
            totalLikes: 0,
            totalSaves: 0,
            totalComments: 0
        },
        recentReels,
        recentComments
    });
});

module.exports = {
    getFoodPartnerById,
    getFoodPartnerDashboard
}