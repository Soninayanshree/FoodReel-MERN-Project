const contactModel = require("../models/contact.model");
const asyncHandler = require("../utils/asyncHandler");

// Submit a public contact enquiry
const createContactEnquiry = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  const enquiry = await contactModel.create({
    name,
    email,
    subject,
    message,
  });

  res.status(201).json({
    success: true,
    message: "Thank you for reaching out! We'll get back to you soon.",
    enquiry: {
      _id: enquiry._id,
      name: enquiry.name,
      email: enquiry.email,
      subject: enquiry.subject,
      createdAt: enquiry.createdAt,
    },
  });
});

module.exports = {
  createContactEnquiry,
};
