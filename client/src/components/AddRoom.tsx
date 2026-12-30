import { useState } from "react";
import Label from "./atoms/label/Label";
import Input from "./atoms/input/Input";
import Button from "./atoms/button/Button";
import { axiosPrivate } from "../api/axios";
import { isAxiosError } from "axios";

function AddRoom({ fetchRooms }: { fetchRooms: () => Promise<void> }) {
  const [roomName, setRoomName] = useState("");

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = roomName.trim();

    if (!trimmedName) {
      alert("You must add a room name!");
      return;
    }

    try {
      await axiosPrivate.post(
        "/room",
        { roomName: trimmedName },
        {
          headers: { "Content-Type": "application/json" }
        }
      );

      setRoomName("");
      await fetchRooms();
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("Could not connect to server");
        } else if (err.response.status === 409) {
          alert(`A room with the name ${trimmedName} already exists!`);
        }
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-blue-50 p-2 flex flex-row items-center h-fit w-full"
    >
      <div>
        <Label children="Room Name" htmlFor="room-name" />
        <Input
          type="text"
          id="room-name"
          value={roomName}
          onChange={(event) => setRoomName(event.target.value)}
          autoComplete="off"
          min={2}
          max={20}
        />
      </div>
      <Button type="submit" children="Add" />
    </form>
  );
}
export default AddRoom;
