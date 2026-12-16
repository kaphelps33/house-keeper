export interface Item {
  item_id: number;
  name: string;
  date_added: string;
  stock: "high" | "medium" | "low";
  added_by: string;
  room_id: number;
}
