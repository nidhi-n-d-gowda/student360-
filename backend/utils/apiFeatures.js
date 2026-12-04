const { DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT } = require('../config/constants');

/**
 * Parses pagination, sorting, and safe regex search parameters from Express req.query.
 */
const parsePaginationAndSort = (query, allowedSortFields = ['createdAt', 'fullName', 'usn']) => {
  const page = Math.max(1, parseInt(query.page, 10) || DEFAULT_PAGE);
  const rawLimit = parseInt(query.limit, 10) || DEFAULT_LIMIT;
  const limit = Math.min(Math.max(1, rawLimit), MAX_LIMIT);
  const skip = (page - 1) * limit;

  let sort = { createdAt: -1 };
  if (query.sort) {
    const isDesc = query.sort.startsWith('-');
    const field = isDesc ? query.sort.slice(1) : query.sort;
    if (allowedSortFields.includes(field)) {
      sort = { [field]: isDesc ? -1 : 1 };
    }
  }

  return { page, limit, skip, sort };
};

/**
 * Builds a consistent paginated JSON payload.
 */
const formatPaginatedResponse = ({ data, totalRecords, page, limit }) => {
  const totalPages = Math.ceil(totalRecords / limit) || 1;
  return {
    success: true,
    data,
    pagination: {
      totalRecords,
      currentPage: page,
      limit,
      totalPages,
    },
  };
};

module.exports = {
  parsePaginationAndSort,
  formatPaginatedResponse,
};
