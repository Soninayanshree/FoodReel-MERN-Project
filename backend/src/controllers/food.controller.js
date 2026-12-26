const foodModel = require("../models/food.model");
const foodPartnerModel = require("../models/foodpartner.model");
const likeModel = require("../models/likes.model");
const saveModel = require("../models/save.model");
const commentModel = require("../models/comment.model");
const storageService = require("../services/storage.service");
const { FOOD_STATUS, FOOD_PARTNER_STATUS } = require("../../constants/enums");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const {
  normalizePaginationInputs,
  getPagination,
} = require("../utils/pagination");
const { v4: uuid } = require("uuid"); // Generate unique identifiers

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const fetchPaginatedFoods = async (filter, query) => {
  const { currentPage, limit, skip } = normalizePaginationInputs(
    query.page,
    query.limit
  );

  const queryFilter = { ...filter };
  const searchTerm = (query.q || query.search || "").trim();
  if (searchTerm) {
    const regex = new RegExp(escapeRegex(searchTerm), "i");
    const matchingPartnerIds = await foodPartnerModel
      .find({ $or: [{ businessName: regex }, { name: regex }] })
      .distinct("_id");
    const searchOr = [
      { name: regex },
      { description: regex },
      ...(matchingPartnerIds.length > 0
        ? [{ foodPartner: { $in: matchingPartnerIds } }]
        : []),
    ];
    if (queryFilter.$or) {
      queryFilter.$and = [{ $or: queryFilter.$or }, { $or: searchOr }];
      delete queryFilter.$or;
    } else {
      queryFilter.$or = searchOr;
    }
  }

  const [foodItems, totalItems] = await Promise.all([
    foodModel
      .find(queryFilter)
      .populate("foodPartner", "name businessName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    foodModel.countDocuments(queryFilter),
  ]);

  const { totalPages, hasNextPage, hasPrevPage } = getPagination({
    page: currentPage,
    limit,
    totalItems,
  });

  return {
    foodItems,
    pagination: {
      totalItems,
      totalPages,
      currentPage,
      limit,
      hasNextPage,
      hasPrevPage,
    },
  };
};

//create food item
const createFood = asyncHandler(async (req, res) => {
  // Get idempotency key from request header
  const idempotencyKey = req.headers["idempotency-key"];

  // Check if idempotency key is provided
  if (!idempotencyKey) {
    throw new ApiError(400, "Idempotency key is required in the request header");
  }

  // Check if this request was already processed
  const existingFood = await foodModel.findOne({
    foodPartner: req.foodPartner._id,
    idempotencyKey
  });

  if (existingFood) {
    return res.status(200).json({
      message: "Food item already created",
      food: existingFood,
    });
  }

  if (req.foodPartner.isActive === false) {
    throw new ApiError(403, "Your account is deactivated. You cannot upload reels.");
  }

  if (
    req.foodPartner.status &&
    req.foodPartner.status !== FOOD_PARTNER_STATUS.APPROVED
  ) {
    throw new ApiError(
      403,
      "Your food partner account must be approved before uploading reels."
    );
  }
  // Upload file to storage service
  const fileUploadResult = await storageService.uploadFile(
    req.file.buffer,
    uuid()
  );

  // Create a new food item in the database
  const foodItem = await foodModel.create({
    name: req.body.name,
    description: req.body.description,
    video: fileUploadResult.url,
    videoFileId: fileUploadResult.fileId || "",
    status: req.body.status || FOOD_STATUS.PUBLISHED,
    foodPartner: req.foodPartner._id,
    idempotencyKey,
  });

  res.status(201).json({
    message: "Food item created successfully",
    food: foodItem, // Return the created food item
  });
});

//get all public food items (published & featured only, with pagination & search)
const getFoodItems = asyncHandler(async (req, res) => {
  const { status } = req.query;

  if (status === FOOD_STATUS.DRAFT) {
    throw new ApiError(403, "Draft reels are not publicly accessible");
  }

  // Include legacy reels without a status field alongside published/featured reels
  const filter = status
    ? status === FOOD_STATUS.PUBLISHED
      ? {
        $or: [
          { status: FOOD_STATUS.PUBLISHED },
          { status: { $exists: false } },
        ],
      }
      : { status }
    : { status: { $ne: FOOD_STATUS.DRAFT } };

  const result = await fetchPaginatedFoods(filter, req.query);

  res.status(200).json({
    message: "Food items fetched successfully",
    ...result,
  });
});

//get logged-in food partner's own reels (all statuses, with pagination & search)
const getMyReels = asyncHandler(async (req, res) => {
  const filter = {
    foodPartner: req.foodPartner._id,
  };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const result = await fetchPaginatedFoods(filter, req.query);

  res.status(200).json({
    message: "Partner reels fetched successfully",
    ...result,
  });
});

//get single public food reel by ID
const getFoodById = asyncHandler(async (req, res) => {
  const food = await foodModel
    .findById(req.params.id)
    .populate("foodPartner", "name businessName");

  if (!food || food.status === FOOD_STATUS.DRAFT) {
    throw new ApiError(404, "Food item not found");
  }

  res.status(200).json({
    message: "Food item fetched successfully",
    food,
  });
});

//update food reel (owner Food Partner only)
const updateFood = asyncHandler(async (req, res) => {
  const food = await foodModel.findById(req.params.id);

  if (!food) {
    throw new ApiError(404, "Food item not found");
  }

  if (food.foodPartner.toString() !== req.foodPartner._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this reel");
  }

  if (req.body.name !== undefined) food.name = req.body.name;
  if (req.body.description !== undefined) food.description = req.body.description;
  if (req.body.status !== undefined) food.status = req.body.status;

  await food.save();

  res.status(200).json({
    message: "Food item updated successfully",
    food,
  });
});

//update food reel status (owner Food Partner only)
const updateFoodStatus = asyncHandler(async (req, res) => {
  const food = await foodModel.findById(req.params.id);

  if (!food) {
    throw new ApiError(404, "Food item not found");
  }

  // Verify that the logged-in partner owns this reel
  if (food.foodPartner.toString() !== req.foodPartner._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this reel");
  }

  // Update only the reel status
  food.status = req.body.status;

  await food.save();

  res.status(200).json({
    message: "Food reel status updated successfully",
    food,
  });
});

//delete food reel (owner Food Partner only, with cleanup)
const deleteFood = asyncHandler(async (req, res) => {
  const food = await foodModel.findById(req.params.id);

  if (!food) {
    throw new ApiError(404, "Food item not found");
  }

  if (food.foodPartner.toString() !== req.foodPartner._id.toString()) {
    throw new ApiError(403, "You are not authorized to delete this reel");
  }

  await Promise.all([
    likeModel.deleteMany({ food: food._id }),
    saveModel.deleteMany({ food: food._id }),
    commentModel.deleteMany({ food: food._id }),
    storageService.deleteFile(food.videoFileId),
  ]);

  await foodModel.deleteOne({ _id: food._id });

  res.status(200).json({
    message: "Food item deleted successfully",
  });
});

//like food item
const likeFood = asyncHandler(async (req, res) => {
  const { foodId } = req.body;
  const user = req.user;

  // Check if food exists in database
  const food = await foodModel.findById(foodId);

  if (!food) {
    throw new ApiError(404, "Food not found");
  }

  // Check if user has already liked this food
  const isAlreadyLiked = await likeModel.findOne({
    user: user._id,
    food: foodId,
  });

  // If already liked, remove the like
  if (isAlreadyLiked) {
    await likeModel.deleteOne({
      user: user._id,
      food: foodId,
    });

    // Decrease like count
    await foodModel.findByIdAndUpdate(foodId, {
      $inc: { likeCount: -1 },
    });

    return res.status(200).json({
      message: "Food unliked successfully",
      liked: false,
    });
  }

  // Create a new like
  await likeModel.create({
    user: user._id,
    food: foodId,
  });

  // Increase like count
  await foodModel.findByIdAndUpdate(foodId, {
    $inc: { likeCount: 1 },
  });

  return res.status(201).json({
    message: "Food liked successfully",
    liked: true,
  });
});

//save food item
const saveFood = asyncHandler(async (req, res) => {
  const { foodId } = req.body;
  const user = req.user;

  // Check if food exists in database
  const food = await foodModel.findById(foodId);

  if (!food) {
    throw new ApiError(404, "Food not found");
  }

  // Check if user has already saved this food
  const isAlreadySaved = await saveModel.findOne({
    user: user._id,
    food: foodId,
  });

  // If already saved, remove it from saved foods
  if (isAlreadySaved) {
    await saveModel.deleteOne({
      user: user._id,
      food: foodId,
    });

    // Decrease save count
    await foodModel.findByIdAndUpdate(foodId, {
      $inc: { savesCount: -1 },
    });

    return res.status(200).json({
      message: "Food unsaved successfully",
      saved: false,
    });
  }

  // Create a new save
  await saveModel.create({
    user: user._id,
    food: foodId,
  });

  // Increase save count
  await foodModel.findByIdAndUpdate(foodId, {
    $inc: { savesCount: 1 },
  });

  return res.status(201).json({
    message: "Food saved successfully",
    saved: true,
  });
});

//get saved food items
const getSaveFood = asyncHandler(async (req, res) => {
  const user = req.user;
  const savedFoods = await saveModel
    .find({ user: user._id })
    .populate({
      path: "food",
      populate: { path: "foodPartner", select: "name businessName" },
    });

  if (!savedFoods || savedFoods.length === 0) {
    throw new ApiError(404, "No saved foods found");
  }

  res.status(200).json({
    message: "Saved foods retrieve successfully",
    savedFoods
  })

});

module.exports = {
  createFood,
  getFoodItems,
  getMyReels,
  getFoodById,
  updateFood,
  updateFoodStatus,
  deleteFood,
  likeFood,
  saveFood,
  getSaveFood,
};
