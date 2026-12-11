const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

/**
 * Normalize and validate pagination query inputs.
 * Handles invalid, negative, zero, or non-numeric values safely.
 */
const normalizePaginationInputs = (page, limit, maxLimit = MAX_LIMIT) => {
  const parsedPage = Number(page);
  const currentPage =
    Number.isFinite(parsedPage) && parsedPage >= 1
      ? Math.floor(parsedPage)
      : DEFAULT_PAGE;

  const parsedLimit = Number(limit);
  const normalizedLimit =
    Number.isFinite(parsedLimit) && parsedLimit >= 1
      ? Math.min(maxLimit, Math.floor(parsedLimit))
      : DEFAULT_LIMIT;

  const skip = (currentPage - 1) * normalizedLimit;

  return {
    currentPage,
    limit: normalizedLimit,
    skip,
  };
};

/**
 * Calculate full pagination metadata.
 * Accepts either ({ page, limit, totalItems, maxLimit }) or (page, limit, totalItems).
 */
const getPagination = (pageOrOptions, limitArg, totalItemsArg = 0) => {
  const isObject =
    pageOrOptions !== null && typeof pageOrOptions === "object";

  const rawPage = isObject ? pageOrOptions.page : pageOrOptions;
  const rawLimit = isObject ? pageOrOptions.limit : limitArg;
  const rawTotal = isObject ? pageOrOptions.totalItems : totalItemsArg;
  const maxLimit = isObject && pageOrOptions.maxLimit
    ? pageOrOptions.maxLimit
    : MAX_LIMIT;

  const { currentPage, limit, skip } = normalizePaginationInputs(
    rawPage,
    rawLimit,
    maxLimit
  );

  const parsedTotal = Number(rawTotal);
  const totalItems =
    Number.isFinite(parsedTotal) && parsedTotal >= 0
      ? Math.floor(parsedTotal)
      : 0;

  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
  const hasNextPage = currentPage < totalPages;
  const hasPrevPage = currentPage > 1 && totalPages > 0;

  return {
    skip,
    limit,
    totalItems,
    totalPages,
    currentPage,
    hasNextPage,
    hasPrevPage,
  };
};

module.exports = {
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  normalizePaginationInputs,
  getPagination,
};
