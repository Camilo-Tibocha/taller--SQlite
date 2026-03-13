import * as SQLite from "expo-sqlite";

export const db = SQLite.openDatabaseSync("universidad.db");

export const crearTablas = () => {

db.execSync(`
CREATE TABLE IF NOT EXISTS programas(
cod TEXT PRIMARY KEY,
nombre TEXT
);
`);

db.execSync(`
CREATE TABLE IF NOT EXISTS estudiantes(
cod TEXT PRIMARY KEY,
nombre TEXT,
email TEXT,
programa_cod TEXT,
FOREIGN KEY(programa_cod) REFERENCES programas(cod)
);
`);

};