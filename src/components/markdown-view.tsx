import { parseBlocks } from "@/lib/markdown";

function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
          return (
            <code key={index} className="rounded bg-paper px-1 py-0.5 text-[0.92em]">
              {part.slice(1, -1)}
            </code>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

export function MarkdownView({ source }: { source: string }) {
  const blocks = parseBlocks(source);
  return (
    <div className="space-y-3 text-[15px] leading-7 text-ink">
      {blocks.map((block, index) => {
        if (block.type === "h1") {
          return (
            <h1 key={index} className="text-2xl font-semibold tracking-tight">
              <RichText text={block.text} />
            </h1>
          );
        }
        if (block.type === "h2") {
          return (
            <h2 key={index} className="pt-2 text-lg font-semibold">
              <RichText text={block.text} />
            </h2>
          );
        }
        if (block.type === "h3") {
          return (
            <h3 key={index} className="font-semibold">
              <RichText text={block.text} />
            </h3>
          );
        }
        if (block.type === "ul" || block.type === "ol") {
          const Tag = block.type === "ul" ? "ul" : "ol";
          return (
            <Tag key={index} className={`space-y-1 pl-5 ${block.type === "ul" ? "list-disc" : "list-decimal"}`}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <RichText text={item} />
                </li>
              ))}
            </Tag>
          );
        }
        if (block.type === "p") {
          return (
            <p key={index}>
              <RichText text={block.text} />
            </p>
          );
        }
        return null;
      })}
    </div>
  );
}
