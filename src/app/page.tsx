import { getAlbums, getSite } from "@/lib/site";
import { prisma } from "@/lib/prisma";
import {
  HeroSection,
  PhotoGallery,
  CurrentlySection,
  PastSection,
  RandomSection,
  FavoritesSection,
} from "@/components/homepage";

export const dynamic = "force-dynamic";

export default async function Home() {
  const items = await prisma.homepageItem.findMany({ where: { section: { in: ["currently", "past", "random"] } }, orderBy: { sortOrder: "asc" } });

  const currently = items
    .filter((i) => i.section === "currently")
    .map((i) => ({
      text: i.text,
      ...(i.linkKey && i.linkUrl ? { links: { [i.linkKey]: i.linkUrl } } : {}),
    }));

  const past = items
    .filter((i) => i.section === "past")
    .map((i) => ({
      text: i.text,
      ...(i.linkKey && i.linkUrl ? { links: { [i.linkKey]: i.linkUrl } } : {}),
    }));

  const random = items
    .filter((i) => i.section === "random")
    .map((i) => ({ text: i.text, link: i.link! }));

  const { gallery } = await getAlbums();
  const { homepage } = await getSite();

  return (
    <div className="container lg:mx-auto lg:w-2xl p-4">
      <HeroSection />
      <PhotoGallery images={gallery} />
      <CurrentlySection title={homepage.currently} items={currently} />
      <PastSection title={homepage.past} items={past} />
      <RandomSection title={homepage.random} items={random} />
      <FavoritesSection />
    </div>
  );
}
