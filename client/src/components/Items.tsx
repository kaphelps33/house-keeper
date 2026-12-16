import { useState, useEffect, useCallback } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";
import ItemCard from "./ItemCard";
import type { Item } from "../types/Item";

function Items({ roomId }: { roomId: number }) {
  const [items, setItems] = useState(Array<Item>);

  const axiosPrivate = useAxiosPrivate();

  const fetchItems = useCallback(async () => {
    try {
      const response = await axiosPrivate.get(`/${roomId}/items`);
      setItems(response.data.items);
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        }
      }
    }
  }, [axiosPrivate, roomId]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const deleteItem = async (itemId: number) => {
    try {
      await axiosPrivate.delete(`/item/${itemId}`);
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        }
      }
    }
    fetchItems();
  };

  return (
    <div>
      {items.length === 0 ? (
        <p>No items in this room!</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <ItemCard item={item} deleteItem={deleteItem} />
          ))}
        </ul>
      )}
    </div>
  );
}

export default Items;
