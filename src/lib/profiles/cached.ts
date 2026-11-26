import { cacheLife } from "next/cache";
import { profileCacheLife, readProfile } from "./load";

export async function getProfile(username: string) {
  "use cache";
  const result = await readProfile(username.toLowerCase());
  const life = profileCacheLife(result);
  if (life === "seconds") cacheLife("seconds");
  else if (life === "minutes") cacheLife("minutes");
  else cacheLife("hours");
  return result;
}
