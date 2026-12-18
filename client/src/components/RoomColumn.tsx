import { useState } from "react";
import Input from "./atoms/input/Input";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";
import Items from "./Items";
import Button from "./atoms/button/Button";
import Label from "./atoms/label/Label";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";

interface Room {
  room_id: number;
  name: string;
}

const ROOM_NAME_REGEX = /^[a-zA-Z0-9_]+( [a-zA-Z0-9_]+)*$/;

function RoomColumn({
  room,
  fetchRooms
}: {
  room: Room;
  fetchRooms: () => Promise<void>;
}) {
  const [editing, isEditing] = useState(false);
  const [roomName, setRoomName] = useState("");

  const axiosPrivate = useAxiosPrivate();

  const changeRoomName = (roomId: number, roomName: string) => {
    const validName = ROOM_NAME_REGEX.test(roomName);

    if (!validName) {
      alert("Room name can only contain letters and spaces!");
      return;
    }
    try {
      axiosPrivate.patch(`/room/${roomId}`, JSON.stringify({ roomName }));
      fetchRooms();
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        } else if (err.response.status === 409) {
          alert(
            `You already have a room called ${roomName} in your home! Please choose another name!`
          );
          return;
        }
      }
    } finally {
      setRoomName("");
      isEditing(false);
    }
  };

  const deleteRoom = async (roomId: number) => {
    const confirm = window.confirm(
      `WARNING! YOU ARE ABOUT TO DELETE A ROOM!\n
      Deleting a room will remove ALL items associated with that room!\n
      This CANNOT be undone once you confirm! Are you sure you would like to delete?`
    );

    if (confirm) {
      try {
        await axiosPrivate.delete(`/room/${roomId}`);
        fetchRooms();
      } catch (err) {
        if (isAxiosError(err)) {
          if (!err.response) {
            console.error("No server response");
          }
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
            onBlur={() => {
              isEditing(false);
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
