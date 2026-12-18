import type { ReactNode } from "react";
import type { Json } from "@/types/database";

type JsonRecord = { [key: string]: Json | undefined };

function asRecord(value: Json | undefined): JsonRecord | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
  return value;
}

function safeHref(value: Json | undefined) {
  if (typeof value !== "string") return undefined;
  if (value.startsWith("#")) return value;
  if (value.startsWith("/") && !value.startsWith("//")) return value;

  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return value;
  } catch {
    console.error("[blog] Ignoring an invalid rich-text link.");
  }
  return undefined;
}

function renderText(node: JsonRecord, key: string): ReactNode {
  let result: ReactNode = typeof node.text === "string" ? node.text : "";
  const marks = Array.isArray(node.marks) ? node.marks : [];

  marks.forEach((value, index) => {
    const mark = asRecord(value);
    if (!mark || typeof mark.type !== "string") return;
    switch (mark.type) {
      case "bold":
        result = <strong key={`${key}-bold-${index}`}>{result}</strong>;
        break;
      case "italic":
        result = <em key={`${key}-italic-${index}`}>{result}</em>;
        break;
      case "strike":
        result = <s key={`${key}-strike-${index}`}>{result}</s>;
        break;
      case "underline":
        result = <u key={`${key}-underline-${index}`}>{result}</u>;
        break;
      case "code":
        result = (
          <code key={`${key}-code-${index}`} className="rounded bg-muted px-1.5 py-0.5">
            {result}
          </code>
        );
        break;
      case "link": {
        const href = safeHref(asRecord(mark.attrs)?.href);
        if (href) {
          result = (
            <a
              key={`${key}-link-${index}`}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noreferrer" : undefined}
              className="font-medium text-secondary underline underline-offset-4"
            >
              {result}
            </a>
          );
        }
        break;
      }
    }
  });
  return result;
}

function renderNode(value: Json, key: string): ReactNode {
  const node = asRecord(value);
  if (!node || typeof node.type !== "string") return null;
  if (node.type === "text") return renderText(node, key);

  const children = Array.isArray(node.content)
    ? node.content.map((child, index) => renderNode(child, `${key}-${index}`))
    : [];
  const attrs = asRecord(node.attrs);

  switch (node.type) {
    case "doc":
      return <>{children}</>;
    case "paragraph":
      return <p className="leading-8 text-foreground/90">{children}</p>;
    case "heading":
      if (attrs?.level === 2) {
        return <h2 className="text-2xl font-bold tracking-tight text-primary">{children}</h2>;
      }
      if (attrs?.level === 4) {
        return <h4 className="text-lg font-bold text-primary">{children}</h4>;
      }
      return <h3 className="text-xl font-bold tracking-tight text-primary">{children}</h3>;
    case "bulletList":
      return <ul className="list-disc space-y-2 pl-6 leading-7 text-foreground/90">{children}</ul>;
    case "orderedList":
      return (
        <ol className="list-decimal space-y-2 pl-6 leading-7 text-foreground/90">{children}</ol>
      );
    case "listItem":
      return <li>{children}</li>;
    case "blockquote":
      return (
        <blockquote className="border-l-4 border-accent pl-5 text-lg italic leading-relaxed text-muted-foreground">
          {children}
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre className="overflow-x-auto rounded-xl bg-muted p-4 text-sm">
          <code>{children}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr className="border-border" />;
    case "hardBreak":
      return <br />;
    default:
      return <>{children}</>;
  }
}

export function PostContent({ content }: { content: Json }) {
  return <div className="space-y-5">{renderNode(content, "post-content")}</div>;
}
