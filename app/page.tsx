import { HomeClient } from "../components/home-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function HomePage() {
  return <HomeClient />;
}