import type { Metadata } from "next";
import NotFoundPage from "@/views/NotFoundPage";

export const metadata: Metadata = {
  title: "Page not found · Nur Wachid",
  description: "That page does not exist.",
};

export default function NotFound() {
  return <NotFoundPage />;
}
