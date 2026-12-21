const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    subject: {
      type: String,
      enum: ["General Enquiry", "Partnership", "Feedback", "Other"],
      required: true,
      default: "General Enquiry",
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

const contactModel = mongoose.model("contact", contactSchema);

module.exports = contactModel;
