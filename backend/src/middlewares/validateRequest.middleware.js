
/**
 * Global reusable validation middleware
 * Validates request data using the provided Zod schema.
 */

function formatIssueMessage(issue) {
  const rawMessage = issue.message || "Invalid value";
  if (
    issue.code === "invalid_type" &&
    (issue.input === undefined || rawMessage.includes("received undefined"))
  ) {
    const fieldName = issue.path?.[issue.path.length - 1];
    if (fieldName) {
      return `${fieldName} is required`;
    }
  }
  return rawMessage;
}

function validateRequest(schema) {
  return (req, res, next) => {
    // Validate request body, params and query
    const result = schema.safeParse({
      body: req.body ?? {},
      params: req.params ?? {},
      query: req.query ?? {},
    });

    // Forward validation errors to global error middleware
    if (!result.success) {
      const error = new Error("Validation failed");

      error.statusCode = 400;

      error.details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: formatIssueMessage(issue),
      }));

      return next(error);
    }

    // Continue if request data is valid
    next();
  };
}

module.exports = validateRequest;
