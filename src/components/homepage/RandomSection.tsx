interface RandomItem {
  link: string;
  text: string;
}

interface RandomSectionProps {
  title: string;
  items: RandomItem[];
}

export default function RandomSection({ title, items }: RandomSectionProps) {
  return (
    <section>
      <h2 className="font-bold text-lg mt-8 mb-4">{title}</h2>
      {items.map((item, i) => (
        <div key={i} className="mb-2">
          <a href={item.link} target="_blank">
            {item.text}
          </a>
        </div>
      ))}
    </section>
  );
}
