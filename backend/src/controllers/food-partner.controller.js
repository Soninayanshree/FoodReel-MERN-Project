const mongoose = require('mongoose');
const foodPartnerModel = require('../models/foodpartner.model');
const foodModel = require('../models/food.model');
const followModel = require('../models/follow.model');
const commentModel = require("../models/comment.model");
const { FOOD_STATUS } = require("../../constants/enums");
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination } = require('../utils/pagination');

const MAX_TXN_RETRIES = 3;

// Execute callback inside a MongoDB transaction, retrying duplicate-key / transient write conflicts safely
const runInTransaction = async (work) => {
    for (let attempt = 1; attempt <= MAX_TXN_RETRIES; attempt++) {
        const session = await mongoose.startSession();
        try {
            let result;
            await session.withTransaction(async () => {
                result = await work(session);
            });
            return result;
        } catch (err) {
            const isRetryableConflict =
                err?.code === 11000 ||
                err?.code === 112 ||
                (typeof err?.hasErrorLabel === 'function' && err.hasErrorLabel('TransientTransactionError'));

            if (!isRetryableConflict || attempt === MAX_TXN_RETRIES) {
                throw err;
            }
        } finally {
            await session.endSession();
        }
    }
};

const getFoodPartnerById = asyncHandler(async (req, res) => {
    const foodPartnerId = req.params.id;
    const foodPartner = await foodPartnerModel.findById(foodPartnerId);

    if (!foodPartner) {
        throw new ApiError(404, "Food partner not found");
    }

    const [foodItemsByFoodPartner, existingFollow] = await Promise.all([
        foodModel.find({
            foodPartner: foodPartnerId,
            status: { $in: [FOOD_STATUS.PUBLISHED, FOOD_STATUS.FEATURED] },
        }),
        req.user?._id
            ? followModel.exists({ user: req.user._id, foodPartner: foodPartnerId })
            : null,
    ]);

    res.status(200).json({
        message: "food partner retrieve successfully",
        foodPartner: {
            _id: foodPartner._id,
            name: foodPartner.name,
            businessName: foodPartner.businessName || "",
            email: foodPartner.email,
            contact: foodPartner.contact,
            address: foodPartner.address,
            profileImage: foodPartner.profileImage || "",
            followersCount: foodPartner.followersCount || 0,
            isFollowing: Boolean(existingFollow),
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
        stats: {
            ...(dashboardStats || {
                totalReels: 0,
                publishedReels: 0,
                featuredReels: 0,
                draftReels: 0,
                totalLikes: 0,
                totalSaves: 0,
                totalComments: 0
            }),
            followersCount: req.foodPartner.followersCount || 0,
        },
        recentReels,
        recentComments
    });
});

// Follow a food partner (idempotent PUT, User only)
const followFoodPartner = asyncHandler(async (req, res) => {
    const foodPartnerId = req.params.id;
    const userId = req.user._id;

    const { created, followersCount } = await runInTransaction(async (session) => {
        const foodPartner = await foodPartnerModel.findById(foodPartnerId).session(session);
        if (!foodPartner) {
            throw new ApiError(404, "Food partner not found");
        }
        if (foodPartner.isActive === false) {
            throw new ApiError(403, "Food partner account is deactivated");
        }

        const upsertResult = await followModel.updateOne(
            { user: userId, foodPartner: foodPartnerId },
            { $setOnInsert: { user: userId, foodPartner: foodPartnerId } },
            { upsert: true, session }
        );

        if (upsertResult.upsertedCount === 1) {
            const updatedPartner = await foodPartnerModel.findByIdAndUpdate(
                foodPartnerId,
                { $inc: { followersCount: 1 } },
                { new: true, session }
            );
            return {
                created: true,
                followersCount: updatedPartner ? updatedPartner.followersCount : (foodPartner.followersCount || 0) + 1,
            };
        }

        return {
            created: false,
            followersCount: foodPartner.followersCount || 0,
        };
    });

    return res.status(created ? 201 : 200).json({
        success: true,
        message: created ? "Food partner followed successfully" : "Already following food partner",
        following: true,
        followersCount,
    });
});

// Unfollow a food partner (idempotent DELETE, User only)
const unfollowFoodPartner = asyncHandler(async (req, res) => {
    const foodPartnerId = req.params.id;
    const userId = req.user._id;

    const { removed, followersCount } = await runInTransaction(async (session) => {
        const foodPartner = await foodPartnerModel.findById(foodPartnerId).session(session);
        if (!foodPartner) {
            throw new ApiError(404, "Food partner not found");
        }

        const deletedFollow = await followModel.findOneAndDelete(
            { user: userId, foodPartner: foodPartnerId },
            { session }
        );

        if (deletedFollow) {
            const updatedPartner = await foodPartnerModel.findOneAndUpdate(
                { _id: foodPartnerId, followersCount: { $gt: 0 } },
                { $inc: { followersCount: -1 } },
                { new: true, session }
            );
            return {
                removed: true,
                followersCount: updatedPartner ? updatedPartner.followersCount : 0,
            };
        }

        return {
            removed: false,
            followersCount: foodPartner.followersCount || 0,
        };
    });

    return res.status(200).json({
        success: true,
        message: removed ? "Food partner unfollowed successfully" : "Not following food partner",
        following: false,
        followersCount,
    });
});

// Get paginated followers for authenticated food partner
const getMyFollowers = asyncHandler(async (req, res) => {
    const foodPartnerId = req.foodPartner._id;
    const totalItems = await followModel.countDocuments({ foodPartner: foodPartnerId });
    const { skip, ...pagination } = getPagination(
        req.query.page,
        req.query.limit,
        totalItems
    );

    const followRecords = await followModel
        .find({ foodPartner: foodPartnerId })
        .populate("user", "fullName profileImage")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pagination.limit)
        .lean();

    const followers = followRecords
        .filter((record) => record.user)
        .map((record) => ({
            _id: record.user._id,
            fullName: record.user.fullName,
            profileImage: record.user.profileImage || "",
            followedAt: record.createdAt,
        }));

    return res.status(200).json({
        success: true,
        message: "Followers fetched successfully",
        followers,
        pagination,
    });
});

// Remove a follower from the logged-in food partner's followers list
const removeFollower = asyncHandler(async (req, res) => {
    const foodPartnerId = req.foodPartner._id;
    const followerUserId = req.params.id;

    const { removed, followersCount } = await runInTransaction(async (session) => {
        const foodPartner = await foodPartnerModel.findById(foodPartnerId).session(session);
        if (!foodPartner) {
            throw new ApiError(404, "Food partner not found");
        }

        const deletedFollow = await followModel.findOneAndDelete(
            { user: followerUserId, foodPartner: foodPartnerId },
            { session }
        );

        if (deletedFollow) {
            const updatedPartner = await foodPartnerModel.findOneAndUpdate(
                { _id: foodPartnerId, followersCount: { $gt: 0 } },
                { $inc: { followersCount: -1 } },
                { new: true, session }
            );
            return {
                removed: true,
                followersCount: updatedPartner ? updatedPartner.followersCount : 0,
            };
        }

        return {
            removed: false,
            followersCount: foodPartner.followersCount || 0,
        };
    });

    if (!removed) {
        throw new ApiError(404, "Follower not found");
    }

    return res.status(200).json({
        success: true,
        message: "Follower removed successfully",
        followersCount,
    });
});

module.exports = {
    getFoodPartnerById,
    getFoodPartnerDashboard,
    getMyFollowers,
    removeFollower,
    followFoodPartner,
    unfollowFoodPartner
}