const db = require("../../db");
const bcrypt = require("bcryptjs");



// Créer un client
const createClient = async (clientData) => {
  const { nom, email, mot_de_passe, adresse, cp, ville, telephone } =
    clientData;

  const [result] = await db.query(
    `INSERT INTO client (nom, adresse, cp, ville, telephone, email, mot_de_passe) VALUES (?,?,?,?,?,?,?)`,
    [
      nom,
      adresse,
      cp,
      ville,
      telephone || null,
      email || null,
      mot_de_passe,
    ],
  );

  return result;
};

// Rechercher un client par email
const findClientByEmail = async (email) => {
    const [rows] = await db.query("SELECT * FROM client WHERE email = ?", [
        email,
    ])

    return rows;
}

// Hacher un mot de passe
const hashPassword = async (password) => {
    const rounds = parseInt(process.env.ROUNDS_PASSWORD) || 10;
    return await bcrypt.hash(password, rounds)
}

// Comparer un mot de passe
const comparePassword = async (password, hash) => {
    return await bcrypt.compare(password, hash);
}

// Rechercher un client par Id

const findClientById = async (id) => {
    const [rows] = await db.query("SELECT * FROM client WHERE codec = ?", [
        id,
    ])

    return rows;
}

// update Client

const updateClient = async (clientData) => {
    const {id, nom, email, mot_de_passe, adresse, cp, ville, telephone } = clientData;

    const [result] = await db.query(`UPDATE client SET nom = ?, adresse = ?, cp = ?, ville = ?, telephone = ?, email = ? WHERE codec = ? `,
        [
            nom,
            adresse,
            cp,
            ville,
            telephone,
            email,
            id
        ],
    );

    return result;
}

// updatePassword

const updatePassword = async (id, password) => {
    await db.query("UPDATE client SET mot_de_passe = ? WHERE codec = ?", [password, id]);
}


module.exports = { createClient, findClientByEmail, findClientById, hashPassword, comparePassword, updatePassword, updateClient};
