const express = require("express");
const { register, login, logout, getMe, updateMe, changePassword} = require("../controllers/ClientController");
const {verifyToken} = require("../../middleware/authMiddleware");

const router = express.Router();

// Inscription d'un client
// POST /api/clients - Récupérer la liste de tous les clients
// Body { nom, cp, ville, mot_de_passe, email} (facultatif : adresse, telephone)
// nom contient le nom et le prenom
/*
{
    "nom":"Yanni",
    "adresse":"Place St Cyran",
    "cp":"36000",
    "ville":"Chateauroux",
    "telephone":"3333333333",
    "mot_de_passe":"EnglishMotherFucker",
    "email":"a.a@a.com"
}
*/

router.post("/register", register);

// Connexion d'un client
// POST /api/clients/login
// Body { email, mot_de_passe }
// Retourne un token JWT (dans un cookie ET dans le JSON pour l'app mobile)

router.post("/login", login);

// Déconnexion
// POST /api/clients/logout
// Supprime le cookie

router.post("/logout", logout);

// Récupération de son profil
// Vérifie que la session est toujours valide
// route protégée
// GET /api/clients/me

router.get("/me",verifyToken,getMe)

router.post("/updateMe", updateMe);

router.post("/changePassword",verifyToken, changePassword);

module.exports = router;
