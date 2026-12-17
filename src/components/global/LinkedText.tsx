import React from "react";

interface LinkedTextProps {
  text: string;
  links?: Record<string, string>;
}

export default function LinkedText({ text, links = {} }: LinkedTextProps) {
  const [label, href] = Object.entries(links)[0] ?? [];
  if (!label || !text.includes(label)) return <p>{text}</p>;

  const start = text.indexOf(label);
  return (
    <p>
      {text.slice(0, start)}
      <a
        href={href}
        target={href.startsWith("/") ? undefined : "_blank"}
        rel="noopener noreferrer"
        className="underline"
      >
        {label}
      </a>
      {text.slice(start + label.length)}
    </p>
  );
}
