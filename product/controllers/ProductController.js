const { getAllProducts, getDBProductById,getTopFiveProducts } = require("../models/ProductModel");

// Récupérer la liste des articles
const getAll = async (req, res) => {
  try {
    const products = await getAllProducts();
    res.json({
      message: "Produits récuperés avec succès",
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Erreur de récupération des produits : ", error);
    res.status(500).json({
      message: "Erreur de récupération des produits",
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await getDBProductById(req.params.id);
    res.json({
      message: "Produit récuperé avec succès",
      product,
    });
  } catch (error) {
    console.error("Erreur de récupération du produit : ", error);
    res.status(500).json({
      message: "Erreur de récupération du produit",
    });
  }
};

// Exemple pour page d'accueil
// 5 produits les plus vendus

TopFiveProducts = async (req, res) => {
  try {
    const products = await getTopFiveProducts();
    res.json({
      message: "Produits récuperé avec succès",
      products,
    });
  } catch (error) {
    console.error("Erreur de récupération du produit : ", error);
    res.status(500).json({
      message: "Erreur de récupération des produits",
    });
  }
}

module.exports = { getAll, getProductById,TopFiveProducts };
