const { asyncHandler } = require("../middlewares/asyncHandler.middleware");
const { createHttpError } = require("../utils/errors");

function createAuthController({ store }) {
  return {
    register: asyncHandler(async (req, res) => {
      const result = await store.registerUser(req.body);
      res.status(201).json(result);
    }),

    login: asyncHandler(async (req, res) => {
      const result = await store.loginUser(req.body);
      res.status(200).json(result);
    }),

    me: asyncHandler(async (req, res) => {
      const authHeader = String(req.headers.authorization || "");
      const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : "";
      if (!token) {
        throw createHttpError(401, "Authorization token is required.");
      }
      const user = await store.getUserFromToken(token);
      res.status(200).json({ user });
    }),

    listCustomers: asyncHandler(async (req, res) => {
      const customers = await store.listCustomers({
        search: req.query.search || "",
      });
      res.status(200).json({ customers });
    }),
  };
}

module.exports = { createAuthController };
