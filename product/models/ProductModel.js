const db = require("../../db");

// Récupérer la liste des articles
const getAllProducts = async () => {
  const [rows] = await db.query("SELECT * FROM produit");

  return rows;
};

const getDBProductById = async (id) => {
  const [rows] = await db.query(`SELECT * FROM produit WHERE reference = ?`, [
    id,
  ]);

  return rows;
};

const getTopFiveProducts = async () => {
  const [rows] = await db.query(`SELECT * FROM produit LEFT JOIN ligne_commande ON produit.reference = ligne_commande.reference ORDER BY ligne_commande.quantite_demandee DESC LIMIT 5`);
  return rows;
}

module.exports = { getAllProducts, getDBProductById,getTopFiveProducts };
