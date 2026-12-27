"use client";

import { useEffect, useRef } from "react";

export function IyzicoCheckoutForm({ content }: { content: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const template = document.createElement("template");
    template.innerHTML = content;

    template.content.childNodes.forEach((node) => {
      if (node.nodeName === "SCRIPT") {
        const script = document.createElement("script");
        const source = node as HTMLScriptElement;
        if (source.src) script.src = source.src;
        script.text = source.textContent ?? "";
        container.appendChild(script);
      } else {
        container.appendChild(node.cloneNode(true));
      }
    });

    return () => {
      container.innerHTML = "";
    };
  }, [content]);

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4">
      <div id="iyzipay-checkout-form" className="responsive" ref={containerRef} />
    </div>
  );
}
