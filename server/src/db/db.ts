import Database from "better-sqlite3";

const database = new Database("database.db");

database.pragma("journal_mode = WAL");
database.pragma("foreign_keys = on");

/**
 * Creates a new Home table if one does not exist
 *  id: (Primary Key) unique identifier
 *  name: name of the Home
 *  date_created: the date the user was created
 */
database.exec(
  `CREATE TABLE IF NOT EXISTS Home (
        home_id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        date_created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`
);

/**
 * Creates a new User table if one does not exist
 *  id: (Primary Key) unique identifier
 *  name: name of the user
 *  username: username of the user
 *  password_hash: hashed password
 *  date_created: the date the user was created
 *  refresh_token: the users refresh token
 *  (fk) home_id: the users home
 */
database.exec(
  `CREATE TABLE IF NOT EXISTS User (
        user_id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        date_created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        refresh_token TEXT DEFAULT 0,
        home_id INTEGER,
        FOREIGN KEY(home_id) REFERENCES Home(home_id)
    );`
);

/**
 * Creates a new Item table if does not already exist
 *  room_id: (Primary Key) unique identifier
 *  name: room name
 *  date_created: the date the room was added to the database
 *  home_id: (Foreign Key) the id on the home a room belongs to (one home has many rooms)
 */
database.exec(
  `CREATE TABLE IF NOT EXISTS Room (
        room_id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        date_created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        home_id INTEGER,
        FOREIGN KEY(home_id) REFERENCES Home(home_id)
    );`
);

/**
 * Creates a new Item table if one does not already exists.
 *  id: (Primary Key) unique identifier
 *  name: name of the item
 *  date_added: date item was added to database
 *  added_by: (Foreign Key) the username (unique) of the user the item was added by
 *  room_id: (Foreign Key) the id of the room the items belongs to (one room has many items)
 */
database.exec(
  `CREATE TABLE IF NOT EXISTS Item (
        item_id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        date_added TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        stock TEXT NOT NULL CHECK(stock IN ('high', 'medium', 'low')) DEFAULT 'high',
        added_by TEXT NOT NULL,
        room_id INTEGER NOT NULL,
        FOREIGN KEY(added_by) REFERENCES User(username),
        FOREIGN KEY(room_id) REFERENCES Room(room_id)
    );`
);

console.log("Database connected...");

export default database;
