// configurer le pool de connexion à MySQL
// requête synchrone async/await

const mysql = require("mysql2/promise");
require("dotenv").config();

// pool de connexion
// Permet de gerer plusisuer connexions simultanées
// Réutiliser des connexions existantes
// Gestion auto de la disponibilité
// On peut limiter le nb de connexion simultanées

const db = mysql.createPool({
  //Paramètre de connexion
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  // Paramètre du pool
  // s'il n'y a plus de connexion dispo alors attendre
  waitForConnections: true,
  // Limiter la connexion
  connectionLimit: 10,

  // Paramètre optionnels mais recommandés
  // En cas d'échec de connexion, réessayer
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,

  // Timeout de la connexion (ms)
  connectTimeout: 10000,
});

// Fonction IIFE (qui s'execute toute seul dès sa création)
// Immédiately Invoked Function Expression
(async () => {
  try {
    const connexion = await db.getConnection();
    console.log("Connecté à la base de donnée MySQL");

    // se déconnecter
    connexion.release();
  } catch (err) {
    console.error("Erreur de connexion à MySQL : ", err.message);
  }
})();

module.exports = db;
