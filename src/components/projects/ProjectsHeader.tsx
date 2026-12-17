import { getSite } from "@/lib/site";

export default async function ProjectsHeader() {
  const { pages } = await getSite();
  return (
    <>
      <h1 className="text-3xl font-bold mb-2">{pages.projectsHeading}</h1>
      <p className="text-neutral-600 dark:text-neutral-400 mb-6">
        {pages.introduction}{" "}
        {pages.profileUrl && <a href={pages.profileUrl} className="underline">{pages.profileLabel}</a>}
      </p>
    </>
  );
}
