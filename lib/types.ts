export type Config = {
  name: string;
  color: string;
  names: string[];
  prices: number[];
  tables: number;
  pos: string;
  onetime: string;
  monthly: string;
  fee: number;
};
export type Item = { name: string; price: number; qty: number };
export type Ticket = {
  id: string;
  number: number;
  table: number;
  items: Item[];
  total: number;
  stage: number;
  paid: string;
};
export type Live = {
  slug: string;
  cfg: Config;
  orders: Ticket[];
  calls: number[];
  hidden: number[];
};

export const COMPANY = "Vizo Tech";
export const money = (n: number) => "Rs. " + n.toLocaleString("en-US");
export const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** Black or white text, whichever reads better on the accent colour. */
export function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.25 ? "#111b31" : "#ffffff";
}
export const theme = (color: string) =>
  ({ "--blue": color, "--on": inkOn(color) }) as React.CSSProperties;

export const BASE: Config = {
  name: "Olive & Co.",
  color: "#2855e7",
  names: [
    "Smash Burger",
    "Margherita Pizza",
    "Basil Pesto Pasta",
    "Garden Salad",
    "Citrus Cooler",
    "Chocolate Cake",
  ],
  prices: [950, 1450, 1190, 680, 420, 590],
  tables: 12,
  pos: "",
  onetime: [
    "System setup under your restaurant's name",
    "Full menu entry with prices",
    "QR code design and printing for every table",
    "Kitchen screen setup",
    "Staff training",
    "Our team present on the first day",
  ].join("\n"),
  monthly: [
    "Website hosting",
    "Orders and menu stored online",
    "Menu and price changes",
    "Phone support",
  ].join("\n"),
  fee: 0,
};
