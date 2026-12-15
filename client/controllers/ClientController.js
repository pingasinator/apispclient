const { createClient, findClientByEmail, hashPassword, comparePassword,findClientById,updateClient,updatePassword } = require("../models/ClientModel");
const jwt = require("jsonwebtoken");

// Vérifie le format de l'email
const isValideEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


// Vérifie le code postal : exactement 5 chiffres
const isValidCp = (cp) => {
  return /^[0-9]{5}$/.test(cp);
};


// Longueur minimal pour mdp
const PASSWORD_MIN_LENGTH = 12;

// Fonction qui transforme une ligne de la table en client en objet dan sle but
// d'être renvoyé à l'application
// ATTENTION : ne jamais rnevoyer le mot de passe
const formatClient = (client) => {
    return {
      id: client.codec,
      nom: client.nom,
      email: client.email,
      adresse: client.adresse,
      cp: client.cp,
      telephone: client.telephone,
    }
}

// Créer un Client
// nom, email, mot_de_passe, adresse, cp, ville, telephone

const register = async (req, res) => {
  try {
    const {nom, email, mot_de_passe, adresse, cp, ville, telephone} = req.body;

    // Vérification que les champs obligatoires sont remplis
    // (adresse, telephone sont facultatifs)
    if (!nom || !cp || !mot_de_passe || !ville || !email || !telephone) {
      return res.status(400).json({
        message: "Les champs nom, email, mot de passe, cp et ville sont obligatoires",
      });
    }

    if(!isValideEmail(email)) {
      return res.status(400).json({
        message:"Format d'email invalide",
      })
    }

    if (!isValidCp(cp)) {
      return res.status(400).json({
        message:"Le code postal  doit contenir 5 chiffres",
      })
    }

    if (mot_de_passe.length < PASSWORD_MIN_LENGTH) {
      return res.status(400).json({
        message:`Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères`,
      })
    }

    // Vérifie si l'email existe déjà
    const existingClient = await findClientByEmail(email);

    if (existingClient.length > 0) {
      return res.status(400).json({
        message:"Cet email est déjà utilisé"
      })
    }

    //Hasher le mot de passe
    const hash = await hashPassword(mot_de_passe);

    // Créer le client
    // ...req.body permet de recopier tous les champs envoyés
    // puis on remplace le mot de passe par le mot de passe haché
    const result = await createClient({
      ...req.body,
      mot_de_passe:hash
    })

    res.status(201).json({
      message:"Inscription réussi",
      client_id:result.insertId,
      client:{nom,email},
    })

  }catch(error) {
    // Un champ est trop logn (dépasse la limite de caractères)
    if (error.message === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        message:"Un champ est trop long"
      });
    }

    console.error("Erreur d'inscription",error.message);

    res.status(500).json({
      message:"Erreur lors de l'inscription",
    })
  }
}

// Connexion
const login = async (req, res) => {
  try{
    let clients = await findClientByEmail(req.body.email);

    if(!req.body.email || !req.body.mot_de_passe) {
      return res.status(400).json({
        message:"Veuillez rentrer un Email et un ",
      })
    }

    if (clients.length === 0) {
      return res.status(400).json({
        message:"Client introuvable",
      })
    }

    // On récupère la première ligne du tableau
    const client = clients[0];

    // Vérifier le mot de passe
    if(!await comparePassword(req.body.mot_de_passe, client.mot_de_passe)){
      return res.status(400).json({
        message:"Mot de passe invalide",
      })
    }

    const expire = parseInt(process.env.JWT_EXPIRES_IN,10) || 3600;
    const token = jwt.sign({
      id: client.codec,
      email: client.email,
    },
        process.env.JWT_SECRET,
        {expiresIn: expire},
    );

    // On place le token dans un cookie httpOnly (pour les navigateurs)
    res.cookie("token",token,{
      httpOnly:true,
      secure:false, //Mettre sur true quand on est en HTTPS
      sameSite:"lax",
      maxAge: expire * 1000,
    });

    // Une app moblie ne gère pas les cookies comme un navigateur
    // Donc, on renvoie aussi le token dans la réponse JSON
    // L'app le stocke puis l'envoie à chaque requête protégée
    // l'envoie se fait via le header dans : Authorisation: Bearer <token>
    res.json({
      message:"Connexion réussie",
      token,
      expires_in:expire,
      client: formatClient(client)
    });

  }catch(error) {
    console.error("Erreur de connexion utilisateur",error.message);
    return res.status(500).json({
      message:"Erreur de connexion",
    })
  }
}

// Fonction de déconnexion    await updateClient({nom:!nom ? clients[0].nom : nom});
// Supprime le cookie pour les navigateurs
// Pour l'app moblie, il faut que l'app supprime le token stocké

const logout = async (req, res) => {
  res.clearCookie("token",{
    httpOnly:true,
    secure:false, // true en HTTPS
    sameSite:"lax",
  });

  res.json({
    message:"Déconnexion réussie",
  })
}

// Le middleware verifyToken vérifie le JWT
// Si le token est valide, on retrouve les infos du client
const getMe = async (req, res) => {
  try{
    // req.client.id vient du JWT  decodé (voir middleware vefifyToken)
    const clients = await findClientById(req.client.id);

    if(!clients.length === 0) {
      res.status(404).json({
        message:"Client introuvable",
      })
    }

    res.json({
      client:formatClient(clients[0])
    });

  }catch(error) {
    console.error("Erreur /me:",error.message);
    res.status(500).json({
      message:"Erreur lors de la vérification de la session",
    })
  }
}



// updateMe : mettre à jour les données de l'utilisateur

const updateMe = async (req, res) => {
  try{
    const clients = await findClientById(req.client.id);

    let [nom, email, mot_de_passe, adresse, cp, ville, telephone ] = req.body;

    let result = await updateClient(...req.body);

    res.status(201).json({
      message:"Inscription réussi",
      client_id:result,
      client:{nom,email},
    })

  }catch(error) {
    console.error("Erreur /updateMe:",error.message);
  }
}

// changePassword
const changePassword = async (req, res) => {
  try {

    const clients = await findClientById(req.client.id);

    if(!req.body.mot_de_passe){
      return res.status(400).json({
        message:"Veuillez saisir un mot de passe",
      })
    }

    if(req.body.mot_de_passe.length < PASSWORD_MIN_LENGTH){
      return res.status(400).json({
        message:"le mot de passe n'est pas assez long",
      })
    }

    await updatePassword(req.client.id,await hashPassword(req.body.mot_de_passe));

    return res.status(200).json({
      message:"mot de passe mis à jour avec succès",
      client:formatClient(clients[0])
    })

  }catch(error) {
    console.error("Erreur /me:",error.message);
  }
}



module.exports = { register, login,logout, getMe, updateMe ,changePassword};
