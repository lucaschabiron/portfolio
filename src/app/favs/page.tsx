import { FavoriteGrid, FavoriteHeader } from "@/components/favs";
import { getAlbums, getSite } from "@/lib/site";

export default async function FavsPage() {
  const { favorites } = await getAlbums();
  const { pages } = await getSite();
  return (
    <div className="container mx-auto max-w-6xl p-4">
      <FavoriteHeader title={pages.favoritesHeading} description={pages.favoritesDescription} />
      <FavoriteGrid items={favorites} />
    </div>
  );
}
