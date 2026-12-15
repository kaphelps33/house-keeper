import { useState, useEffect } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";
import ItemCard from "./ItemCard";

interface Item {
  item_id: number;
  name: string;
  price: number;
  date_added: string;
  date_expire: string;
  added_by: number;
  room_id: number;
}

function Items({ roomId }: { roomId: number }) {
  const [items, setItems] = useState(Array<Item>);

  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await axiosPrivate.get(`/${roomId}/items`);
        setItems(response.data.items);
        console.log(response);
      } catch (err) {
        if (isAxiosError(err)) {
          if (!err.response) {
            console.error("No server response");
          }
        }
      }
    };
    fetchItems();
  }, [roomId, axiosPrivate]);

  return (
    <div>
      {items.length === 0 ? (
        <p>No items in this room!</p>
      ) : (
        <ul>
          {items.map((item) => (
            <ItemCard item={item} />
          ))}
        </ul>
      )}
    </div>
  );
}

export default Items;
