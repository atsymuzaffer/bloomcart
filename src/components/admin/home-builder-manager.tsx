"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp } from "@phosphor-icons/react/ssr";
import { ImageUploadInput } from "@/components/admin/image-upload-input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { field, useSubmit } from "@/hooks/use-submit";
import { createHomeSection, deleteHomeSection, resetHomeLayout, startHomeLayout, updateHomeSection, updateHomeSectionOrder } from "@/lib/actions/home-builder";
import { HOME_SECTIONS, cleanSectionTitle, type HomeSectionType } from "@/lib/constants/home-sections";

interface Section { id: string; type: string; title: string | null; subtitle: string | null; image: string | null; isActive: boolean }

export function HomeBuilderManager({ sections }: { sections: Section[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<string | null>(null);
  const run = (action: () => Promise<unknown>) => startTransition(async () => { await action(); router.refresh(); });
  const missing = (Object.keys(HOME_SECTIONS) as HomeSectionType[]).filter((type) => !sections.some((section) => section.type === type));

  if (sections.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-white p-8">
        <p className="mb-5 text-lg">Ana sayfa şu anda hazır düzeni gösteriyor. Değiştirmek için düzenlemeyi başlatın.</p>
        <Button disabled={pending} onClick={() => run(startHomeLayout)}>Düzenlemeye başla</Button>
      </div>
    );
  }
  const move = (index: number, by: number) => {
    const ids = sections.map((section) => section.id);
    [ids[index], ids[index + by]] = [ids[index + by], ids[index]];
    run(() => updateHomeSectionOrder(ids));
  };
  return (
    <div className="space-y-5">
      <ol className="divide-y divide-border rounded-xl border border-border bg-white">
        {sections.map((section, index) => {
          const config = HOME_SECTIONS[section.type as HomeSectionType] as (typeof HOME_SECTIONS)[HomeSectionType] | undefined;
          const label = config?.label ?? section.type;
          return (
            <li key={section.id} className="p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex">
                  <Button variant="ghost" size="icon" aria-label={`${label} yukarı`} disabled={pending || index === 0} onClick={() => move(index, -1)}><ArrowUp className="size-4" /></Button>
                  <Button variant="ghost" size="icon" aria-label={`${label} aşağı`} disabled={pending || index === sections.length - 1} onClick={() => move(index, 1)}><ArrowDown className="size-4" /></Button>
                </div>
                <div className="min-w-48 flex-1"><p className="font-semibold">{label}</p><p className="text-muted-foreground">{config?.description ?? "Bu bölüm artık kullanılmıyor, silebilirsiniz."}</p></div>
                {config && config.fields.length > 0 && <Button variant="outline" size="sm" onClick={() => setEditing(editing === section.id ? null : section.id)}>Düzenle</Button>}
                <Button variant="ghost" size="sm" disabled={pending} onClick={() => window.confirm(`${label} bölümü kaldırılsın mı?`) && run(() => deleteHomeSection(section.id))}>Kaldır</Button>
                <Switch aria-label={`${label} görünsün`} checked={section.isActive} disabled={pending} onCheckedChange={(isActive) => run(() => updateHomeSection(section.id, { isActive }))} />
              </div>
              {editing === section.id && config && <SectionForm section={section} fields={config.fields} onClose={() => { setEditing(null); router.refresh(); }} />}
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        {missing.map((type) => <Button key={type} variant="outline" disabled={pending} onClick={() => run(() => createHomeSection(type))}>{HOME_SECTIONS[type].label} ekle</Button>)}
        <Button variant="ghost" disabled={pending} onClick={() => window.confirm("Tüm bölümler hazır düzene dönsün mü? Başlıklarınız silinir.") && run(resetHomeLayout)}>Hazır düzene dön</Button>
      </div>
    </div>
  );
}

function SectionForm({ section, fields, onClose }: { section: Section; fields: readonly string[]; onClose: () => void }) {
  const { pending, result, submit } = useSubmit();
  const [image, setImage] = useState(section.image ?? "");
  return (
    <form className="mt-4 space-y-4 rounded-lg bg-secondary p-5" onSubmit={submit((data) => updateHomeSection(section.id, {
      ...(fields.includes("title") ? { title: field(data, "title") } : {}),
      ...(fields.includes("subtitle") ? { subtitle: field(data, "subtitle") } : {}),
      ...(fields.includes("image") ? { image } : {}),
    }), onClose)}>
      {fields.includes("title") && <Field label="Başlık" htmlFor={`title-${section.id}`} hint="Boş bırakırsanız hazır başlık görünür."><Input id={`title-${section.id}`} name="title" defaultValue={cleanSectionTitle(section.title) ?? ""} /></Field>}
      {fields.includes("subtitle") && <Field label="Alt metin" htmlFor={`subtitle-${section.id}`}><Input id={`subtitle-${section.id}`} name="subtitle" defaultValue={section.subtitle ?? ""} /></Field>}
      {fields.includes("image") && <ImageUploadInput label="Görsel" value={image} onChange={setImage} />}
      <FormMessage result={result} />
      <Button type="submit" disabled={pending}>Kaydet</Button>
    </form>
  );
}
