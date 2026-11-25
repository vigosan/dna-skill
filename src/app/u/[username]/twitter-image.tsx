import { listProfiles } from "@/features/profiles/load";
import { renderProfileCard } from "./opengraph-image";

export const size = { width: 1200, height: 675 };
export const contentType = "image/png";
export const alt = "Developer DNA card";

export async function generateStaticParams() {
  return (await listProfiles()).map((username) => ({ username }));
}

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  return renderProfileCard((await params).username, size);
}
