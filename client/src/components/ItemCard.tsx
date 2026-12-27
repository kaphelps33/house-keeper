import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowDown, faArrowUp, faX } from "@fortawesome/free-solid-svg-icons";
import Button from "./atoms/button/Button";
import type { Item } from "../types/Item";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { isAxiosError } from "axios";

function ItemCard({
  item,
  deleteItem,
  fetchItems
}: {
  item: Item;
  deleteItem: (itemId: number) => Promise<void>;
  fetchItems: () => Promise<void>;
}) {
  const [updating, setUpdating] = useState(false);

  const axiosPrivate = useAxiosPrivate();

  const updateItemStock = async (
    itemId: number,
    stock: string,
    direction: "up" | "down"
  ) => {
    setUpdating(true);
    try {
      await axiosPrivate.patch(`/item/${itemId}`, { stock, direction });
      await fetchItems();
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          console.error("No server response");
        }
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <li
      className={`w-full border-2 border-dark-green p-1 rounded flex flex-row justify-between ${item.stock === "high" ? "bg-green" : item.stock === "medium" ? "bg-yellow-400" : "bg-danger"}`}
    >
      <div>
        <p className="font-bold">{item.name}</p>
        <p className="text-xs">Added by: {item.added_by}</p>
      </div>
      <div className="flex flex-col items-center">
        <div className="flex flex-row">
          <button
            className="hover:text-green-500 hover:cursor-pointer disabled:text-gray-400 disabled:cursor-not-allowed"
            disabled={updating || item.stock === "high"}
            onClick={() => updateItemStock(item.item_id, item.stock, "up")}
          >
            {<FontAwesomeIcon icon={faArrowUp} />}
          </button>
          <button
            className="hover:text-danger cursor-pointer disabled:text-gray-400 disabled:cursor-not-allowed"
            disabled={updating || item.stock === "low"}
            onClick={() => updateItemStock(item.item_id, item.stock, "down")}
          >
            {<FontAwesomeIcon icon={faArrowDown} />}
          </button>
        </div>
        {/* <p className="text-xs">Stock</p> */}
        <p className="text-xs capitalize">stock: {item.stock}</p>
      </div>
      <Button
        variant="danger"
        children={<FontAwesomeIcon icon={faX} />}
        onClick={() => deleteItem(item.item_id)}
      />
    </li>
  );
}

export default ItemCard;
