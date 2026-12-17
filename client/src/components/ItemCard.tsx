import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowDown, faArrowUp, faX } from "@fortawesome/free-solid-svg-icons";
import Button from "./atoms/button/Button";
import type { Item } from "../types/Item";

function ItemCard({
  item,
  deleteItem
}: {
  item: Item;
  deleteItem: (itemId: number) => Promise<void>;
}) {
  return (
    <li
      className={`w-full border-2 border-dark-green p-1 rounded flex flex-row justify-between ${item.stock === "high" ? "bg-green" : item.stock === "medium" ? "bg-yellow-100" : "bg-danger"}`}
    >
      <div>
        <p className="font-bold">{item.name}</p>
        <p className="text-xs">Added by: {item.added_by}</p>
      </div>
      <div className="flex flex-col items-center">
        <div>
          <button
            className="hover:text-green-500 hover:cursor-pointer disabled:text-gray-400 disabled:cursor-not-allowed"
            disabled={item.stock === "high"}
          >
            {<FontAwesomeIcon icon={faArrowUp} />}
          </button>
          <button
            className="hover:text-danger cursor-pointer disabled:text-gray-400 disabled:cursor-not-allowed"
            disabled={item.stock === "low"}
          >
            {<FontAwesomeIcon icon={faArrowDown} />}
          </button>
        </div>
        <p className="text-xs">Stock</p>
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
