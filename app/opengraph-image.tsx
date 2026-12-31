import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Sprinter Studio. What did we try? What did we stop?";
export const size = { width:1200, height:630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const image = await readFile(join(process.cwd(), "public/share/studio.png"));
  return new Response(new Uint8Array(image), {headers:{"Content-Type":contentType}});
}
