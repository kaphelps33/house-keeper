import { useEffect, useState, useCallback } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";
import AddRoom from "./AddRoom";
import RoomColumn from "./RoomColumn";
import type { Room } from "../types/Room";

function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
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

  const deleteRoom = async (roomId: number) => {
    try {
      await axiosPrivate.delete(`/room/${roomId}`);
      setRooms((prevRooms) =>
        prevRooms.filter((room) => room.room_id !== roomId)
      );
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        }
      }
    }
  };

  const addRoom = async (roomName: string) => {
    const response = await axiosPrivate.post("/room", { roomName });

    const newRoom = response.data.room;

    setRooms((prevRooms) => [...prevRooms, newRoom]);
  };

  const updateRoom = (roomId: number, name: string) => {
    setRooms((prevRooms) =>
      prevRooms.map((room) =>
        room.room_id === roomId ? { ...room, name } : room
      )
    );
  };

  return (
    <section className="flex flex-col w-full p-0.5">
      <div className="flex flex-col justify-around">
        <AddRoom fetchRooms={fetchRooms} />
      </div>
      <div className="w-full h-full flex flex-row gap-2 justify-around overflow-y-auto">
        {rooms.map((room) => (
          <RoomColumn
            key={room.room_id}
            room={room}
            deleteRoom={deleteRoom}
            updateRoom={updateRoom}
          />
        ))}
      </div>
    </section>
  );
}

export default Rooms;
