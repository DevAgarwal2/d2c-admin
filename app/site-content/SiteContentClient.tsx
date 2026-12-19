"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { IKContext, IKUpload } from "imagekitio-react";
import { toast } from "sonner";
import {
  Building2,
  Home,
  Image as ImageIcon,
  Loader2,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { saveSiteContent } from "@/app/actions";
import type { SiteContent } from "@/lib/site-content";

type ProductOption = {
  id: string;
  title: string;
  image_url?: string | null;
};

const TABS = [
  { id: "brand", label: "Brand & Contact", icon: Building2 },
  { id: "hero", label: "Hero", icon: Home },
  { id: "home", label: "Home Sections", icon: Palette },
  { id: "craft", label: "Craft Story", icon: ImageIcon },
  { id: "reels", label: "Reels Copy", icon: Video },
] as const;

type TabId = (typeof TABS)[number]["id"];

const textareaClass =
  "flex min-h-[92px] w-full rounded-[2px] border border-ink/20 bg-cream-soft px-3 py-2 text-sm text-ink shadow-none placeholder:text-ink/40 transition-[border-color,box-shadow] focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/35";

function FieldHint({ children }: { children: React.ReactNode }) {
  return <p className="text-xs leading-relaxed text-ink/55">{children}</p>;
}

function ImageField({
  label,
  value,
  onChange,
  hint,
  previewClass = "aspect-[4/5]",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  previewClass?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const inputId = useMemo(() => `upload-${Math.random().toString(36).slice(2)}`, []);

  const authenticator = useCallback(async () => {
    const response = await fetch("/api/imagekit/auth");
    if (!response.ok) throw new Error("Authentication failed");
    return response.json();
  }, []);

  const previewSrc = useMemo(() => {
    if (!value) return "";
    if (value.includes("ik.imagekit.io") && !value.includes("?")) {
      return `${value}?tr=w-500,q-78`;
    }
    return value;
  }, [value]);

  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{label}</Label>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className={`relative w-full shrink-0 overflow-hidden border border-ink/15 bg-sand/40 sm:w-40 ${previewClass}`}>
          {previewSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewSrc} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full min-h-[120px] items-center justify-center text-xs text-ink/45">
              No image selected
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2.5">
          <IKUpload
            fileName="site-content-image"
            useUniqueFileName
            isPrivateFile={false}
            folder="/site"
            accept="image/*"
            className="hidden"
            id={inputId}
            onUploadStart={() => setUploading(true)}
            onError={(error: unknown) => {
              console.error(error);
              setUploading(false);
              toast.error("Image upload failed. Try a smaller file or paste a URL.");
            }}
            onSuccess={(response: any) => {
              setUploading(false);
              if (response?.url) {
                onChange(response.url);
                toast.success("Image uploaded — remember to save.");
              }
            }}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => document.getElementById(inputId)?.click()}
              disabled={uploading}
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? "Uploading…" : "Upload image"}
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
                Clear
              </Button>
            )}
          </div>
          <Input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Or paste an image URL (ImageKit or /images/...)"
          />
          <FieldHint>
            {hint || "Upload to ImageKit or paste a URL. Save at the bottom to publish."}
          </FieldHint>
        </div>
      </div>
    </div>
  );
}

function StringListEditor({
  label,
  items,
  onChange,
  max,
  hint,
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  max?: number;
  hint?: string;
  placeholder?: string;
}) {
  const update = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };
  const remove = (index: number) => onChange(items.filter((_, i) => i !== index));
  const add = () => onChange([...items, ""]);

  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{label}</Label>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              value={item}
              onChange={(event) => update(index, event.target.value)}
              placeholder={placeholder || `Item ${index + 1}`}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(index)}
              disabled={items.length <= 1}
              aria-label={`Remove item ${index + 1}`}
              className="shrink-0 text-ink/50 hover:text-terracotta"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
      {(!max || items.length < max) && (
        <Button type="button" variant="outline" size="sm" onClick={add}>
          <Plus className="h-4 w-4" />
          Add item
        </Button>
      )}
      {hint && <FieldHint>{hint}</FieldHint>}
    </div>
  );
}

