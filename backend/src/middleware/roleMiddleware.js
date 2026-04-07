const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Forbidden. Admin only route." });
  }
  return next();
};

module.exports = { adminOnly };
