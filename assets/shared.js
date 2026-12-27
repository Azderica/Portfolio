import { works } from "./content.js";

const today = new Date();
export const now = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
export const byId = (id) => works.find((w) => w.id === id);
export const number = (n) => n.toLocaleString("ko-KR");
