"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { 
  UploadSimple, 
  Link as LinkIcon, 
  Trash, 
  CheckCircle, 
  SpinnerGap, 
  Image as ImageIcon 
} from "@phosphor-icons/react/ssr";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";

interface ImageUploadInputProps {
  label?: string;
  name?: string;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (url: string) => void;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  aspectRatio?: "square" | "wide";
}

export function ImageUploadInput({
  label = "Görsel",
  name,
  value: controlledValue,
  defaultValue = "",
  onChange,
  required = false,
  placeholder = "/images/placeholder.svg veya dosya yükleyin",
  helpText,
  aspectRatio = "wide",
}: ImageUploadInputProps) {
  const [internalValue, setInternalValue] = useState<string>(defaultValue || "");
  const [mode, setMode] = useState<"upload" | "media" | "url">("upload");
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentValue = controlledValue !== undefined ? controlledValue || "" : internalValue;

  const handleUpdate = (url: string) => {
    setInternalValue(url);
    if (onChange) {
      onChange(url);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("altText", label || file.name.replace(/\.[^/.]+$/, ""));

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        handleUpdate(data.url);
      } else {
        setErrorMsg(data.error || "Görsel yüklenemedi.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Bağlantı hatası oluştu.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = () => {
    handleUpdate("");
    setErrorMsg(null);
  };

  return (
    <div className="space-y-2 w-full min-w-0">
      {/* Gizli input form submit'i için */}
      {name && <input type="hidden" name={name} value={currentValue} />}

      <div className="flex flex-wrap items-center justify-between gap-2">
        {label && (
          <Label className="text-sm font-bold text-foreground">
            {label} {required && <span className="text-rose-500">*</span>}
          </Label>
        )}

        {/* Mod Seçimi (Dosya Yükle / Medyadan Seç / URL Gir) */}
        <div className="flex items-center gap-1 bg-secondary p-1 rounded-xl text-sm font-semibold text-muted-foreground">
          <button
            type="button"
            onClick={() => setMode("upload")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              mode === "upload" ? "bg-white text-foreground  font-bold" : "hover:text-foreground"
            }`}
          >
            <UploadSimple className="h-3.5 w-3.5" />
            <span>Dosya Yükle</span>
          </button>
          
          <button
            type="button"
            onClick={() => {
              setMode("media");
              setMediaPickerOpen(true);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              mode === "media" ? "bg-white text-emerald-800  font-bold" : "hover:text-foreground"
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5 text-emerald-700" />
            <span>Medyadan Seç</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("url")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              mode === "url" ? "bg-white text-foreground  font-bold" : "hover:text-foreground"
            }`}
          >
            <LinkIcon className="h-3.5 w-3.5" />
            <span>URL Gir</span>
          </button>
        </div>
      </div>

      {/* Önizleme Alanı Varsa */}
      {currentValue ? (
        <div className="bg-secondary border border-border rounded-xl p-3 flex items-center gap-3 w-full min-w-0">
          <div
            className={`relative overflow-hidden rounded-xl bg-slate-200 shrink-0 border border-border ${
              aspectRatio === "square" ? "h-14 w-14" : "h-14 w-24"
            }`}
          >
            <Image src={currentValue} alt="Görsel önizleme" fill unoptimized className="object-cover" />
          </div>

          <div className="flex-1 min-w-0 overflow-hidden">
            <div className="text-sm font-bold text-foreground flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" weight="fill" />
              <span>Görsel Seçildi</span>
            </div>
            <p className="text-sm text-muted-foreground truncate font-mono mt-0.5 max-w-full">
              {currentValue}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMediaPickerOpen(true)}
              className="text-sm rounded-xl h-8 px-2.5 bg-white hover:bg-emerald-50 text-emerald-800 hover:text-emerald-900 border-emerald-200 font-semibold cursor-pointer gap-1"
            >
              <ImageIcon className="h-3.5 w-3.5 text-emerald-700" />
              <span>Medyadan Seç</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.click();
                }
              }}
              className="text-sm rounded-xl h-8 px-2.5 bg-white hover:bg-secondary font-semibold cursor-pointer"
            >
              Yükle
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
              className="text-rose-600 hover:bg-rose-50 rounded-xl h-8 w-8 p-0 cursor-pointer"
              title="Görseli Kaldır"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="w-full min-w-0">
          {mode === "upload" || mode === "media" ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                id={`file-upload-${name || label}`}
              />

              <div
                className={`flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-emerald-500 bg-secondary hover:bg-emerald-50/30 rounded-xl p-4 text-center transition-all ${
                  uploading ? "opacity-60 pointer-events-none" : ""
                }`}
              >
                {uploading ? (
                  <div className="flex flex-col items-center gap-1.5 py-3">
                    <SpinnerGap className="h-6 w-6 text-emerald-600 animate-spin" />
                    <span className="text-sm font-bold text-emerald-800">Görsel Yükleniyor...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground py-1">
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="cursor-pointer flex flex-col items-center group"
                    >
                      <div className="h-9 w-9 rounded-full bg-white border border-border flex items-center justify-center text-foreground mb-1 group-hover:border-emerald-300 group-hover:text-emerald-700 transition-colors">
                        <UploadSimple className="h-4 w-4 text-emerald-700" weight="bold" />
                      </div>
                      <span className="text-sm font-bold text-foreground group-hover:text-emerald-800 transition-colors">
                        Fotoğraf Seçin veya Sürükleyin
                      </span>
                      <span className="text-sm text-muted-foreground">
                        PNG, JPG, WEBP, SVG veya GIF (Maks. 10MB)
                      </span>
                    </div>

                    {/* Hızlı Medyadan Seç Butonu */}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-muted-foreground font-medium">veya</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setMediaPickerOpen(true)}
                        className="rounded-xl text-sm font-bold bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-200 gap-1.5 h-8 px-3.5 cursor-pointer"
                      >
                        <ImageIcon className="h-3.5 w-3.5 text-emerald-700" />
                        <span>Medyadan Seç</span>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 w-full min-w-0">
              <Input
                type="url"
                value={currentValue}
                onChange={(e) => handleUpdate(e.target.value)}
                placeholder={placeholder}
                className="rounded-xl text-sm w-full min-w-0 bg-white border border-border p-2.5 text-foreground focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}
        </div>
      )}

      {/* Medya Seçici Modalı */}
      <MediaPickerModal
        open={mediaPickerOpen}
        onOpenChange={setMediaPickerOpen}
        onSelect={(url) => {
          handleUpdate(url);
          setMediaPickerOpen(false);
        }}
      />

      {errorMsg && <p className="text-sm font-semibold text-rose-600">{errorMsg}</p>}
      {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
    </div>
  );
}