export default function SiteContentClient({
  initialContent,
  products,
}: {
  initialContent: SiteContent;
  products: ProductOption[];
}) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [activeTab, setActiveTab] = useState<TabId>("brand");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const update = (updater: (draft: SiteContent) => SiteContent) => {
    setContent((prev) => updater(prev));
    setDirty(true);
  };

  const patchGeneral = (patch: Partial<SiteContent["general"]>) =>
    update((prev) => ({ ...prev, general: { ...prev.general, ...patch } }));
  const patchHero = (patch: Partial<SiteContent["hero"]>) =>
    update((prev) => ({ ...prev, hero: { ...prev.hero, ...patch } }));
  const patchCollections = (patch: Partial<SiteContent["collections"]>) =>
    update((prev) => ({ ...prev, collections: { ...prev.collections, ...patch } }));
  const patchShop = (patch: Partial<SiteContent["shop"]>) =>
    update((prev) => ({ ...prev, shop: { ...prev.shop, ...patch } }));
  const patchCurated = (patch: Partial<SiteContent["curated"]>) =>
    update((prev) => ({ ...prev, curated: { ...prev.curated, ...patch } }));
  const patchCraft = (patch: Partial<SiteContent["craft"]>) =>
    update((prev) => ({ ...prev, craft: { ...prev.craft, ...patch } }));
  const patchReels = (patch: Partial<SiteContent["reels"]>) =>
    update((prev) => ({ ...prev, reels: { ...prev.reels, ...patch } }));
  const patchReviews = (patch: Partial<SiteContent["reviews"]>) =>
    update((prev) => ({ ...prev, reviews: { ...prev.reviews, ...patch } }));
  const patchContact = (patch: Partial<SiteContent["contact"]>) =>
    update((prev) => ({ ...prev, contact: { ...prev.contact, ...patch } }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await saveSiteContent(JSON.stringify(content));
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      setDirty(false);
      toast.success("Site content saved — live on the storefront now.");
    } catch (error) {
      console.error("Save site content error:", error);
      toast.error("Could not save content. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setContent(initialContent);
    setDirty(false);
    toast.message("Reverted unsaved changes");
  };

  return (
    <IKContext
      publicKey={process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!}
      urlEndpoint={process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!}
      authenticator={async () => {
        const response = await fetch("/api/imagekit/auth");
        if (!response.ok) throw new Error("Authentication failed");
        return response.json();
      }}
      transformationPosition="path"
    >
      <div className="space-y-5 pb-24">
        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-ink/10 pb-px no-scrollbar" role="tablist" aria-label="Site content sections">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3.5 text-[0.82rem] font-semibold transition-colors ${
                  active
                    ? "border-terracotta text-ink"
                    : "border-transparent text-ink/55 hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* BRAND & CONTACT */}
        {activeTab === "brand" && (
          <div className="space-y-5" role="tabpanel">
            <Card>
              <CardHeader>
                <CardTitle>Brand bar & social</CardTitle>
                <CardDescription>The top strip, Instagram link and footer blurb.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <StringListEditor
                  label="Announcement bar items"
                  items={content.general.announcement}
                  onChange={(items) => patchGeneral({ announcement: items })}
                  max={3}
                  hint="Up to 3 short phrases. The third is hidden on small phones."
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="instagramUrl" className="text-sm font-semibold">Instagram URL</Label>
                    <Input
                      id="instagramUrl"
                      value={content.general.instagramUrl}
                      onChange={(event) => patchGeneral({ instagramUrl: event.target.value })}
                      placeholder="https://www.instagram.com/shreeyam_handicrafts/"
                    />
                    <FieldHint>Used by every “Follow” button on the storefront.</FieldHint>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instagramHandle" className="text-sm font-semibold">Instagram handle</Label>
                    <Input
                      id="instagramHandle"
                      value={content.general.instagramHandle}
                      onChange={(event) => patchGeneral({ instagramHandle: event.target.value })}
                      placeholder="@shreeyam_handicrafts"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="footerBlurb" className="text-sm font-semibold">Footer blurb</Label>
                  <textarea
                    id="footerBlurb"
                    className={textareaClass}
                    value={content.general.footerBlurb}
                    onChange={(event) => patchGeneral({ footerBlurb: event.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contact & ordering</CardTitle>
                <CardDescription>WhatsApp numbers, phone, location, hours and reply note shown across the site.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="whatsappDisplay" className="text-sm font-semibold">WhatsApp display number</Label>
                    <Input
                      id="whatsappDisplay"
                      value={content.general.whatsappDisplay}
                      onChange={(event) => patchGeneral({ whatsappDisplay: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="whatsappNumber" className="text-sm font-semibold">WhatsApp number for links</Label>
                    <Input
                      id="whatsappNumber"
                      value={content.general.whatsappNumber}
                      onChange={(event) => patchGeneral({ whatsappNumber: event.target.value })}
                      placeholder="919726983835"
                    />
                    <FieldHint>Digits with country code, no spaces or +. Used in wa.me links and order buttons.</FieldHint>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone2Display" className="text-sm font-semibold">Second phone (display)</Label>
                    <Input
                      id="phone2Display"
                      value={content.general.phone2Display}
                      onChange={(event) => patchGeneral({ phone2Display: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone2" className="text-sm font-semibold">Second phone for links</Label>
                    <Input
                      id="phone2"
                      value={content.general.phone2}
                      onChange={(event) => patchGeneral({ phone2: event.target.value })}
                      placeholder="919033447610"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-sm font-semibold">Studio location</Label>
                    <Input
                      id="location"
                      value={content.general.location}
                      onChange={(event) => patchGeneral({ location: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hoursShort" className="text-sm font-semibold">Hours</Label>
                    <Input
                      id="hoursShort"
                      value={content.general.hoursShort}
                      onChange={(event) => patchGeneral({ hoursShort: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hoursNote" className="text-sm font-semibold">Hours note</Label>
                    <Input
                      id="hoursNote"
                      value={content.general.hoursNote}
                      onChange={(event) => patchGeneral({ hoursNote: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="replyNote" className="text-sm font-semibold">Reply-time note</Label>
                    <Input
                      id="replyNote"
                      value={content.general.replyNote}
                      onChange={(event) => patchGeneral({ replyNote: event.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* HERO */}
        {activeTab === "hero" && (
          <div className="space-y-5" role="tabpanel">
            <Card>
              <CardHeader>
                <CardTitle>Hero headline & buttons</CardTitle>
                <CardDescription>Keep it short and clear — this is the first thing visitors read.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="heroLine1" className="text-sm font-semibold">Headline — line 1</Label>
                    <Input
                      id="heroLine1"
                      value={content.hero.titleLine1}
                      onChange={(event) => patchHero({ titleLine1: event.target.value })}
                      placeholder="Handcrafted Indian decor"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="heroLine2" className="text-sm font-semibold">Headline — line 2 (highlighted)</Label>
                    <Input
                      id="heroLine2"
                      value={content.hero.titleLine2}
                      onChange={(event) => patchHero({ titleLine2: event.target.value })}
                      placeholder="for your home."
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heroSubtitle" className="text-sm font-semibold">Sub-headline</Label>
                  <textarea
                    id="heroSubtitle"
                    className={textareaClass}
                    value={content.hero.subtitle}
                    onChange={(event) => patchHero({ subtitle: event.target.value })}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="heroPrimary" className="text-sm font-semibold">Primary button label</Label>
                    <Input
                      id="heroPrimary"
                      value={content.hero.primaryLabel}
                      onChange={(event) => patchHero({ primaryLabel: event.target.value })}
                    />
                    <FieldHint>Always links to the shop page.</FieldHint>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="heroSecondary" className="text-sm font-semibold">Secondary button label</Label>
                    <Input
                      id="heroSecondary"
                      value={content.hero.secondaryLabel}
                      onChange={(event) => patchHero({ secondaryLabel: event.target.value })}
                    />
                    <FieldHint>Always opens WhatsApp with a pre-filled message.</FieldHint>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[0, 1].map((index) => (
                    <div key={index} className="space-y-2">
                      <Label htmlFor={`heroFact${index}`} className="text-sm font-semibold">Small fact {index + 1}</Label>
                      <Input
                        id={`heroFact${index}`}
                        value={content.hero.facts[index] || ""}
                        onChange={(event) => {
                          const next = [content.hero.facts[0] || "", content.hero.facts[1] || ""];
                          next[index] = event.target.value;
                          patchHero({ facts: next });
                        }}
                        placeholder={index === 0 ? "Ahmedabad & Vadodara" : "Est. 2024"}
                      />
                    </div>
                  ))}
                </div>
                <FieldHint>The piece count (“66 pieces · 5 crafts”) is added automatically before these two facts.</FieldHint>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Hero image & featured piece</CardTitle>
                <CardDescription>The arched photo and the small product card overlapping it.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <ImageField
                  label="Hero photo"
                  value={content.hero.image}
                  onChange={(value) => patchHero({ image: value })}
                  hint="Portrait photos work best (4:5). Local files start with /images/."
                />
                <div className="space-y-2">
                  <Label htmlFor="heroImageAlt" className="text-sm font-semibold">Photo description (for accessibility)</Label>
                  <Input
                    id="heroImageAlt"
                    value={content.hero.imageAlt}
                    onChange={(event) => patchHero({ imageAlt: event.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heroProduct" className="text-sm font-semibold">Featured product card</Label>
                  <select
                    id="heroProduct"
                    value={content.hero.productId}
                    onChange={(event) => patchHero({ productId: event.target.value })}
                    className="h-10 w-full rounded-[2px] border border-ink/20 bg-cream-soft px-3 text-sm focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/35"
                  >
                    <option value="">None — hide the product card</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.title}
                      </option>
                    ))}
                  </select>
                  <FieldHint>Name, price and stock are pulled live from the Products page.</FieldHint>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="heroStamp" className="text-sm font-semibold">Rotated stamp — main text</Label>
                    <Input
                      id="heroStamp"
                      value={content.hero.stampText}
                      onChange={(event) => patchHero({ stampText: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="heroStampSub" className="text-sm font-semibold">Rotated stamp — small text</Label>
                    <Input
                      id="heroStampSub"
                      value={content.hero.stampSub}
                      onChange={(event) => patchHero({ stampSub: event.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* HOME SECTIONS */}
        {activeTab === "home" && (
          <div className="space-y-5" role="tabpanel">
            <Card>
              <CardHeader>
                <CardTitle>Scrolling craft strip</CardTitle>
                <CardDescription>Words that scroll in the dark strip under the hero.</CardDescription>
              </CardHeader>
              <CardContent>
                <StringListEditor
                  label="Strip words"
                  items={content.marquee}
                  onChange={(items) => update((prev) => ({ ...prev, marquee: items }))}
                  max={8}
                  hint="Keep each word short — 1 to 3 words reads best."
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Trust strip</CardTitle>
                <CardDescription>The four short promises under the hero.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {content.trust.map((item, index) => (
                  <div key={index} className="grid gap-3 border-b border-ink/10 pb-4 last:border-b-0 last:pb-0 sm:grid-cols-[130px_1fr]">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold">Icon {index + 1}</Label>
                      <select
                        value={item.icon}
                        onChange={(event) => {
                          const next = content.trust.map((t, i) => (i === index ? { ...t, icon: event.target.value } : t));
                          update((prev) => ({ ...prev, trust: next }));
                        }}
                        className="h-10 w-full rounded-[2px] border border-ink/20 bg-cream-soft px-2 text-sm focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/35"
                      >
                        <option value="hand">Hand</option>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="truck">Delivery truck</option>
                        <option value="shield">Shield check</option>
                      </select>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold">Title</Label>
                        <Input
                          value={item.title}
                          onChange={(event) => {
                            const next = content.trust.map((t, i) => (i === index ? { ...t, title: event.target.value } : t));
                            update((prev) => ({ ...prev, trust: next }));
                          }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold">One-line detail</Label>
                        <Input
                          value={item.copy}
                          onChange={(event) => {
                            const next = content.trust.map((t, i) => (i === index ? { ...t, copy: event.target.value } : t));
                            update((prev) => ({ ...prev, trust: next }));
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Collections section</CardTitle>
                <CardDescription>Heading and copy above the collection cards. Card names, taglines and images are edited on the{" "}
                  <Link href="/categories" className="font-semibold text-terracotta underline underline-offset-4">Collections page</Link>.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="collectionsTitle" className="text-sm font-semibold">Heading</Label>
                    <Input id="collectionsTitle" value={content.collections.title} onChange={(e) => patchCollections({ title: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="collectionsCta" className="text-sm font-semibold">Top-right link label</Label>
                    <Input id="collectionsCta" value={content.collections.ctaLabel} onChange={(e) => patchCollections({ ctaLabel: e.target.value })} />
                    <FieldHint>Use {"{count}"} where the live product count should appear.</FieldHint>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="collectionsIntro" className="text-sm font-semibold">Intro paragraph</Label>
                  <textarea id="collectionsIntro" className={textareaClass} value={content.collections.intro} onChange={(e) => patchCollections({ intro: e.target.value })} />
                </div>
                <div className="grid gap-4 border-t border-ink/10 pt-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="customCardLabel" className="text-sm font-semibold">Custom card — small label</Label>
                    <Input id="customCardLabel" value={content.collections.customCardLabel} onChange={(e) => patchCollections({ customCardLabel: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customCardTitle" className="text-sm font-semibold">Custom card — heading</Label>
                    <Input id="customCardTitle" value={content.collections.customCardTitle} onChange={(e) => patchCollections({ customCardTitle: e.target.value })} />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="customCardCopy" className="text-sm font-semibold">Custom card — copy</Label>
                    <textarea id="customCardCopy" className={textareaClass} value={content.collections.customCardCopy} onChange={(e) => patchCollections({ customCardCopy: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customCardButton" className="text-sm font-semibold">Custom card — button label</Label>
                    <Input id="customCardButton" value={content.collections.customCardButton} onChange={(e) => patchCollections({ customCardButton: e.target.value })} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Curated favourites heading</CardTitle>
                <CardDescription>Copy above the featured products grid. Choose which products appear on the{" "}
                  <Link href="/curated-favorites" className="font-semibold text-terracotta underline underline-offset-4">Curated Favourites page</Link>.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="curatedTitle" className="text-sm font-semibold">Heading</Label>
                    <Input id="curatedTitle" value={content.curated.title} onChange={(e) => patchCurated({ title: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="curatedCta" className="text-sm font-semibold">Top link label</Label>
                    <Input id="curatedCta" value={content.curated.ctaLabel} onChange={(e) => patchCurated({ ctaLabel: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="curatedBottom" className="text-sm font-semibold">Bottom button label</Label>
                    <Input id="curatedBottom" value={content.curated.bottomCtaLabel} onChange={(e) => patchCurated({ bottomCtaLabel: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="curatedIntro" className="text-sm font-semibold">Intro paragraph</Label>
                  <textarea id="curatedIntro" className={textareaClass} value={content.curated.intro} onChange={(e) => patchCurated({ intro: e.target.value })} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Shop page & reviews heading</CardTitle>
                <CardDescription>Copy for the full collection page and the customer stories section. Reviews themselves are managed on the{" "}
                  <Link href="/feedback" className="font-semibold text-terracotta underline underline-offset-4">Customer Reviews page</Link>.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="shopTitle" className="text-sm font-semibold">Shop page heading</Label>
                    <Input id="shopTitle" value={content.shop.title} onChange={(e) => patchShop({ title: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reviewsTitle" className="text-sm font-semibold">Reviews section heading</Label>
                    <Input id="reviewsTitle" value={content.reviews.title} onChange={(e) => patchReviews({ title: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shopIntro" className="text-sm font-semibold">Shop page intro</Label>
                    <textarea id="shopIntro" className={textareaClass} value={content.shop.intro} onChange={(e) => patchShop({ intro: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reviewsIntro" className="text-sm font-semibold">Reviews section intro</Label>
                    <textarea id="reviewsIntro" className={textareaClass} value={content.reviews.intro} onChange={(e) => patchReviews({ intro: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="helpTitle" className="text-sm font-semibold">Shop help band heading</Label>
                    <Input id="helpTitle" value={content.shop.helpTitle} onChange={(e) => patchShop({ helpTitle: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="helpCopy" className="text-sm font-semibold">Shop help band copy</Label>
                    <textarea id="helpCopy" className={`${textareaClass} min-h-[64px]`} value={content.shop.helpCopy} onChange={(e) => patchShop({ helpCopy: e.target.value })} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contact section</CardTitle>
                <CardDescription>Heading and intro for the terracotta contact block above the footer. Phone, hours and location come from the Brand & Contact tab.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="contactTitle" className="text-sm font-semibold">Heading</Label>
                    <Input id="contactTitle" value={content.contact.title} onChange={(e) => patchContact({ title: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactCardTitle" className="text-sm font-semibold">Info card heading</Label>
                    <Input id="contactCardTitle" value={content.contact.cardTitle} onChange={(e) => patchContact({ cardTitle: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactIntro" className="text-sm font-semibold">Intro paragraph</Label>
                  <textarea id="contactIntro" className={textareaClass} value={content.contact.intro} onChange={(e) => patchContact({ intro: e.target.value })} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* CRAFT STORY */}
        {activeTab === "craft" && (
          <div className="space-y-5" role="tabpanel">
            <Card>
              <CardHeader>
                <CardTitle>Craft story</CardTitle>
                <CardDescription>The dark green “Old hands. New homes.” section on the homepage.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="craftTitle1" className="text-sm font-semibold">Heading — line 1</Label>
                    <Input id="craftTitle1" value={content.craft.titleLine1} onChange={(e) => patchCraft({ titleLine1: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="craftTitle2" className="text-sm font-semibold">Heading — line 2 (brass highlight)</Label>
                    <Input id="craftTitle2" value={content.craft.titleLine2} onChange={(e) => patchCraft({ titleLine2: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="craftP1" className="text-sm font-semibold">Paragraph 1</Label>
                  <textarea id="craftP1" className={textareaClass} value={content.craft.paragraph1} onChange={(e) => patchCraft({ paragraph1: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="craftP2" className="text-sm font-semibold">Paragraph 2</Label>
                  <textarea id="craftP2" className={textareaClass} value={content.craft.paragraph2} onChange={(e) => patchCraft({ paragraph2: e.target.value })} />
                </div>
                <ImageField
                  label="Craft story photo"
                  value={content.craft.image}
                  onChange={(value) => patchCraft({ image: value })}
                  hint="Portrait or square photos work best inside the arch frame."
                />
                <div className="space-y-2">
                  <Label htmlFor="craftImageAlt" className="text-sm font-semibold">Photo description (for accessibility)</Label>
                  <Input id="craftImageAlt" value={content.craft.imageAlt} onChange={(e) => patchCraft({ imageAlt: e.target.value })} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="craftStamp" className="text-sm font-semibold">Stamp — main text</Label>
                    <Input id="craftStamp" value={content.craft.stampText} onChange={(e) => patchCraft({ stampText: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="craftStampSub" className="text-sm font-semibold">Stamp — small text</Label>
                    <Input id="craftStampSub" value={content.craft.stampSub} onChange={(e) => patchCraft({ stampSub: e.target.value })} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="craftPrimary" className="text-sm font-semibold">Primary button label</Label>
                    <Input id="craftPrimary" value={content.craft.primaryLabel} onChange={(e) => patchCraft({ primaryLabel: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="craftSecondary" className="text-sm font-semibold">Secondary button label</Label>
                    <Input id="craftSecondary" value={content.craft.secondaryLabel} onChange={(e) => patchCraft({ secondaryLabel: e.target.value })} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Three craft notes</CardTitle>
                <CardDescription>The small three-column notes under the story.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {content.craft.notes.map((note, index) => (
                  <div key={index} className="grid gap-3 border-b border-ink/10 pb-4 last:border-b-0 last:pb-0 sm:grid-cols-[1fr_1.4fr]">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold">Note {index + 1} — heading</Label>
                      <Input
                        value={note.title}
                        onChange={(e) => {
                          const next = content.craft.notes.map((n, i) => (i === index ? { ...n, title: e.target.value } : n));
                          patchCraft({ notes: next });
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold">Note {index + 1} — copy</Label>
                      <textarea
                        className={`${textareaClass} min-h-[64px]`}
                        value={note.copy}
                        onChange={(e) => {
                          const next = content.craft.notes.map((n, i) => (i === index ? { ...n, copy: e.target.value } : n));
                          patchCraft({ notes: next });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* REELS */}
        {activeTab === "reels" && (
          <div className="space-y-5" role="tabpanel">
            <Card>
              <CardHeader>
                <CardTitle>Reels section copy</CardTitle>
                <CardDescription>Heading and card copy for the Instagram reels section and the Reels page. Videos and thumbnails are managed on the{" "}
                  <Link href="/videos" className="font-semibold text-terracotta underline underline-offset-4">Reels & Videos page</Link>.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="reelsTitle" className="text-sm font-semibold">Heading</Label>
                    <Input id="reelsTitle" value={content.reels.title} onChange={(e) => patchReels({ title: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reelsIntro" className="text-sm font-semibold">Intro</Label>
                    <Input id="reelsIntro" value={content.reels.intro} onChange={(e) => patchReels({ intro: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reelsAll" className="text-sm font-semibold">“All reels” button label</Label>
                    <Input id="reelsAll" value={content.reels.allLabel} onChange={(e) => patchReels({ allLabel: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reelsFollow" className="text-sm font-semibold">Top “Follow” button label</Label>
                    <Input id="reelsFollow" value={content.reels.followLabel} onChange={(e) => patchReels({ followLabel: e.target.value })} />
                  </div>
                </div>
                <div className="grid gap-4 border-t border-ink/10 pt-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="reelsCardLabel" className="text-sm font-semibold">Instagram card — small label</Label>
                    <Input id="reelsCardLabel" value={content.reels.cardLabel} onChange={(e) => patchReels({ cardLabel: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reelsCardTitle" className="text-sm font-semibold">Instagram card — heading</Label>
                    <Input id="reelsCardTitle" value={content.reels.cardTitle} onChange={(e) => patchReels({ cardTitle: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reelsCardCopy" className="text-sm font-semibold">Instagram card — copy</Label>
                    <textarea id="reelsCardCopy" className={textareaClass} value={content.reels.cardCopy} onChange={(e) => patchReels({ cardCopy: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reelsCardButton" className="text-sm font-semibold">Instagram follow button label</Label>
                    <Input id="reelsCardButton" value={content.reels.cardButton} onChange={(e) => patchReels({ cardButton: e.target.value })} />
                    <FieldHint>Links to the Instagram URL set in Brand & Contact.</FieldHint>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Sticky save bar */}
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-ink/15 bg-cream-soft/95 px-4 py-3 backdrop-blur-sm lg:left-64">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-ink/60 sm:text-sm">
              {dirty ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-terracotta" />
                  You have unsaved changes
                </span>
              ) : (
                "All changes saved"
              )}
            </p>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={handleReset} disabled={!dirty || saving}>
                <RotateCcw className="h-4 w-4" />
                Discard
              </Button>
              <Button type="button" size="sm" onClick={handleSave} disabled={saving || !dirty}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </IKContext>
  );
}
