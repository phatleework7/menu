export type Drink = {
  id: string; // drink_id dùng để lưu order
  name: {
    vi: string; // display name in Vietnamese
    en: string; // display name in English
  };
  imageUrl?: string; // bạn có thể add ảnh ly sau
};

export type Lang = "vi" | "en";

export type Size = "S" | "M" | "L";

// Danh sách mẫu cho MVP. Bạn có thể chỉnh lại id/name theo đúng menu thực tế.
export const DRINKS: Drink[] = [
  { id: "phin-sua-da", name: { vi: "Phin Sữa Đá", en: "Vietnamese Iced Milk Coffee" } },
  { id: "phin-đen-da", name: { vi: "Phin Đen Đá", en: "Vietnamese Iced Black Coffee" } },
  { id: "bac-xiu", name: { vi: "Bạc Xỉu", en: "Bac Xiu (Coffee & Milk)" } },
  { id: "americanoc", name: { vi: "Americano", en: "Americano" } },
  { id: "cappuccino", name: { vi: "Cappuccino", en: "Cappuccino" } },
  { id: "latte", name: { vi: "Latte", en: "Latte" } },
  { id: "mocha", name: { vi: "Mocha", en: "Mocha" } },
  { id: "chanh-day-xay", name: { vi: "Chanh Dây Xay", en: "Blended Passion Fruit" } },
  { id: "so-da-la", name: { vi: "Soda Lá", en: "Leaf Soda" } },
  { id: "tra-sen-vang", name: { vi: "Trà Sen Vàng", en: "Golden Lotus Tea" } },
  { id: "tra-sen-den", name: { vi: "Trà Sen Đen", en: "Black Lotus Tea" } },
  { id: "tra-dao", name: { vi: "Trà Đào", en: "Peach Tea" } },
  { id: "freeze-cookies", name: { vi: "Cookies & Cream", en: "Cookies & Cream" } },
  { id: "freeze-caramel-phin", name: { vi: "Caramel Phin", en: "Caramel Phin Coffee" } },
  { id: "freeze-chocolate", name: { vi: "Chocolate", en: "Chocolate" } },
];

export const DRINK_ID_SET = new Set(DRINKS.map((d) => d.id));

export const SIZES: Size[] = ["S", "M", "L"];

