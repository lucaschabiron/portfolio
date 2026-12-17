import { getSite } from "@/lib/site";

export default async function Footer() {
  const { footer } = await getSite();
  const links = [
    [footer.githubLabel, footer.githubUrl],
    [footer.linkedinLabel, footer.linkedinUrl],
    [footer.emailLabel, footer.email && "mailto:" + footer.email],
  ];
  return (
    <footer className="w-full border-t border-neutral-200 dark:border-neutral-700 py-4 mt-8 flex flex-col items-center text-sm">
      <div className="flex flex-wrap gap-4 mb-2">
        {links.map(([label, url]) => url && label && (
          <a key={url} href={url} className="hover:underline smooth-transition">{label}</a>
        ))}
      </div>
      <div className="text-neutral-500 dark:text-neutral-400">
        © {new Date().getFullYear()} {footer.copyright}
      </div>
    </footer>
  );
}
