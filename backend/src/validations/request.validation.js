
const { z } = require("zod");
const { FOOD_STATUS, FOOD_PARTNER_STATUS } = require("../../constants/enums");

const businessNameSchema = z
  .string()
  .trim()
  .min(2, "Restaurant / Cafe Name must be at least 2 characters")
  .max(60, "Restaurant / Cafe Name must be under 60 characters");
const indianMobileSchema = z
  .string()
  .trim()
  .regex(
    /^[6-9]\d{9}$/,
    "Enter a valid 10-digit Indian mobile number starting with 6-9"
  );

// Food Partner registration validation
const registerFoodPartnerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, "Name is required"),
    businessName: businessNameSchema,
    email: z.string().trim().email("Invalid email address"),
    contact: indianMobileSchema,
    address: z.string().trim().min(1, "Address is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  }),
});

// Food Partner login validation
const loginFoodPartnerSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
  }),
});

// Reusable MongoDB Food ID validation
const foodIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid Food ID");

// Food upload validation
const foodUploadSchema = z.object({
  body: z.object({
    name: z.string().refine(
      (value) => value.trim().length > 0,
      "Food name is required"
    ),

    description: z.string().refine(
      (value) => value.trim().length > 0,
      "Food description is required"
    ),

    status: z.enum(Object.values(FOOD_STATUS)).optional(),
  }),
});

// Food listing / pagination / filter query validation
const foodQuerySchema = z.object({
  query: z.object({
    page: z.union([z.string(), z.number()]).optional(),
    limit: z.union([z.string(), z.number()]).optional(),
    q: z.string().trim().optional(),
    search: z.string().trim().optional(),
    status: z.enum(Object.values(FOOD_STATUS)).optional(),
  }),
});

// Generic :id route param validation
const idParamsSchema = z.object({
  params: z.object({
    id: foodIdSchema,
  }),
});

// Food update validation
const foodUpdateSchema = z.object({
  params: z.object({
    id: foodIdSchema,
  }),
  body: z
    .object({
      name: z.string().trim().min(1, "Food name cannot be empty").optional(),
      description: z
        .string()
        .trim()
        .min(1, "Food description cannot be empty")
        .optional(),
      status: z.enum(Object.values(FOOD_STATUS)).optional(),
    })
    .strict()
    .refine(
      (data) =>
        data.name !== undefined ||
        data.description !== undefined ||
        data.status !== undefined,
      "At least one field (name, description, or status) must be provided"
    ),
});

// Food reel status update validation
const foodStatusSchema = z.object({
  params: z.object({
    id: foodIdSchema,
  }),
  body: z.object({
    status: z.enum(Object.values(FOOD_STATUS)),
  }).strict(),
});

// Like and Save validation
const foodIdBodySchema = z.object({
  body: z.object({
    foodId: foodIdSchema,
  }),
});

// Add comment validation
const addCommentSchema = z.object({
  body: z.object({
    foodId: foodIdSchema,

    text: z.string().refine(
      (value) => value.trim().length > 0,
      "Comment cannot be empty"
    ),
  }),
});

// Get comments validation
const foodIdParamsSchema = z.object({
  params: z.object({
    foodId: foodIdSchema,
  }),
});

// Contact enquiry validation
const contactEnquirySchema = z.object({
  body: z.object({
    name: z
      .string({ error: "Name is required" })
      .trim()
      .min(2, "Name must be at least 2 characters"),
    email: z
      .string({ error: "Email is required" })
      .trim()
      .email("Please enter a valid email address"),
    subject: z.enum(["General Enquiry", "Partnership", "Feedback", "Other"], {
      error: "Please select a valid subject",
    }),
    message: z
      .string({ error: "Message is required" })
      .trim()
      .min(10, "Message must be at least 10 characters"),
  }),
});

// User profile update validation
const updateUserProfileSchema = z.object({
  body: z
    .object({
      fullName: z
        .string()
        .trim()
        .min(2, "Full name must be at least 2 characters")
        .max(80, "Full name must be under 80 characters")
        .optional(),
    })
    .strict(),
});

// Food partner profile update validation
const updateFoodPartnerProfileSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(80, "Name must be under 80 characters")
        .optional(),
      businessName: businessNameSchema.optional(),
      contact: z
        .string()
        .trim()
        .min(5, "Contact number must be at least 5 characters")
        .max(20, "Contact number must be under 20 characters")
        .optional(),
      contact: indianMobileSchema.optional(),
      address: z
        .string()
        .trim()
        .min(3, "Address must be at least 3 characters")
        .max(200, "Address must be under 200 characters")
        .optional(),
    })
    .strict(),
});

// OTP verification validation
const verifyOtpSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Invalid email address"),
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "OTP must be a 6-digit number"),
    role: z.enum(["user", "partner"]).default("user"),
  }),
});

// Resend OTP validation
const resendOtpSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Invalid email address"),
    role: z.enum(["user", "partner"]).default("user"),
  }),
});

// Admin Food Partner listing & filter query validation
const adminFoodPartnerQuerySchema = z.object({
  query: z.object({
    page: z.union([z.string(), z.number()]).optional(),
    limit: z.union([z.string(), z.number()]).optional(),
    status: z.enum(Object.values(FOOD_PARTNER_STATUS)).optional(),
  }),
});

// Admin User listing & filter query validation
const adminUserQuerySchema = z.object({
  query: z.object({
    page: z.union([z.string(), z.number()]).optional(),
    limit: z.union([z.string(), z.number()]).optional(),
    q: z.string().trim().optional(),
    search: z.string().trim().optional(),
    isActive: z.enum(["true", "false"]).optional(),
  }),
});

module.exports = {
  registerFoodPartnerSchema,
  loginFoodPartnerSchema,
  verifyOtpSchema,
  resendOtpSchema,
  adminFoodPartnerQuerySchema,
  adminUserQuerySchema,
  foodIdSchema,
  foodUploadSchema,
  foodQuerySchema,
  idParamsSchema,
  foodUpdateSchema,
  foodStatusSchema,
  foodIdBodySchema,
  addCommentSchema,
  foodIdParamsSchema,
  contactEnquirySchema,
  updateUserProfileSchema,
  updateFoodPartnerProfileSchema,
};
