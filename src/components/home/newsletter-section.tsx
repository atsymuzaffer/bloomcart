"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle, EnvelopeSimple } from "@phosphor-icons/react/ssr";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <section className="bg-slate-900 text-white py-8 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center shrink-0">
              <EnvelopeSimple className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-sm sm:text-base font-bold text-white leading-tight">
                Özel Gün Hatırlatmaları &amp; %10 Hoş Geldin İndirimi
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Bültene katılın; sevdiklerinizin özel günlerini hatırlatalım, dönemsel kampanyalardan ilk siz haberdar olun.
              </p>
            </div>
          </div>

          <div className="w-full lg:w-auto lg:min-w-[380px]">
            {submitted ? (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-950 border border-emerald-800 px-4 py-2.5 text-xs text-emerald-300">
                <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Kaydınız alındı! Kupon kodunuz: <strong>BAHAR10</strong></span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (email.trim()) setSubmitted(true);
                }}
                className="flex gap-2"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  E-posta adresiniz
                </label>
                <Input
                  id="newsletter-email"
                  type="email"
                  required
                  placeholder="E-posta adresinizi girin..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 rounded-xl text-xs h-10"
                />
                <Button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10 px-5 rounded-xl shrink-0 shadow-xs"
                >
                  Kaydol
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

