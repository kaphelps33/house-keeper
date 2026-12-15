import database from "../db/db";
import formatDate from "../services/date.service";

interface RoomModel {
  room_id: number;
  name: string;
  date_created: string;
  home_id: number;
}

const Room = {
  getRoomById(roomId: number) {
    const selectedRoom = database
      .prepare("SElECT * FROM Room WHERE room_id = ?;")
      .get(roomId) as RoomModel | null;
    if (selectedRoom === null) {
      throw new Error(`room with id ${roomId} could not be found.`);
    } else {
      return selectedRoom;
    }
  },
  createNewRoom(roomName: string, homeId: number) {
    database
      .prepare(
        "INSERT INTO Room (name, date_created, home_id) VALUES (?, ?, ?);"
      )
      .run(roomName, formatDate(new Date()), homeId);
  },
  checkForDuplicateRooms(homeId: number, roomName: string) {
    return database
      .prepare("SELECT * FROM Room WHERE home_id = ? AND name = ?;")
      .get(homeId, roomName) as RoomModel;
  },
  changeRoomName(newRoomName: string, roomId: number) {
    database
      .prepare("UPDATE Room SET name = ? WHERE room_id = ?;")
      .run(newRoomName, roomId);
  },
  deleteRoom(roomId: number) {
    database.prepare("DELETE FROM Room WHERE room_id = ?;").run(roomId);
  }
};

export default Room;
