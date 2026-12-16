import { useState, type SetStateAction } from "react";
import Label from "./atoms/label/Label";
import Input from "./atoms/input/Input";
import Button from "./atoms/button/Button";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";

interface Room {
  room_id: number;
  name: string;
}

function AddItem({ rooms }: { rooms: Array<Room> }) {
  const [name, setName] = useState("");
  const [selectedRoom, setSelectedRoom] = useState(-1);

  const axiosPrivate = useAxiosPrivate();

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    // TODO: IF SELECTED ROOM ID IS -1 SOMETHING IS WRONG, ABORT; OTHERWISE PROCEED
    if (selectedRoom === -1) {
      alert("You must select a room to add an item!");
      return;
    }
    if (!name) {
      alert("Please fill out all fields before adding an item!");
      return;
    }
    try {
      axiosPrivate.post(`/${selectedRoom}/item`, JSON.stringify({ name }), {
        headers: {
          "Content-Type": "application/json"
        },
        withCredentials: true
      });
      setName("");
      setSelectedRoom(-1);
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        }
      }
    }
  };

  return (
    <form
      className="bg-blue-50 p-2 flex flex-row gap-3"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col">
        <Label htmlFor="item-room" children="Room*" />
        <select
          name="item-room"
          id="item-room"
          onChange={(event) => setSelectedRoom(parseInt(event.target.value))}
          value={selectedRoom}
        >
          <option value={-1} selected>
            --select a room--
          </option>
          {rooms.map((room) => (
            <option value={room.room_id}>{room.name}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="item-name" children="Name*" />
        <Input
          type="text"
          id="item-name"
          required
          autoComplete="off"
          placeholder="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <Button type="submit" children="Add Item" />
    </form>
  );
}

export default AddItem;
