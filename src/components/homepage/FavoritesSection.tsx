import Image from "next/image";
import Link from "next/link";
import { getAlbums, getSite } from "@/lib/site";

export default async function FavoritesSection() {
  const { homepage } = await getSite();
  const { favorites } = await getAlbums();
  if (!favorites.length) return null;
  return (
    <section>
      <h2 className="font-bold text-lg mt-8 mb-4">{homepage.favorites}</h2>
      <Link href="/favs" className="inline-block hover:underline">
        <span className="flex flex-wrap gap-3 empty:hidden mb-3">
          {favorites.filter(p => p.featured).map(({ src, alt }) => (
            <Image key={src} src={src} alt={alt} width={72} height={72}
              className="w-16 sm:w-18 aspect-square rounded-md object-cover" />
          ))}
        </span>
        {homepage.favoritesLink}
      </Link>
    </section>
  );
}
