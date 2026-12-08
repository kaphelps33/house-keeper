import { useEffect, useState } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";
import AddRoom from "./AddRoom";

interface Room {
  name: string;
}

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    const fetchRooms = async () => {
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
    };
    fetchRooms();
  });

  return (
    <section className="flex flex-col w-full">
      <div>
        <AddRoom />
      </div>
      <h5>Rooms in your house</h5>
      <div className="bg-amber-400 w-full flex flex-row gap-2 justify-center">
        {rooms.map((room) => (
          <div className="bg-light-green p-2">
            <p className="font-bold text-lg">{room.name}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Rooms;
