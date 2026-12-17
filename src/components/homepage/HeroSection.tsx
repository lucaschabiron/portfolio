import { getSite } from "@/lib/site";

export default async function HeroSection() {
  const { homepage } = await getSite();
  return (
    <section>
      <h1 className="font-bold text-xl mb-4">{homepage.greeting}</h1>
      <p className="tracking-wider whitespace-pre-line">{homepage.bio}</p>
    </section>
  );
}
