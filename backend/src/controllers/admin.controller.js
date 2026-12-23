const userModel = require("../models/user.model");
const foodPartnerModel = require("../models/foodpartner.model");
const foodModel = require("../models/food.model");
const { ROLES, FOOD_PARTNER_STATUS } = require("../../constants/enums");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination } = require("../utils/pagination");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const updateAccountActiveStatus = async ({
  model,
  id,
  nextIsActive,
  entityLabel,
  responseKey,
  req,
  res,
  protectAdmin = false,
}) => {
  if (protectAdmin && String(id) === String(req.admin._id)) {
    throw new ApiError(403, "You cannot modify your own admin account");
  }

  const existingAccount = await model.findById(id).select("-password");
  if (!existingAccount) {
    throw new ApiError(404, `${entityLabel} not found`);
  }

  if (protectAdmin && existingAccount.role === ROLES.ADMIN) {
    throw new ApiError(403, "Cannot modify admin accounts");
  }

  // Treat legacy documents without isActive as active
  const currentlyActive = existingAccount.isActive !== false;
  if (currentlyActive === nextIsActive) {
    return res.status(200).json({
      success: true,
      message: `${entityLabel} is already ${nextIsActive ? "active" : "deactivated"}`,
      [responseKey]: existingAccount,
    });
  }

  const updatedAccount = await model
    .findByIdAndUpdate(
      id,
      { $set: { isActive: nextIsActive } },
      { new: true, runValidators: true }
    )
    .select("-password");

  return res.status(200).json({
    success: true,
    message: `${entityLabel} ${nextIsActive ? "activated" : "deactivated"} successfully`,
    [responseKey]: updatedAccount,
  });
};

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
  const [[partnerStats], [userStats], totalFoodReels] = await Promise.all([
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
    userModel.aggregate([
      {
        $match: {
          $or: [{ role: ROLES.USER }, { role: { $exists: false } }],
        },
      },
      {
        $project: {
          effectiveIsActive: {
            $ifNull: ["$isActive", true],
          },
        },
      },
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: {
            $sum: {
              $cond: [{ $eq: ["$effectiveIsActive", true] }, 1, 0],
            },
          },
          deactivatedUsers: {
            $sum: {
              $cond: [{ $eq: ["$effectiveIsActive", false] }, 1, 0],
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
      ...(userStats || {
        totalUsers: 0,
        activeUsers: 0,
        deactivatedUsers: 0,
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

// GET /api/admin/users
const getAllUsers = asyncHandler(async (req, res) => {
  const andConditions = [
    { $or: [{ role: ROLES.USER }, { role: { $exists: false } }] },
  ];

  if (req.query.isActive === "true") {
    andConditions.push({
      $or: [{ isActive: true }, { isActive: { $exists: false } }],
    });
  } else if (req.query.isActive === "false") {
    andConditions.push({ isActive: false });
  }

  const searchTerm = (req.query.q || req.query.search || "").trim();
  if (searchTerm) {
    const regex = new RegExp(escapeRegex(searchTerm), "i");
    andConditions.push({
      $or: [{ fullName: regex }, { email: regex }],
    });
  }

  const filter = andConditions.length === 1 ? andConditions[0] : { $and: andConditions };
  const totalItems = await userModel.countDocuments(filter);
  const { skip, ...pagination } = getPagination(
    req.query.page,
    req.query.limit,
    totalItems
  );

  const users = await userModel
    .find(filter)
    .select("-password")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pagination.limit)
    .lean();

  return res.status(200).json({
    success: true,
    message: "Users fetched successfully",
    users,
    pagination,
  });
});

// PATCH /api/admin/users/:id/activate
const activateUser = asyncHandler(async (req, res) => {
  return updateAccountActiveStatus({
    model: userModel,
    id: req.params.id,
    nextIsActive: true,
    entityLabel: "User",
    responseKey: "user",
    req,
    res,
    protectAdmin: true,
  });
});

// PATCH /api/admin/users/:id/deactivate
const deactivateUser = asyncHandler(async (req, res) => {
  return updateAccountActiveStatus({
    model: userModel,
    id: req.params.id,
    nextIsActive: false,
    entityLabel: "User",
    responseKey: "user",
    req,
    res,
    protectAdmin: true,
  });
});

// PATCH /api/admin/food-partners/:id/activate
const activateFoodPartner = asyncHandler(async (req, res) => {
  return updateAccountActiveStatus({
    model: foodPartnerModel,
    id: req.params.id,
    nextIsActive: true,
    entityLabel: "Food partner",
    responseKey: "foodPartner",
    req,
    res,
  });
});

// PATCH /api/admin/food-partners/:id/deactivate
const deactivateFoodPartner = asyncHandler(async (req, res) => {
  return updateAccountActiveStatus({
    model: foodPartnerModel,
    id: req.params.id,
    nextIsActive: false,
    entityLabel: "Food partner",
    responseKey: "foodPartner",
    req,
    res,
  });
});

module.exports = {
  getAdminDashboard,
  getAllUsers,
  activateUser,
  deactivateUser,
  getAllFoodPartners,
  approveFoodPartner,
  rejectFoodPartner,
  activateFoodPartner,
  deactivateFoodPartner,
};
