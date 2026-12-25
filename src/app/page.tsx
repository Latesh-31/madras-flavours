import { Metadata } from "next";
import HomeClient from "./home-client";

export const metadata: Metadata = {
  title: "Madras Flavours — Tradition Packed Spices",
  description: "Pure and natural South Indian spice powders and masalas. Premium Turmeric, Cumin, Coriander, Red Chilli, Black Pepper, Fennel, and Garam Masala.",
};

export default function Page() {
  return <HomeClient />;
}
