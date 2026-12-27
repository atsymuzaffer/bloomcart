"use client";

import { useState } from "react";
import {
  WhatsappLogo,
  FacebookLogo,
  XLogo,
  ShareNetwork,
  Check,
  Link as LinkIcon,
} from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";

export function SocialShareButtons({
  title,
  url,
}: {
  title: string;
  url?: string;
}) {
  const [copied, setCopied] = useState(false);

  const currentUrl =
    typeof window !== "undefined" ? url || window.location.href : url || "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(`${title} - ${currentUrl}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  const shareFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`,
      "_blank"
    );
  };

  const shareX = () => {
    const text = encodeURIComponent(`${title} - Florist Commerce`);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(currentUrl)}`,
      "_blank"
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100">
      <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 mr-1">
        <ShareNetwork className="h-4 w-4 text-emerald-700" />
        Paylaş:
      </span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={shareWhatsApp}
        className="h-8 rounded-full border-slate-200 text-xs text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 gap-1.5 px-3"
      >
        <WhatsappLogo className="h-4 w-4 text-emerald-600" />
        WhatsApp
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={shareX}
        className="h-8 rounded-full border-slate-200 text-xs text-slate-700 hover:bg-slate-50 gap-1.5 px-3"
      >
        <XLogo className="h-3.5 w-3.5" />
        X (Twitter)
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={shareFacebook}
        className="h-8 rounded-full border-slate-200 text-xs text-blue-700 hover:bg-blue-50 gap-1.5 px-3"
      >
        <FacebookLogo className="h-4 w-4 text-blue-600" />
        Facebook
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleCopy}
        className="h-8 rounded-full border-slate-200 text-xs text-slate-700 hover:bg-slate-50 gap-1.5 px-3"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            <span className="text-emerald-700 font-medium">Kopyalandı!</span>
          </>
        ) : (
          <>
            <LinkIcon className="h-3.5 w-3.5 text-slate-500" />
            <span>Bağlantıyı Kopyala</span>
          </>
        )}
      </Button>
    </div>
  );
}
