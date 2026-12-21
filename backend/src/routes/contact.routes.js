const express = require("express");
const contactController = require("../controllers/contact.controller");
const validateRequest = require("../middlewares/validateRequest.middleware");
const { contactEnquirySchema } = require("../validations/request.validation");

const router = express.Router();

/* POST /api/contact */
router.post(
  "/",
  validateRequest(contactEnquirySchema),
  contactController.createContactEnquiry
);

module.exports = router;
