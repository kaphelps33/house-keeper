interface Item {
  item_id: number;
  name: string;
  price: number;
  date_added: string;
  date_expire: string;
  added_by: number;
  room_id: number;
}
function ItemCard({ item }: { item: Item }) {
  return (
    <li className="w-full border-2 border-dark-green p-1 rounded">
      <p>{item.name}</p>
      <p>${item.price / 100}</p>
      <p>Added: {item.date_added}</p>
      <p>Expires: {item.date_expire}</p>
    </li>
  );
}

export default ItemCard;
