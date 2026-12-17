import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || Number(id) > 2147483647) return new Response(null, { status: 404 });
  const photo = await prisma.homepageItem.findFirst({
    where: { section: "image", id: Number(id) }, select: { text: true },
  });
  if (!photo) return new Response(null, { status: 404 });
  return new Response(Buffer.from(photo.text, "base64"), {
    headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=3600" },
  });
}
