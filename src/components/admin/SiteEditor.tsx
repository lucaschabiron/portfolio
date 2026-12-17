"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Albums, Photo, Site } from "@/lib/site";

type Data = { site: Site; albums: Albums; originals: Albums };
type Fetcher = (url: string, options?: RequestInit) => Promise<Response>;
const field = "w-full min-w-0 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-1.5 bg-transparent";

async function resize(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.84);
}

export default function SiteEditor({ fetcher, photos }: { fetcher: Fetcher; photos: boolean }) {
  const [data, setData] = useState<Data>();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetcher("/api/admin/site").then(async res => {
      if (!res.ok) throw Error();
      setData(await res.json());
    }).catch(() => setStatus("Could not load settings."));
  }, [fetcher]);

  if (!data) return <p>{status || "Loading…"}</p>;
  const { site, albums, originals } = data;

  async function save() {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetcher("/api/admin/site", {
        method: "PUT", body: JSON.stringify(photos ? { albums } : { site }),
      });
      const result = await res.json();
      if (!res.ok) return setStatus(result.error || "Could not save.");
      if (photos) setData({ site, albums: result, originals });
      setStatus("Saved");
    } catch {
      setStatus("Could not save. Try again with fewer photos.");
    } finally {
      setBusy(false);
    }
  }

  function album(name: keyof Albums) {
    const list = albums[name];
    const gallery = name === "gallery";
    function update(items: Photo[]) {
      setStatus("");
      setData({ site, originals, albums: { ...albums, [name]: items } });
    }
    function move(i: number, step: number) {
      const items = [...list];
      items.splice(i + step, 0, ...items.splice(i, 1));
      update(items);
    }
    function upload(i: number) {
      return (
        <label className="cursor-pointer underline focus-within:ring">
          {i === list.length ? "+ Add photo" : "Replace"}
          <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp"
            onChange={async e => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setBusy(true);
              try {
                const items = [...list];
                items[i] = { src: await resize(file), alt: "", featured: list[i]?.featured ?? false };
                update(items);
              } catch {
                setStatus("Could not read the image. Choose a JPEG, PNG or WebP.");
              } finally {
                setBusy(false);
              }
            }} />
        </label>
      );
    }
    return (
      <section className="space-y-3" key={name}>
        <h3 className="font-semibold">{gallery ? "Homepage photos" : "Favorites"}</h3>
        <p className="text-neutral-500">{gallery
          ? "Choose a photo for link previews. The first two photos appear on mobile."
          : "Check the images to show on the homepage. All appear on /favs."}</p>
        {list.map((photo, i) => (
          <div className="flex items-center gap-3" key={i}>
            <Image unoptimized src={photo.src} alt={photo.alt} width={80} height={80} className="size-20 rounded object-cover" />
            <div className="min-w-0 flex-1 space-y-1">
              <input className={field} value={photo.alt} placeholder="Describe this image" aria-label={name + " alt text " + (i + 1)}
                onChange={e => update(list.map((p, j) => j === i ? { ...p, alt: e.target.value } : p))} />
              <div className="flex gap-3 items-center flex-wrap text-xs">
                <label><input type="checkbox" checked={photo.featured}
                  onChange={e => update(list.map((p, j) => ({
                    ...p, featured: j === i ? e.target.checked : gallery ? false : p.featured,
                  })))} /> {gallery ? "Link preview" : "Homepage"}</label>
                {upload(i)}
                <button disabled={!i} aria-label="Move up" onClick={() => move(i, -1)}>↑</button>
                <button disabled={i === list.length - 1} aria-label="Move down" onClick={() => move(i, 1)}>↓</button>
                <button className="text-red-500" onClick={() => update(list.filter((_, j) => i !== j))}>Remove</button>
              </div>
            </div>
          </div>
        ))}
        <div className="flex gap-4 flex-wrap">
          {upload(list.length)}
          <select aria-label={"Restore original " + name} className="max-w-full bg-transparent" value="" onChange={e => {
            if (e.target.value) update([...list, { ...originals[name][Number(e.target.value)], featured: false }]);
          }}>
            <option value="">Add an original photo…</option>
            {originals[name].map((p, i) => <option key={i} value={i} disabled={list.some(item => item.src === p.src)}>{p.alt}</option>)}
          </select>
        </div>
      </section>
    );
  }

  return (
    <fieldset disabled={busy} className="space-y-6 text-sm min-w-0 [&_button:disabled]:opacity-30">
      {photos ? <>{album("gallery")}{album("favorites")}</> :
        Object.entries(site).map(([group, fields]) => (
          <section key={group} className="grid gap-3 sm:grid-cols-2">
            <h3 className="capitalize font-semibold col-span-full">{group}</h3>
            {Object.entries(fields).map(([key, value]) => {
              const multiline = /bio|description|introduction/i.test(key);
              const Input = multiline ? "textarea" : "input";
              return (
                <label key={key} className={multiline ? "col-span-full" : "min-w-0"}>
                  <span className="block mb-1 capitalize">{key.replace(/[A-Z]/g, " $&")}</span>
                  <Input className={field} value={value as string} rows={3}
                    onChange={e => {
                      setStatus("");
                      setData({ ...data, site: { ...site, [group]: { ...fields, [key]: e.target.value } } });
                    }} />
                </label>
              );
            })}
          </section>
        ))}
      <div className="sticky bottom-0 flex items-center gap-3 py-3 bg-neutral-50 dark:bg-neutral-900">
        <button onClick={save} className="bg-neutral-900 text-white dark:bg-white dark:text-black rounded px-4 py-2">
          {busy ? "…" : "Save"}
        </button>
        <span role="status">{status}</span>
      </div>
    </fieldset>
  );
}
