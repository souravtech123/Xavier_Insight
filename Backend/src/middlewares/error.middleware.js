function errorMiddleware(err, _req, res, _next) {
  if (err && err.type === "entity.too.large") {
    return res.status(413).json({ error: "Payload too large (max 12MB)." });
  }
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON request body." });
  }

  const statusCode = Number(err && err.statusCode) || 500;
  return res.status(statusCode).json({
    error: (err && err.message) || "Internal server error.",
  });
}

module.exports = { errorMiddleware };
