import { useState } from "react";
import Input from "./atoms/input/Input";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";
import Items from "./Items";
import Button from "./atoms/button/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import type { Room } from "../types/Room";

const ROOM_NAME_REGEX = /^[a-zA-Z0-9_]+( [a-zA-Z0-9_]+)*$/;

function RoomColumn({
  room,
  deleteRoom,
  updateRoom
}: {
  room: Room;
  deleteRoom: (roomId: number) => Promise<void>;
  updateRoom: (roomId: number, name: string) => void;
}) {
  const [editing, isEditing] = useState(false);
  const [roomName, setRoomName] = useState("");

  const axiosPrivate = useAxiosPrivate();

  const changeRoomName = async (roomId: number, roomName: string) => {
    const trimmedName = roomName.trim();

    if (!ROOM_NAME_REGEX.test(trimmedName)) {
      alert("Room name can only contain letters and spaces!");
      return;
    }
    try {
      await axiosPrivate.patch(`/room/${roomId}`, { roomName: trimmedName });
      updateRoom(roomId, trimmedName);
      setRoomName("");
      isEditing(false);
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        } else if (err.response.status === 409) {
          alert(
            `You already have a room called ${trimmedName} in your home! Please choose another name!`
          );
          return;
        }
      }
    }
  };

  return (
    <div className="bg-light-green p-5 flex-1 rounded" key={room.room_id}>
      <div className="flex flex-row justify-between gap-4 w-full mb-2 p-1">
        {!editing ? (
          <p
            className="font-bold text-lg"
            onDoubleClick={() => {
              isEditing(true);
            }}
          >
            {room.name}
          </p>
        ) : (
          <Input
            type="text"
            value={roomName}
            onChange={(event) => {
              setRoomName(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                isEditing(false);
                event.preventDefault();
                event.stopPropagation();
              } else if (event.key === "Enter") {
                changeRoomName(room.room_id, roomName);
                event.preventDefault();
                event.stopPropagation();
              }
            }}
            autoFocus
            placeholder="Enter a new room name here"
          />
        )}
        <Button
          children={<FontAwesomeIcon icon={faTrash} />}
          variant="danger"
          onClick={() => deleteRoom(room.room_id)}
        />
      </div>
      <Items roomId={room.room_id} />
    </div>
  );
}

export default RoomColumn;
