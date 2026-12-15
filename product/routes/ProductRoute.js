const express = require("express");
const { getAll, getProductById, TopFiveProducts } = require("../controllers/ProductController");
const {verifyToken} = require("../../middleware/authMiddleware");

const router = express.Router();

// GET /api/products - Récupérer la liste de tous les produits

router.get("/", getAll);

router.get("/id/:id", getProductById);

router.get("/topfive", TopFiveProducts);

module.exports = router;
