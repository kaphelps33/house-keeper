import { useState, useEffect, useCallback, useRef } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";
import ItemCard from "./ItemCard";
import type { Item } from "../types/Item";
import Label from "./atoms/label/Label";
import Input from "./atoms/input/Input";
import Button from "./atoms/button/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxOpen } from "@fortawesome/free-solid-svg-icons";

function Items({ roomId }: { roomId: number }) {
  const [items, setItems] = useState<Item[]>([]);
  const [addItem, setAddItem] = useState(false);
  const [itemName, setItemName] = useState("");

  const itemNameRef = useRef<HTMLInputElement>(null);

  const axiosPrivate = useAxiosPrivate();

  const fetchItems = useCallback(async () => {
    try {
      const response = await axiosPrivate.get(`/${roomId}/items`);
      console.log("Fetched Items: ", response.data.items);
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

  const handleAddItem = async (roomId: number) => {
    if (!itemName) {
      alert("Please fill out all fields before adding an item!");
      return;
    }
    const name = itemName;
    try {
      await axiosPrivate.post(`/${roomId}/item`, JSON.stringify({ name }), {
        headers: {
          "Content-Type": "application/json"
        },
        withCredentials: true
      });
      setItemName("");
      await fetchItems();
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        }
      }
    }
  };

  const deleteItem = async (itemId: number) => {
    try {
      await axiosPrivate.delete(`/item/${itemId}`);
      setItems((prevItems) =>
        prevItems.filter((item) => item.item_id !== itemId)
      );
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        }
      }
    }
  };

  const handleShowItemClick = () => {
    setAddItem((prev) => !prev);
    itemNameRef.current?.focus();
  };

  return (
    <div className="flex flex-col gap-2">
      <Button children="Add Item" onClick={() => handleShowItemClick()} />
      {addItem && (
        <div className="w-full">
          <Label
            htmlFor="item-name"
            children="Name (press Enter to add an item)"
          />
          <Input
            type="text"
            id="item-name"
            required
            autoComplete="off"
            placeholder="Name"
            value={itemName}
            ref={itemNameRef}
            onChange={(event) => setItemName(event.target.value)}
            onBlur={() => setAddItem(false)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setAddItem(false);
                event.preventDefault();
                event.stopPropagation();
              } else if (event.key === "Enter") {
                handleAddItem(roomId);
                event.preventDefault();
                event.stopPropagation();
              }
            }}
          />
        </div>
      )}

      {items.length === 0 ? (
        <div className="text-center">
          <span>
            <FontAwesomeIcon icon={faBoxOpen} />
          </span>
          <p className="text-sm text-gray-500">No items in this room!</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <ItemCard
              key={item.item_id}
              item={item}
              deleteItem={deleteItem}
              fetchItems={fetchItems}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export default Items;
