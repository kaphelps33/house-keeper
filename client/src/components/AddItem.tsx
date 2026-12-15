import { useState, type SetStateAction } from "react";
import Label from "./atoms/label/Label";
import Input from "./atoms/input/Input";
import Button from "./atoms/button/Button";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";

interface Item {
  item_id: number;
  name: string;
  price: number;
  date_added: string;
  date_expire: string;
  added_by: number;
  room_id: number;
}

interface Room {
  room_id: number;
  name: string;
}

function AddItem({
  rooms,
  fetchRooms
}: {
  rooms: Array<Room>;
  fetchRooms: () => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [expire, setExpire] = useState("");
  const [selectedRoom, setSelectedRoom] = useState(-1);

  const today = new Date();

  const axiosPrivate = useAxiosPrivate();

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    // TODO: IF SELECTED ROOM ID IS -1 SOMETHING IS WRONG, ABORT; OTHERWISE PROCEED
    if (selectedRoom === -1) {
      alert("You must select a room to add an item!");
      return;
    }
    if (!name || !price || !expire) {
      alert("Please fill out all fields before adding an item!");
      return;
    }
    const date_expire = expire;
    try {
      const response = axiosPrivate.post(
        `/${selectedRoom}/item`,
        JSON.stringify({ name, price, date_expire }),
        {
          headers: {
            "Content-Type": "application/json"
          },
          withCredentials: true
        }
      );
      setName("");
      setPrice("");
      setExpire("");
      setSelectedRoom(-1);
      fetchRooms();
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
      <div>
        <Label htmlFor="item-price" children="Price*" />
        <Input
          type="number"
          id="item-price"
          required
          autoComplete="off"
          placeholder="10.00"
          pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$"
          step={0.01}
          value={price}
          onChange={(event) => setPrice(event.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="item-expire" children="Expires" />
        <Input
          type="date"
          id="item-date"
          autoComplete="off"
          value={expire}
          onChange={(event) => setExpire(event.target.value)}
          min={today.toString()}
        />
      </div>
      <Button type="submit" children="Add Item" />
    </form>
  );
}

export default AddItem;
