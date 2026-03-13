export const parseNumber = (value, fallback) => {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : fallback;
};

export const buildPagination = (query) => {
  const limit = parseNumber(query.limit, 10);
  const page = parseNumber(query.page, 1);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const buildRegex = (value) => {
  if (!value) return null;
  return new RegExp(String(value).trim(), "i");
};

export const buildDateRange = (from, to) => {
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return Object.keys(range).length ? range : null;
};
