"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import type { Photo } from "@/types/photo";
import { PHOTO_CATEGORIES, CATEGORY_METADATA } from "@/types/photo";
import type { CuadernoPost, SiteSettings } from "@/data/site-config";
import {
  BookOpenIcon,
  CheckIcon,
  CloseIcon,
  EditIcon,
  ExternalLinkIcon,
  PlusIcon,
  TrashIcon,
} from "./AdminIcons";
import { slugifyTitle } from "./categoryEditorConfig";

interface CuadernoManagerSectionProps {
  settings: SiteSettings;
  posts: CuadernoPost[];
  works: Photo[];
  isSaving: boolean;
  onSaveConfig: (
    nextSettings: SiteSettings,
    nextPosts: CuadernoPost[]
  ) => Promise<void>;
}

type ModalTab = "es" | "en" | "seo";

const inputClass =
  "w-full rounded-xl border border-[#2D3036] bg-[#17181D] px-3.5 py-2.5 text-sm text-[#EBE7DF] placeholder-[#5E5A53] focus:border-[#C5A880] focus:outline-none";
const labelClass =
  "block text-[11px] font-mono uppercase tracking-wider text-[#A39E93] mb-1.5";

function countWords(paragraphs: string[]): number {
  const joined = paragraphs.join(" ").trim();
  if (!joined) return 0;
  return joined.split(/\s+/).filter(Boolean).length;
}

