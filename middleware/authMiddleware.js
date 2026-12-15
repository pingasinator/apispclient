// Middleware d'authentificcation JWT
// vérifie que le token JWT est valide pour protéger les routes

const jwt = require('jsonwebtoken');

// Vérification du token
// 401 (Unauthorised) -> pas authentifié : token absent, invalide ou expiré
// 403 (Forbiden) -> authentifié mais pas le droit (n'a pas accès à cette resource)

const verifyToken = (req, res, next) => {
    // cherche le token dans le cookie HttpOnly
    let token = req.cookie && req.cookies.token;
     // Si on ne trouve pas le token, on va le chercher dans le header Authorisation
    // Format attendu : "Authorisation: Bearer <token>
    if (!token) {
        const authHeader = req.headers["authorization"];

        if (!authHeader) {
            return res.status(401).json({message:"Token manquant"});
        }

        const parts = authHeader.split(" ");

        if (parts.length !== 2 || parts[0] !== "Bearer") {
            return res.status(401).json({message:"Format de token invalide"});
        }

        // Token
        token = parts[1];
    }

    // Vérifie le token
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            if (err.name === "TokenExpiredError") {
                return res.status(401).json({message:"Token expiré"});
            }

            return res.status(401).json({message:"Token invalide"});
        }

        // Si on arrive ici, pas d'erreur
        // Donc le token est valide
        // On ajoute les infodu client à la requête
        // decoded = { id, email, ... } -> utilisable dans le contrôleur avec req.client.id
        req.client = decoded;
        next();

    })
}

module.exports = {verifyToken};