import { getSite } from "@/lib/site";

export default async function NotFound() {
  const { pages } = await getSite();
  return (
    <div className="m-auto">
      <p>{pages.notFound}</p>
      <p></p>
    </div>
  );
}
