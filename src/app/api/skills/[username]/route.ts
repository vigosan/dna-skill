import { zipSync } from "fflate";
import { loadProfile, packageFiles } from "@/features/profiles/load";

export async function GET(request: Request, { params }: RouteContext<"/api/skills/[username]">) {
  const { username } = await params;
  const profile = await loadProfile(username);
  if (!profile) return new Response("Not found", { status: 404 });

  const skillName = new URL(request.url).searchParams.get("skill");
  if (skillName) {
    const skill = profile.skills.find((candidate) => candidate.name === skillName);
    if (!skill) return new Response("Not found", { status: 404 });
    return new Response(skill.content, {
      headers: {
        "content-type": "text/markdown; charset=utf-8",
        "content-disposition": `attachment; filename="${skill.name}-SKILL.md"`,
      },
    });
  }

  const files = (await packageFiles(username)) ?? [];
  const zip = zipSync(Object.fromEntries(files.map((file) => [file.path, new Uint8Array(file.content)])));
  return new Response(zip, {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="dna-${username}-skills.zip"`,
    },
  });
}
