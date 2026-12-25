export const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: "Not Found",
    path: req.originalUrl,
  });
};

export const errorHandler = (err, _req, res, _next) => {
  console.error("[ORYN API Error]", err.message);
  const status = err.statusCode || 400;
  res.status(status).json({
    error: err.message || "Internal server error",
  });
};
