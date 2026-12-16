import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faX } from "@fortawesome/free-solid-svg-icons";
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
        <p className="text-xs">{item.added_by}</p>
      </div>

      <Button
        children={<FontAwesomeIcon icon={faX} />}
        onClick={() => deleteItem(item.item_id)}
      />
    </li>
  );
}

export default ItemCard;
