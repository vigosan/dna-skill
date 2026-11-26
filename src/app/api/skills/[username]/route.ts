import { zipSync } from "fflate";
import { getProfile } from "@/lib/profiles/cached";

export async function GET(request: Request, { params }: RouteContext<"/api/skills/[username]">) {
  const { username } = await params;
  const result = await getProfile(username);
  if (result.status !== "ok") return new Response("Not found", { status: 404 });
  const { profile } = result;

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

  const encoder = new TextEncoder();
  const zip = zipSync(Object.fromEntries(result.package.map((file) => [file.path, encoder.encode(file.content)])));
  return new Response(zip, {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="dna-${username}-skills.zip"`,
    },
  });
}
