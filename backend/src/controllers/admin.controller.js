const foodPartnerModel = require("../models/foodpartner.model");
const foodModel = require("../models/food.model");
const { FOOD_PARTNER_STATUS } = require("../../constants/enums");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination } = require("../utils/pagination");

const updatePartnerApprovalStatus = async (partnerId, nextStatus, res) => {
  const existingPartner = await foodPartnerModel
    .findById(partnerId)
    .select("-password");

  if (!existingPartner) {
    throw new ApiError(404, "Food partner not found");
  }

  // Treat legacy documents without a status field as approved
  const currentStatus = existingPartner.status || FOOD_PARTNER_STATUS.APPROVED;
  if (currentStatus === nextStatus) {
    return res.status(200).json({
      success: true,
      message: `Food partner is already ${nextStatus}`,
      foodPartner: existingPartner,
    });
  }

  const updatedPartner = await foodPartnerModel
    .findByIdAndUpdate(
      partnerId,
      { $set: { status: nextStatus } },
      { new: true, runValidators: true }
    )
    .select("-password");

  return res.status(200).json({
    success: true,
    message: `Food partner ${nextStatus} successfully`,
    foodPartner: updatedPartner,
  });
};

// GET /api/admin/dashboard
const getAdminDashboard = asyncHandler(async (req, res) => {
  const [[partnerStats], totalFoodReels] = await Promise.all([
    foodPartnerModel.aggregate([
      {
        $project: {
          effectiveStatus: {
            $ifNull: ["$status", FOOD_PARTNER_STATUS.APPROVED],
          },
        },
      },
      {
        $group: {
          _id: null,
          totalFoodPartners: { $sum: 1 },
          pendingFoodPartners: {
            $sum: {
              $cond: [
                { $eq: ["$effectiveStatus", FOOD_PARTNER_STATUS.PENDING] },
                1,
                0,
              ],
            },
          },
          approvedFoodPartners: {
            $sum: {
              $cond: [
                { $eq: ["$effectiveStatus", FOOD_PARTNER_STATUS.APPROVED] },
                1,
                0,
              ],
            },
          },
          rejectedFoodPartners: {
            $sum: {
              $cond: [
                { $eq: ["$effectiveStatus", FOOD_PARTNER_STATUS.REJECTED] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: { _id: 0 },
      },
    ]),
    foodModel.countDocuments(),
  ]);

  return res.status(200).json({
    success: true,
    message: "Admin dashboard stats retrieved successfully",
    stats: {
      ...(partnerStats || {
        totalFoodPartners: 0,
        pendingFoodPartners: 0,
        approvedFoodPartners: 0,
        rejectedFoodPartners: 0,
      }),
      totalFoodReels,
    },
  });
});

// GET /api/admin/food-partners
const getAllFoodPartners = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status
    ? status === FOOD_PARTNER_STATUS.APPROVED
      ? {
          $or: [
            { status: FOOD_PARTNER_STATUS.APPROVED },
            { status: { $exists: false } },
          ],
        }
      : { status }
    : {};

  const totalItems = await foodPartnerModel.countDocuments(filter);
  const { skip, ...pagination } = getPagination(
    req.query.page,
    req.query.limit,
    totalItems
  );

  const foodPartners = await foodPartnerModel
    .find(filter)
    .select("-password")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pagination.limit)
    .lean();

  return res.status(200).json({
    success: true,
    message: "Food partners fetched successfully",
    foodPartners,
    pagination,
  });
});

// PATCH /api/admin/food-partners/:id/approve
const approveFoodPartner = asyncHandler(async (req, res) => {
  return updatePartnerApprovalStatus(
    req.params.id,
    FOOD_PARTNER_STATUS.APPROVED,
    res
  );
});

// PATCH /api/admin/food-partners/:id/reject
const rejectFoodPartner = asyncHandler(async (req, res) => {
  return updatePartnerApprovalStatus(
    req.params.id,
    FOOD_PARTNER_STATUS.REJECTED,
    res
  );
});

module.exports = {
  getAdminDashboard,
  getAllFoodPartners,
  approveFoodPartner,
  rejectFoodPartner,
};