export default function CuadernoManagerSection({
  settings,
  posts,
  works,
  isSaving,
  onSaveConfig,
}: CuadernoManagerSectionProps) {
  const [editingPost, setEditingPost] = useState<CuadernoPost | null>(null);
  const [originalSlug, setOriginalSlug] = useState<string | null>(null);
  const [isNewPost, setIsNewPost] = useState(false);
  const [modalTab, setModalTab] = useState<ModalTab>("es");
  const [postBodyText, setPostBodyText] = useState("");
  const [postEnBodyText, setPostEnBodyText] = useState("");
  const [deletingPost, setDeletingPost] = useState<CuadernoPost | null>(null);

  const worksBySlug = useMemo(() => {
    const map = new Map<string, Photo>();
    for (const w of works) map.set(w.slug, w);
    return map;
  }, [works]);

  const publishedCount = posts.filter((p) => p.status === "publicado").length;

  const openNewPost = () => {
    const nextNum = String(posts.length + 1).padStart(2, "0");
    const defaultWork = works[0];
    const todayIso = new Date().toISOString().slice(0, 10);
    setIsNewPost(true);
    setOriginalSlug(null);
    setModalTab("es");
    setEditingPost({
      slug: "",
      number: nextNum,
      title: "",
      subtitle: "",
      date: todayIso,
      author: "Javier Espinosa Martínez",
      categoryLabel: CATEGORY_METADATA[PHOTO_CATEGORIES[0]].title,
      relatedWorkSlug: defaultWork?.slug ?? "",
      status: "publicado",
      body: [],
      cta: {
        label: "Ver obra relacionada y copias Fine Art",
        href: defaultWork ? `/portfolio/${defaultWork.slug}` : "/portfolio",
      },
      en: {
        title: "",
        subtitle: "",
        date: todayIso,
        categoryLabel: "",
        ctaLabel: "",
        body: [],
      },
    });
    setPostBodyText("");
    setPostEnBodyText("");
  };

  const openEditPost = (post: CuadernoPost) => {
    setIsNewPost(false);
    setOriginalSlug(post.slug);
    setModalTab("es");
    setEditingPost({
      ...post,
      body: [...post.body],
      cta: { ...post.cta },
      en: post.en
        ? { ...post.en, ...(post.en.body ? { body: [...post.en.body] } : {}) }
        : {
            title: "",
            subtitle: "",
            date: post.date,
            categoryLabel: "",
            ctaLabel: "",
            body: [],
          },
    });
    setPostBodyText(post.body.join("\n\n"));
    setPostEnBodyText(post.en?.body?.join("\n\n") || "");
  };

  const handleToggleShowCuaderno = async (checked: boolean) => {
    await onSaveConfig({ ...settings, showCuaderno: checked }, posts);
  };

  const handleQuickToggleStatus = async (post: CuadernoPost) => {
    const nextStatus: "publicado" | "borrador" =
      post.status === "publicado" ? "borrador" : "publicado";
    const nextPosts = posts.map((p) =>
      p.slug === post.slug ? { ...p, status: nextStatus } : p
    );
    await onSaveConfig(settings, nextPosts);
  };

  const handleConfirmDelete = async () => {
    if (!deletingPost) return;
    const nextPosts = posts.filter((p) => p.slug !== deletingPost.slug);
    await onSaveConfig(settings, nextPosts);
    setDeletingPost(null);
  };

  const handleSavePostModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;

    const cleanSlug =
      editingPost.slug.trim() ||
      slugifyTitle(editingPost.title) ||
      `articulo-${editingPost.number}`;
    const paragraphs = postBodyText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    const enParagraphs = postEnBodyText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    const enDraft = editingPost.en;
    const hasEnContent = Boolean(
      enDraft?.title?.trim() ||
        enDraft?.subtitle?.trim() ||
        enDraft?.categoryLabel?.trim() ||
        enDraft?.ctaLabel?.trim() ||
        enParagraphs.length > 0
    );

    const finalPost: CuadernoPost = {
      slug: cleanSlug,
      number: editingPost.number.trim() || "01",
      title: editingPost.title.trim(),
      subtitle: editingPost.subtitle.trim(),
      date: editingPost.date.trim() || new Date().toISOString().slice(0, 10),
      author: editingPost.author.trim() || "Javier Espinosa Martínez",
      categoryLabel:
        editingPost.categoryLabel.trim() ||
        CATEGORY_METADATA[PHOTO_CATEGORIES[0]].title,
      relatedWorkSlug: editingPost.relatedWorkSlug,
      status: editingPost.status,
      body:
        paragraphs.length > 0
          ? paragraphs
          : ["Artículo del cuaderno de campo por Javier Espinosa Martínez."],
      cta: {
        label: editingPost.cta.label.trim() || "Ver obra relacionada",
        href:
          editingPost.cta.href.trim() ||
          (editingPost.relatedWorkSlug
            ? `/portfolio/${editingPost.relatedWorkSlug}`
            : "/portfolio"),
      },
      ...(hasEnContent
        ? {
            en: {
              ...(enDraft?.title?.trim() ? { title: enDraft.title.trim() } : {}),
              ...(enDraft?.subtitle?.trim()
                ? { subtitle: enDraft.subtitle.trim() }
                : {}),
              ...(enDraft?.date?.trim() ? { date: enDraft.date.trim() } : {}),
              ...(enDraft?.categoryLabel?.trim()
                ? { categoryLabel: enDraft.categoryLabel.trim() }
                : {}),
              ...(enDraft?.ctaLabel?.trim()
                ? { ctaLabel: enDraft.ctaLabel.trim() }
                : {}),
              ...(enParagraphs.length > 0 ? { body: enParagraphs } : {}),
            },
          }
        : {}),
    };

    const matchSlug = originalSlug ?? editingPost.slug;
    const nextPosts = isNewPost
      ? [...posts, finalPost]
      : posts.map((p) => (p.slug === matchSlug ? finalPost : p));

    await onSaveConfig(settings, nextPosts);
    setEditingPost(null);
    setOriginalSlug(null);
    setIsNewPost(false);
  };

  const previewCoverWork = editingPost
    ? worksBySlug.get(editingPost.relatedWorkSlug)
    : undefined;
  const draftEsWords = countWords(
    postBodyText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
  );
  const draftEsParagraphs = postBodyText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Cabecera de control rápido */}
      <section className="rounded-2xl border border-[#24262E] bg-[#131418] p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BookOpenIcon className="h-5 w-5 text-[#C5A880]" />
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#EBE7DF]">
                Cuaderno de Campo
              </h2>
              <span className="rounded-full bg-[#C5A880]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#C5A880]">
                {publishedCount}/{posts.length} publicados
              </span>
            </div>
            <p className="text-xs text-[#A39E93] leading-relaxed">
              Edita tus artículos en español e inglés, cambia portadas y publica en 1 solo clic. Cada guardado actualiza la web y el sitemap SEO.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label
              className={`inline-flex min-h-[42px] items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                settings.showCuaderno
                  ? "border-emerald-500/35 bg-emerald-950/25 text-emerald-200"
                  : "border-[#2D3038] bg-[#181A20] text-[#A39E93]"
              }`}
            >
              <input
                type="checkbox"
                disabled={isSaving}
                checked={settings.showCuaderno}
                onChange={(e) => handleToggleShowCuaderno(e.target.checked)}
                className="h-4 w-4 accent-[#C5A880]"
              />
              <span>
                {settings.showCuaderno
                  ? "Visible en menú web"
                  : "Oculto del menú"}
              </span>
            </label>

            <button
              type="button"
              disabled={isSaving}
              onClick={openNewPost}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#C5A880] to-[#A88C64] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] shadow-lg shadow-[#C5A880]/10 hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Nuevo artículo</span>
            </button>
          </div>
        </div>
      </section>

      {/* Lista visual de artículos con miniatura de portada */}
      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2B2D36] bg-[#131418] p-10 text-center space-y-3">
          <p className="font-serif text-lg text-[#EBE7DF]">
            Aún no hay artículos en tu Cuaderno
          </p>
          <p className="text-xs text-[#8E8A81]">
            Crea tu primer artículo de campo con fotografías reales del archivo.
          </p>
          <button
            type="button"
            onClick={openNewPost}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#C5A880] px-5 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] cursor-pointer"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Crear primer artículo</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {posts.map((post) => {
            const coverWork = worksBySlug.get(post.relatedWorkSlug);
            const words = countWords(post.body);
            const isPublished = post.status === "publicado";

            return (
              <article
                key={post.slug}
                className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#22242C] bg-[#131418] p-4 transition hover:border-[#C5A880]/40"
              >
                {/* Portada */}
                <button
                  type="button"
                  onClick={() => openEditPost(post)}
                  className="relative h-40 sm:h-32 sm:w-44 flex-shrink-0 overflow-hidden rounded-xl border border-[#2A2C34] bg-[#0B0C0E] cursor-pointer group"
                >
                  {coverWork ? (
                    <Image
                      src={coverWork.image}
                      alt={post.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 176px"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#5E5A53]">
                      <BookOpenIcon className="h-7 w-7" />
                    </div>
                  )}
                  <span className="absolute left-2 top-2 rounded-md bg-[#0B0C0E]/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#C5A880] backdrop-blur-sm">
                    N.º {post.number}
                  </span>
                </button>

                {/* Contenido y acciones */}
                <div className="flex flex-1 flex-col justify-between min-w-0 gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          isPublished
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {isPublished ? "Publicado · SEO activo" : "Borrador · Oculto"}
                      </span>
                      <span className="text-xs text-[#A39E93]">
                        {post.categoryLabel}
                      </span>
                      <span className="font-mono text-[10px] text-[#7A766E]">
                        {post.date}
                      </span>
                      {post.en?.title && (
                        <span className="rounded border border-[#C5A880]/30 bg-[#C5A880]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#C5A880]">
                          ES + EN
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1.5 font-serif text-lg font-medium text-[#EBE7DF] leading-snug">
                      {post.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[#9C978C] leading-relaxed">
                      {post.subtitle}
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] text-[#706C64]">
                      {post.body.length} párrafos · {words} palabras · /cuaderno/{post.slug}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditPost(post)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#C5A880] px-4 py-1.5 text-xs font-semibold text-[#0B0C0E] hover:opacity-90 transition cursor-pointer"
                    >
                      <EditIcon className="h-3.5 w-3.5" />
                      <span>Editar artículo</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleQuickToggleStatus(post)}
                      className="inline-flex min-h-[38px] items-center rounded-xl border border-[#2D303A] bg-[#181920] px-3 py-1.5 text-xs text-[#EBE7DF] hover:border-[#C5A880] disabled:opacity-50 transition cursor-pointer"
                    >
                      {isPublished ? "Pasar a borrador" : "Publicar ahora"}
                    </button>

                    <a
                      href={`/cuaderno/${post.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#2B2D36] bg-[#15161B] px-3 py-1.5 text-xs text-[#A39E93] hover:text-[#EBE7DF] hover:border-[#C5A880] transition"
                    >
                      <span>Ver en web</span>
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => setDeletingPost(post)}
                      className="ml-auto inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-red-500/25 bg-red-950/20 px-2.5 text-red-300 hover:bg-red-600 hover:text-white disabled:opacity-50 transition cursor-pointer"
                      title="Eliminar artículo"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal con 3 pestañas limpias y guardado directo en 1 clic */}
      {editingPost && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md">
          <div className="relative flex max-h-[94dvh] w-full max-w-3xl flex-col rounded-2xl border border-[#2B2E36] bg-[#121316] text-[#EBE7DF] shadow-2xl overflow-hidden">
            {/* Cabecera del modal */}
            <div className="flex items-center justify-between border-b border-[#22242B] px-4 py-3.5 sm:px-6 bg-[#16171B]">
              <div className="min-w-0 pr-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#C5A880]">
                  Cuaderno · Entrada N.º {editingPost.number}
                </span>
                <h3 className="truncate font-serif text-lg font-medium text-[#EBE7DF]">
                  {editingPost.title || (isNewPost ? "Nuevo artículo" : "Sin título")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-[#A39E93] hover:bg-[#202228] hover:text-[#EBE7DF] transition cursor-pointer"
                aria-label="Cerrar editor de artículo"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Pestañas internas del artículo */}
            <div className="flex border-b border-[#22242B] bg-[#15161A] px-3 sm:px-6 gap-1 overflow-x-auto">
              {(
                [
                  { id: "es", label: "1. Español (ES)" },
                  { id: "en", label: "2. English (EN)" },
                  { id: "seo", label: "3. Portada y SEO" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModalTab(tab.id)}
                  className={`min-h-[44px] whitespace-nowrap border-b-2 px-3.5 text-xs font-medium uppercase tracking-wider transition cursor-pointer ${
                    modalTab === tab.id
                      ? "border-[#C5A880] text-[#C5A880]"
                      : "border-transparent text-[#8E8A81] hover:text-[#EBE7DF]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSavePostModal}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-4">
                {modalTab === "es" && (
                  <>
                    <div>
                      <div className="flex items-center justify-between">
                        <label className={labelClass}>Título del artículo *</label>
                        <span className="font-mono text-[10px] text-[#8E8A81]">
                          {editingPost.title.length} car. (ideal 40–65)
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        value={editingPost.title}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, title: e.target.value })
                        }
                        placeholder="Ej. Fotografía de fauna a 600mm: distancia y luz natural"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label className={labelClass}>
                          Subtítulo y resumen SEO (Google) *
                        </label>
                        <span className="font-mono text-[10px] text-[#8E8A81]">
                          {editingPost.subtitle.length} car. (ideal 110–155)
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={editingPost.subtitle}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            subtitle: e.target.value,
                          })
                        }
                        placeholder="Resumen claro que aparece debajo del título y en Google…"
                        className={`${inputClass} leading-relaxed`}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label className={labelClass}>
                          Texto del artículo (deja una línea en blanco entre párrafos) *
                        </label>
                        <span className="font-mono text-[10px] text-[#C5A880]">
                          {draftEsParagraphs} párrafos · {draftEsWords} palabras
                        </span>
                      </div>
                      <textarea
                        rows={11}
                        required
                        value={postBodyText}
                        onChange={(e) => setPostBodyText(e.target.value)}
                        placeholder="Escribe aquí tu crónica de campo, técnica y experiencia real…"
                        className={`${inputClass} leading-relaxed`}
                      />
                    </div>
                  </>
                )}

                {modalTab === "en" && (
                  <>
                    <p className="rounded-xl border border-[#262832] bg-[#16171C] px-3.5 py-2.5 text-xs text-[#A39E93]">
                      Esta versión se muestra en <span className="font-mono text-[#C5A880]">/en/cuaderno/{editingPost.slug || "..."}</span>. Si dejas algún campo vacío, usará el español automáticamente.
                    </p>

                    <div>
                      <label className={labelClass}>Title (English)</label>
                      <input
                        type="text"
                        value={editingPost.en?.title || ""}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            en: { ...editingPost.en, title: e.target.value },
                          })
                        }
                        placeholder="English article title..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Subtitle / SEO Description (English)
                      </label>
                      <textarea
                        rows={2}
                        value={editingPost.en?.subtitle || ""}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            en: { ...editingPost.en, subtitle: e.target.value },
                          })
                        }
                        placeholder="English summary..."
                        className={`${inputClass} leading-relaxed`}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={labelClass}>Category Label (EN)</label>
                        <input
                          type="text"
                          value={editingPost.en?.categoryLabel || ""}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              en: {
                                ...editingPost.en,
                                categoryLabel: e.target.value,
                              },
                            })
                          }
                          placeholder="Wildlife & Nature"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>CTA Button Label (EN)</label>
                        <input
                          type="text"
                          value={editingPost.en?.ctaLabel || ""}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              en: { ...editingPost.en, ctaLabel: e.target.value },
                            })
                          }
                          placeholder="Explore collection"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Article Body (EN · blank line between paragraphs)
                      </label>
                      <textarea
                        rows={9}
                        value={postEnBodyText}
                        onChange={(e) => setPostEnBodyText(e.target.value)}
                        placeholder="English article paragraphs..."
                        className={`${inputClass} leading-relaxed`}
                      />
                    </div>
                  </>
                )}

                {modalTab === "seo" && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={labelClass}>Estado de publicación</label>
                        <select
                          value={editingPost.status}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              status: e.target.value as "borrador" | "publicado",
                            })
                          }
                          className={inputClass}
                        >
                          <option value="publicado">Publicado (indexado en Google)</option>
                          <option value="borrador">Borrador (oculto / noindex)</option>
                        </select>
                      </div>

                      <div>
                        <label className={labelClass}>Fecha (YYYY-MM-DD)</label>
                        <input
                          type="text"
                          value={editingPost.date}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, date: e.target.value })
                          }
                          placeholder="2026-12-02"
                          className={`${inputClass} font-mono`}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>N.º de entrada</label>
                        <input
                          type="text"
                          value={editingPost.number}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, number: e.target.value })
                          }
                          placeholder="04"
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={labelClass}>Categoría visible</label>
                        <input
                          type="text"
                          value={editingPost.categoryLabel}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              categoryLabel: e.target.value,
                            })
                          }
                          placeholder="Fauna y Naturaleza"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Slug URL (enlace web)</label>
                        <input
                          type="text"
                          value={editingPost.slug}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, slug: e.target.value })
                          }
                          placeholder="se-genera-automaticamente"
                          className={`${inputClass} font-mono text-xs`}
                        />
                      </div>
                    </div>

                    {/* Portada con vista previa */}
                    <div className="rounded-xl border border-[#24262E] bg-[#16171C] p-3.5 space-y-3">
                      <label className={labelClass}>
                        Fotografía de portada del artículo
                      </label>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                        {previewCoverWork && (
                          <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-lg border border-[#2E303A] bg-[#0B0C0E]">
                            <Image
                              src={previewCoverWork.image}
                              alt={previewCoverWork.title}
                              fill
                              sizes="112px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <select
                          value={editingPost.relatedWorkSlug}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              relatedWorkSlug: e.target.value,
                            })
                          }
                          className={inputClass}
                        >
                          {works.map((w) => (
                            <option key={w.id} value={w.slug}>
                              [{w.id}] {w.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={labelClass}>
                          Texto del botón final (CTA)
                        </label>
                        <input
                          type="text"
                          value={editingPost.cta.label}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              cta: { ...editingPost.cta, label: e.target.value },
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Enlace del botón final</label>
                        <input
                          type="text"
                          value={editingPost.cta.href}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              cta: { ...editingPost.cta, href: e.target.value },
                            })
                          }
                          placeholder="/portfolio/fauna-naturaleza"
                          className={`${inputClass} font-mono text-xs`}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Pie del modal: guardado directo en 1 clic */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#25272F] bg-[#16171B] px-4 py-3.5 sm:px-6">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="min-h-[44px] rounded-xl border border-[#30333C] px-4 text-xs font-medium text-[#A39E93] hover:text-[#EBE7DF] transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#C5A880] to-[#A88C64] px-5 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] shadow-lg hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
                >
                  <CheckIcon className="h-4 w-4" />
                  <span>
                    {isSaving
                      ? "Guardando y publicando…"
                      : "Guardar y publicar artículo"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmación de borrado */}
      {deletingPost && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-[#14151A] p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif text-lg font-medium text-[#EBE7DF]">
              ¿Eliminar este artículo del Cuaderno?
            </h3>
            <p className="text-xs text-[#A39E93] leading-relaxed">
              Se eliminará <strong className="text-[#EBE7DF]">{deletingPost.title}</strong> de la web y del sitemap SEO al confirmar.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingPost(null)}
                className="min-h-[40px] rounded-xl border border-[#2E3039] px-4 text-xs text-[#A39E93] hover:text-[#EBE7DF] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleConfirmDelete}
                className="min-h-[40px] rounded-xl bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50 cursor-pointer"
              >
                {isSaving ? "Eliminando…" : "Sí, eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
