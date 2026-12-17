import { cache } from "react";
import { readdirSync } from "node:fs";
import { prisma } from "./prisma";
import lucas from "@/public/lucas.jpeg";
import kyushu from "@/public/kyushu.jpeg";
import mountain from "@/public/m.jpeg";

export const defaults = {
  identity: {
    firstName: "lucas", lastName: "chabiron",
    title: "lucas chabiron", description: "lucas , software engineer",
    home: "home", writing: "writing", projects: "projects",
  },
  homepage: {
    greeting: "hi i'm lucas 🇫🇷😄",
    bio: "twenty-something software engineer based in france. i'm very passionate about building things and i love to learn.\nright now i'm probably coding, reading, or watching anime.",
    currently: "currently", past: "past", random: "random",
    favorites: "my favorites", favoritesLink: "click here",
  },
  pages: {
    projectsHeading: "projects", introduction: "Here are some of my projects. You can find more on",
    profileLabel: "@github/lucaschabiron", profileUrl: "https://github.com/lucaschabiron",
    writingHeading: "writing", favoritesHeading: "favorites",
    favoritesDescription: "A random collection of moments and inspirations",
    notFound: "404 - Page Not Found",
  },
  footer: {
    copyright: "lucas chabiron", githubLabel: "GitHub", githubUrl: "https://github.com/lucaschabiron",
    linkedinLabel: "LinkedIn", linkedinUrl: "", emailLabel: "Email", email: "contact@lucaschabiron.com",
  },
};

export type Site = typeof defaults;
export type Photo = { src: string; alt: string; featured: boolean };
export type Albums = { gallery: Photo[]; favorites: Photo[] };

export const getSite = cache(async (): Promise<Site> => {
  const item = await prisma.homepageItem.findFirst({ where: { section: "site", id: -1 } });
  if (!item) return defaults;
  const stored = JSON.parse(item.text);
  return Object.fromEntries(Object.entries(defaults).map(([group, fields]) =>
    [group, { ...fields, ...stored[group] }]
  )) as Site;
});

const originals = [lucas, kyushu, mountain];

export function defaultAlbums(): Albums {
  return {
    gallery: originals.map((image, i) => ({
      src: image.src, featured: i === 1,
      alt: ["me at the entrance to saga university", "a quiet street in kyushu under a blue sky", "a rocky mountain trail in the sun"][i],
    })),
    favorites: readdirSync("public/favourites/images")
      .filter(file => /\.(jpe?g|png|gif|webp|svg)$/i.test(file))
      .map(file => ({
        src: "/favourites/images/" + file, alt: file.split(".")[0].replaceAll("-", " "), featured: false,
      })),
  };
}

export const getAlbums = cache(async (): Promise<Albums> => {
  const row = await prisma.homepageItem.findFirst({ where: { section: "albums", id: -2 } });
  if (!row) return defaultAlbums();
  const albums: Albums = JSON.parse(row.text);
  for (const photo of albums.gallery) {
    // Next.js fingerprints can change between builds.
    const original = originals.find(image => image.src.split(".")[0] === photo.src.split(".")[0]);
    if (original) photo.src = original.src;
  }
  return albums;
});
