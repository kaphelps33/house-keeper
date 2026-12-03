import database from "../db/db";
import formatDate from "../services/date.service";

interface HomeModel {
  home_id: number;
  name: string;
  dateCreated: string;
}

const Home = {
  getHomeByHomeId(homeId: number) {
    return database
      .prepare("SELECT * FROM Home WHERE home_id = ?;")
      .get(homeId) as HomeModel | undefined;
  },
  /**
   * Creates a new home with a name given by the user.
   * @param name Name to give the new home
   * @returns the id of the newly inserted home
   */
  createNewHome(name: string) {
    return database
      .prepare(
        "INSERT INTO Home (name, date_created) VALUES (?, ?) RETURNING *;"
      )
      .get(name, formatDate(new Date())) as HomeModel;
  }
};

export default Home;
