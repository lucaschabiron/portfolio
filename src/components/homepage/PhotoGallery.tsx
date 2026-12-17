import Image from "next/image";
import type { Photo } from "@/lib/site";

export default function PhotoGallery({ images }: { images: Photo[] }) {
  if (!images.length) return null;
  return (
    <section className="py-4 grid grid-cols-2 md:grid-cols-3 gap-4">
      {images.map((pic, i) => (
        <Image
          key={pic.src}
          src={pic.src}
          alt={pic.alt}
          width={200}
          height={200}
          className={`w-full h-[200px] object-cover rounded-lg ${i >= 2 ? "hidden md:block" : ""}`}
        />
      ))}
    </section>
  );
}
