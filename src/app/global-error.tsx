"use client";

import { useEffect } from "react";

// Kök düzen çöktüğünde stiller de yüklenmeyebileceği için satır içi stil kullanılır
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <html lang="tr">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: "34rem", margin: "15vh auto", padding: "0 1rem" }}>
        <h1>Mağaza şu anda açılamıyor</h1>
        <p>Birkaç dakika sonra tekrar deneyin.</p>
        <button type="button" onClick={reset} style={{ padding: "0.75rem 1.5rem", fontSize: "1rem" }}>Yeniden dene</button>
      </body>
    </html>
  );
}
