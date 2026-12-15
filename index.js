const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

// Permet de charger les variables d'environnement depuis .env
require("dotenv").config();

// Connexion à la db
const db = require("./db");

// Importation des routes
const productsRoutes = require("./product/routes/ProductRoute");
const clientRoutes = require("./client/routes/ClientRoute");

// Créer l'application Express
const app = express();

// MIDDLEWARES
// Parser les JSON
app.use(express.json());

// Logger les requêtes HTTP dans la console
app.use(morgan("dev"));

// Sert les fichiers statiques (images des produits)
app.use(express.static("public"));

// Cross-Origin
app.use(
  cors({
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);

// Parser les cookies dans req
app.use(cookieParser());

//Route de test pour verifier que l'api fonctionne
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "API fonctionnelle" });
});

app.use("/api/products", productsRoutes);
app.use("/api/clients", clientRoutes)

app.listen(process.env.PORT, process.env.HOST, () => {
  console.log(
    `Serveur démarre sur http://${process.env.HOST}:${process.env.PORT}/health`,
  );
});
