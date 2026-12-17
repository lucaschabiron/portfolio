import { prisma } from "@/lib/prisma";
import { defaults, getSite, getAlbums, defaultAlbums, type Albums } from "@/lib/site";

function authorized(req: Request) {
  return process.env.ADMIN_KEY && req.headers.get("x-admin-key") === process.env.ADMIN_KEY;
}

export async function GET(req: Request) {
  if (!authorized(req)) return new Response(null, { status: 401 });
  return Response.json({ site: await getSite(), albums: await getAlbums(), originals: defaultAlbums() });
}

export async function PUT(req: Request) {
  if (!authorized(req)) return new Response(null, { status: 401 });
  const { site, albums }: { site: Record<string, Record<string, string>>; albums: Albums } = await req.json();
  const invalid = (error: string) => Response.json({ error }, { status: 400 });

  if (site && albums) return invalid("Save one tab at a time");
  if (site) {
    for (const [group, fields] of Object.entries(defaults)) {
      for (const key of Object.keys(fields)) {
        const value = site[group]?.[key];
        if (typeof value !== "string" || value.length > 5000) return invalid("Check " + key);
        if (key.endsWith("Url") && value && !/^https?:\/\//i.test(value)) return invalid("Use http or https for " + key);
      }
    }
  } else if (albums && Array.isArray(albums.gallery) && Array.isArray(albums.favorites)) {
    const originals = defaultAlbums();
    const allowed = new Set([...originals.gallery, ...originals.favorites].map(p => p.src));
    const uploads = await prisma.homepageItem.findMany({ where: { section: "image" }, select: { id: true } });
    for (const { id } of uploads) allowed.add("/api/photos/" + id);
    for (const photo of [...albums.gallery, ...albums.favorites]) {
      if (typeof photo?.alt !== "string" || typeof photo.featured !== "boolean" || typeof photo.src !== "string")
        return invalid("Invalid photo");
      if (allowed.has(photo.src)) continue;
      if (!photo.src.startsWith("data:image/jpeg;base64,/9j/") || photo.src.length > 1500000)
        return invalid("Choose a smaller JPEG, PNG or WebP image.");
    }
  } else return invalid("Missing settings");

  const section = site ? "site" : "albums";
  await prisma.$transaction(async tx => {
    if (!site) {
      const keep: number[] = [];
      for (const photo of [...albums.gallery, ...albums.favorites]) {
        if (photo.src.startsWith("data:")) {
          const image = await tx.homepageItem.create({
            data: { section: "image", text: photo.src.split(",")[1] }, select: { id: true },
          });
          photo.src = "/api/photos/" + image.id;
        }
        if (photo.src.startsWith("/api/photos/")) keep.push(Number(photo.src.split("/").pop()));
      }
      await tx.homepageItem.deleteMany({ where: { section: "image", id: { notIn: keep } } });
    }
    // Negative IDs keep these singleton records separate from auto-incremented items.
    const id = site ? -1 : -2;
    const text = JSON.stringify(site || albums);
    await tx.homepageItem.upsert({
      where: { id }, create: { id, section, text }, update: { text },
    });
  });
  return Response.json(site || albums);
}
