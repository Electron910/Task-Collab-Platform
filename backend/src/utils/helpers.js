function getPaginationParams(query) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function buildPaginationResponse(total, page, limit) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total
  };
}

function generatePosition(existingPositions = []) {
  if (existingPositions.length === 0) return 65536;
  const maxPos = Math.max(...existingPositions);
  return maxPos + 65536;
}

module.exports = {
  getPaginationParams,
  buildPaginationResponse,
  generatePosition
};