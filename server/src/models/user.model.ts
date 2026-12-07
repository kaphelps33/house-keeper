import database from "../db/db";
import formatDate from "../services/date.service";

export interface UserModel {
  user_id: number;
  name: string;
  username: string;
  password_hash: string;
  date_created: string;
  refreshToken: string;
  home_id: number;
}

/**
 * Functions for manipulating a user in the database
 */
const User = {
  /**
   * Searches the database for a user by an ID
   * @param userId id as a string to search for
   * @returns a User object of the found user or null if no user was found
   */
  getById(userId: number) {
    const result = database
      .prepare("SELECT * FROM User WHERE user_id = ?;")
      .get(userId) as UserModel | null;
    if (result === null) {
      throw new Error(`user with id ${userId} does not exist!`);
    } else {
      return result;
    }
  },
  /**
   * Searches the database for a use by a username
   * @param username the username of the user to search for
   * @returns a User object with a matching username or null if no user was found
   */
  getByUsername(username: string) {
    return database
      .prepare("SELECT * FROM User WHERE username = ?;")
      .get(username.toLowerCase()) as UserModel | null;
  },
  /**
   * Adds a new user to the database
   * @param name name of new user as a string
   * @param username username of new user as a string
   * @param password hashed password of new user as a string
   * @param date current date and time as a string
   */
  createNewUser(name: string, username: string, password: string) {
    database
      .prepare(
        "INSERT INTO User (name, username, password_hash, date_created) VALUES (?, ?, ?, ?);"
      )
      .run(name, username.toLowerCase(), password, formatDate(new Date()));
  },
  /**
   * Check if a user exists based on a username
   * @param username Username of user to search for
   * @returns true if the user exists, false otherwise
   */
  doesUserExist(username: string) {
    return this.getByUsername(username) ? true : false;
  },

  getUserByRefreshToken(refreshToken: string) {
    return database
      .prepare("SELECT * FROM User WHERE refresh_token = ?")
      .get(refreshToken) as UserModel;
  },

  updateUserRefreshToken(refreshToken: string, userId: number) {
    database
      .prepare("UPDATE User SET refresh_token = ? WHERE user_id = ?;")
      .run(refreshToken, userId);
  },

  /**
   * Get a home that is associated with a given user.
   * @param userId the id of the user to get the home_id from
   * @returns the home_id of the respective user as a number
   */
  getUserHomeById(userId: number) {
    return User.getById(userId).home_id;
  },
  /**
   * Adds a new home to an existing user.
   * @param homeId home id to associate with new user
   * @param userId user id to add new home to
   */
  addHome(homeId: number, userId: number) {
    database
      .prepare("UPDATE User SET home_id = ? WHERE user_id = ?;")
      .run(homeId, userId);
  }
};

export default User;
