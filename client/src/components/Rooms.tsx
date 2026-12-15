import { useEffect, useState, useCallback } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";
import AddRoom from "./AddRoom";
import RoomColumn from "./RoomColumn";
import AddItem from "./AddItem";

interface Room {
  room_id: number;
  name: string;
}

function Rooms() {
  const [rooms, setRooms] = useState(Array<Room>);
  const axiosPrivate = useAxiosPrivate();

  const fetchRooms = useCallback(async () => {
    try {
      const response = await axiosPrivate.get("/room");
      setRooms(response.data.rooms);
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        }
      }
    }
  }, [axiosPrivate]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  return (
    <section className="flex flex-col w-full p-0.5">
      <div className="flex flex-col justify-around">
        <AddRoom fetchRooms={fetchRooms} />
        <AddItem rooms={rooms} fetchRooms={fetchRooms} />
      </div>
      <h5>Rooms in your house</h5>
      <div className="w-full h-full flex flex-row gap-2 justify-around overflow-y-auto">
        {rooms.map((room) => (
          <RoomColumn room={room} fetchRooms={fetchRooms} />
        ))}
      </div>
    </section>
  );
}

export default Rooms;
