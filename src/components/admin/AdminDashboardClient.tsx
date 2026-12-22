"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Download,
  Edit3,
  Eye,
  FolderPlus,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  CmsCategory,
  CmsMediaAsset,
  CmsProject,
  EditableSiteContent,
} from "@/lib/cms";
import type {
  JournalLayoutVariant,
  ProjectGalleryItem,
} from "@/data/projects";
import { SITE } from "@/data/site";

type AdminTab =
  | "overview"
  | "projects"
  | "media"
  | "categories"
  | "content"
  | "settings";

interface OverviewStats {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  totalMedia: number;
  totalCategories: number;
  recentProjects: CmsProject[];
}

interface SystemInfo {
  databaseMode: "cloudflare-d1" | "local-sqlite";
  storageMode: "cloudflare-r2" | "cloudflare-kv" | "local-storage";
  allowedEmailCount: number;
  emailDeliveryConfigured: boolean;
}

interface AdminDashboardClientProps {
  ownerEmail: string;
  initialOverview: OverviewStats;
  initialProjects: CmsProject[];
  initialMedia: CmsMediaAsset[];
  initialCategories: CmsCategory[];
  initialSiteContent: EditableSiteContent;
  systemInfo: SystemInfo;
}

interface ProjectFormState {
  id?: string;
  title: string;
  subtitle: string;
  category: string;
  location: string;
  year: string;
  status: "draft" | "published";
  featured: boolean;
  layoutVariant: JournalLayoutVariant;
  excerpt: string;
  overview: string;
  designConcept: string;
  materialNotesText: string;
  heroImage: string;
  heroAlt: string;
  secondaryImage: string;
  secondaryAlt: string;
  gallery: ProjectGalleryItem[];
  isPlaceholder: boolean;
}

function emptyProjectForm(defaultCategory: string): ProjectFormState {
  return {
    title: "",
    subtitle: "",
    category: defaultCategory,
    location: "",
    year: "",
    status: "draft",
    featured: true,
    layoutVariant: "panorama",
    excerpt: "",
    overview: "",
    designConcept: "",
    materialNotesText: "",
    heroImage: "",
    heroAlt: "",
    secondaryImage: "",
    secondaryAlt: "",
    gallery: [],
    isPlaceholder: false,
  };
}

function projectToForm(project: CmsProject): ProjectFormState {
  return {
    id: project.id,
    title: project.title,
    subtitle: project.subtitle,
    category: project.category,
    location: project.location ?? "",
    year: project.year ?? "",
    status: project.status,
    featured: project.featured,
    layoutVariant: project.layoutVariant,
    excerpt: project.excerpt,
    overview: project.overview,
    designConcept: project.designConcept,
    materialNotesText: project.materialNotes.join("\n"),
    heroImage: project.heroImage,
    heroAlt: project.heroAlt,
    secondaryImage: project.secondaryImage ?? "",
    secondaryAlt: project.secondaryAlt ?? "",
    gallery: project.gallery,
    isPlaceholder: project.isPlaceholder,
  };
}

const NAV_ITEMS: {
  id: AdminTab;
  num: string;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", num: "01", label: "Overview", icon: LayoutDashboard },
  { id: "projects", num: "02", label: "Projects", icon: Layers },
  { id: "media", num: "03", label: "Image Library", icon: ImageIcon },
  { id: "categories", num: "04", label: "Categories", icon: Tag },
  { id: "content", num: "05", label: "Website Content", icon: Edit3 },
  { id: "settings", num: "06", label: "Settings", icon: Settings },
];

export function AdminDashboardClient({
  ownerEmail,
  initialOverview,
  initialProjects,
  initialMedia,
  initialCategories,
  initialSiteContent,
  systemInfo,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Live synced state
  const [overview, setOverview] = useState<OverviewStats>(initialOverview);
  const [projects, setProjects] = useState<CmsProject[]>(initialProjects);
  const [media, setMedia] = useState<CmsMediaAsset[]>(initialMedia);
  const [categories, setCategories] =
    useState<CmsCategory[]>(initialCategories);
  const [siteContent, setSiteContent] =
    useState<EditableSiteContent>(initialSiteContent);

  // Project editor state
  const [editingProject, setEditingProject] = useState<ProjectFormState | null>(
    null
  );
  const [savingProject, setSavingProject] = useState(false);
  const [mediaPickerTarget, setMediaPickerTarget] = useState<
    "hero" | "gallery" | "site-hero" | "site-studio" | "site-founder" | null
  >(null);

  // Media upload state
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [editingMediaId, setEditingMediaId] = useState<string | null>(null);
  const [mediaAltDraft, setMediaAltDraft] = useState("");
  const [mediaDescDraft, setMediaDescDraft] = useState("");

  // Category editor state
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null
  );
  const [editingCategoryName, setEditingCategoryName] = useState("");

  // Content editor state
  const [savingContent, setSavingContent] = useState<string | null>(null);

  function notify(type: "success" | "error", text: string) {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  }

  async function refreshAllData() {
    try {
      const [ovRes, prRes, mdRes, ctRes] = await Promise.all([
        fetch("/api/admin/overview", { cache: "no-store" }),
        fetch("/api/admin/projects", { cache: "no-store" }),
        fetch("/api/admin/media", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
      ]);
      if (ovRes.ok) {
        const d = await ovRes.json();
        if (d.overview) setOverview(d.overview);
      }
      if (prRes.ok) {
        const d = await prRes.json();
        if (d.projects) setProjects(d.projects);
      }
      if (mdRes.ok) {
        const d = await mdRes.json();
        if (d.media) setMedia(d.media);
      }
      if (ctRes.ok) {
        const d = await ctRes.json();
        if (d.categories) setCategories(d.categories);
      }
    } catch {
      // Keep existing state on transient error
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  // Upload one or multiple image files via XHR for real upload progress
  async function uploadFiles(
    fileList: FileList | File[],
    onUploaded?: (assets: CmsMediaAsset[]) => void
  ) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploading(true);
    setUploadProgress(5);
    const uploadedAssets: CmsMediaAsset[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append("file", file);

        const asset = await new Promise<CmsMediaAsset>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("POST", "/api/admin/media");
          xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) {
              const filePct = ev.loaded / ev.total;
              const overall = Math.round(
                ((i + filePct) / files.length) * 100
              );
              setUploadProgress(Math.max(8, overall));
            }
          };
          xhr.onload = () => {
            try {
              const data = JSON.parse(xhr.responseText);
              if (xhr.status >= 200 && xhr.status < 300 && data.ok) {
                resolve(data.asset);
              } else {
                reject(new Error(data.message || `Upload failed (${xhr.status})`));
              }
            } catch {
              reject(new Error("Unexpected server response during upload."));
            }
          };
          xhr.onerror = () => reject(new Error("Network error during upload."));
          xhr.send(formData);
        });

        uploadedAssets.push(asset);
      }

      await refreshAllData();
      notify(
        "success",
        uploadedAssets.length === 1
          ? `Uploaded "${uploadedAssets[0].filename}" to image library.`
          : `Uploaded ${uploadedAssets.length} images to image library.`
      );
      if (onUploaded) onUploaded(uploadedAssets);
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  }

  async function handleSaveProject(targetStatus?: "draft" | "published") {
    if (!editingProject) return;
    if (!editingProject.title.trim()) {
      notify("error", "Please enter a project title.");
      return;
    }

    setSavingProject(true);
    const statusToSave = targetStatus ?? editingProject.status;

    const payload = {
      title: editingProject.title.trim(),
      subtitle: editingProject.subtitle.trim(),
      category:
        editingProject.category ||
        categories[0]?.name ||
        "Residential Interiors",
      location: editingProject.location.trim(),
      year: editingProject.year.trim(),
      status: statusToSave,
      featured: editingProject.featured,
      layoutVariant: editingProject.layoutVariant,
      excerpt: editingProject.excerpt.trim(),
      overview: editingProject.overview.trim(),
      designConcept: editingProject.designConcept.trim(),
      materialNotes: editingProject.materialNotesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      heroImage: editingProject.heroImage.trim(),
      heroAlt: (editingProject.heroAlt || editingProject.title).trim(),
      secondaryImage: editingProject.secondaryImage.trim(),
      secondaryAlt: editingProject.secondaryAlt.trim(),
      gallery: editingProject.gallery,
      isPlaceholder: editingProject.isPlaceholder,
    };

    try {
      const isUpdate = Boolean(editingProject.id);
      const url = isUpdate
        ? `/api/admin/projects/${editingProject.id}`
        : "/api/admin/projects";
      const method = isUpdate ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        notify("error", data.message || "Could not save project.");
        return;
      }

      await refreshAllData();
      setEditingProject(projectToForm(data.project));
      notify(
        "success",
        statusToSave === "published"
          ? `"${data.project.title}" is now published live on the website.`
          : `"${data.project.title}" saved as draft.`
      );
    } catch {
      notify("error", "Network error while saving project.");
    } finally {
      setSavingProject(false);
    }
  }

  async function handleQuickTogglePublish(project: CmsProject) {
    const nextStatus = project.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      await refreshAllData();
      notify(
        "success",
        nextStatus === "published"
          ? `"${project.title}" published live.`
          : `"${project.title}" moved to drafts.`
      );
    } else {
      notify("error", data.message || "Failed to update project status.");
    }
  }

  async function handleDeleteProject(project: CmsProject) {
    const res = await fetch(`/api/admin/projects/${project.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      if (editingProject?.id === project.id) {
        setEditingProject(null);
      }
      await refreshAllData();
      notify("success", `"${project.title}" deleted.`);
    } else {
      notify("error", data.message || "Failed to delete project.");
    }
  }

  function moveGalleryItem(index: number, direction: -1 | 1) {
    if (!editingProject) return;
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= editingProject.gallery.length) return;
    const copy = [...editingProject.gallery];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setEditingProject({ ...editingProject, gallery: copy });
  }

  async function handleSaveMediaMeta(id: string) {
    const res = await fetch(`/api/admin/media/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        altText: mediaAltDraft,
        description: mediaDescDraft,
      }),
    });
    if (res.ok) {
      setEditingMediaId(null);
      await refreshAllData();
      notify("success", "Image details updated.");
    } else {
      notify("error", "Could not update image details.");
    }
  }

  async function handleDeleteMedia(asset: CmsMediaAsset) {
    const res = await fetch(`/api/admin/media/${asset.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshAllData();
      notify("success", `Deleted "${asset.filename}".`);
    } else {
      notify("error", "Could not delete image.");
    }
  }

  async function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategoryName.trim() }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setNewCategoryName("");
      await refreshAllData();
      notify("success", `Category "${data.category.name}" created.`);
    } else {
      notify("error", data.message || "Could not create category.");
    }
  }

  async function handleRenameCategory(id: string) {
    if (!editingCategoryName.trim()) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editingCategoryName.trim() }),
    });
    if (res.ok) {
      setEditingCategoryId(null);
      await refreshAllData();
      notify("success", "Category updated.");
    } else {
      notify("error", "Could not update category.");
    }
  }

  async function handleDeleteCategory(cat: CmsCategory) {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshAllData();
      notify("success", `Deleted category "${cat.name}".`);
    } else {
      notify("error", "Could not delete category.");
    }
  }

  async function handleSaveContentSection(
    section: keyof EditableSiteContent,
    value: unknown
  ) {
    setSavingContent(section);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, value }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSiteContent(data.content);
        notify("success", "Website content saved and published live.");
      } else {
        notify("error", data.message || "Could not save content.");
      }
    } catch {
      notify("error", "Network error while saving content.");
    } finally {
      setSavingContent(null);
    }
  }

  function handleSelectFromMediaPicker(asset: CmsMediaAsset) {
    if (mediaPickerTarget === "hero" && editingProject) {
      setEditingProject({
        ...editingProject,
        heroImage: asset.url,
        heroAlt: editingProject.heroAlt || asset.altText,
      });
    } else if (mediaPickerTarget === "gallery" && editingProject) {
      setEditingProject({
        ...editingProject,
        gallery: [
          ...editingProject.gallery,
          {
            src: asset.url,
            alt: asset.altText || editingProject.title,
            caption: asset.description || "",
            span: "standard",
          },
        ],
      });
    } else if (mediaPickerTarget === "site-hero") {
      setSiteContent({
        ...siteContent,
        hero: {
          ...siteContent.hero,
          heroImage: asset.url,
          heroImageAlt: asset.altText || siteContent.hero.heroImageAlt,
        },
      });
    } else if (mediaPickerTarget === "site-studio") {
      setSiteContent({
        ...siteContent,
        studio: {
          ...siteContent.studio,
          studioImage: asset.url,
          studioImageAlt: asset.altText || siteContent.studio.studioImageAlt,
        },
      });
    } else if (mediaPickerTarget === "site-founder") {
      setSiteContent({
        ...siteContent,
        founder: {
          ...siteContent.founder,
          portraitImage: asset.url,
          portraitAlt: asset.altText || siteContent.founder.portraitAlt,
        },
      });
    }
    setMediaPickerTarget(null);
  }

  const inputClass =
    "w-full border border-hairline bg-ivory px-3.5 py-2.5 text-sm text-charcoal placeholder:text-stone/50 focus:border-bronze focus:outline-none";
  const labelClass = "eyebrow mb-1.5 block text-stone";

  const currentProjectRecord = editingProject?.id
    ? projects.find((p) => p.id === editingProject.id)
    : null;

  return (
    <div className="min-h-[100svh] bg-ivory text-charcoal lg:flex">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-hairline bg-ivory/95 px-5 backdrop-blur-md lg:hidden">
        <span className="text-xs font-medium tracking-[0.26em] uppercase">
          {SITE.name} · Admin
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
          className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileMenuOpen ? "fixed inset-0 top-16 z-30 flex" : "hidden"
        } w-full flex-col justify-between border-r border-hairline bg-cream/85 p-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0`}
      >
        <div>
          <div className="mb-10 hidden border-b border-hairline pb-6 lg:block">
            <Link
              href="/"
              className="text-xs font-medium tracking-[0.28em] uppercase text-charcoal"
            >
              {SITE.name}
            </Link>
            <p className="eyebrow mt-2 text-bronze">Studio CMS</p>
          </div>

          <nav aria-label="Admin navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-3.5 py-3 text-left text-xs tracking-[0.16em] uppercase transition-colors ${
                    isActive
                      ? "bg-obsidian text-ivory"
                      : "text-charcoal/80 hover:bg-ivory hover:text-charcoal"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`text-[0.65rem] ${
                        isActive ? "text-white/60" : "text-stone"
                      }`}
                    >
                      {item.num}.
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <Icon className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-between px-3.5 py-3 text-left text-xs tracking-[0.16em] uppercase text-stone transition-colors hover:bg-ivory hover:text-red-700"
            >
              <span className="flex items-center gap-3">
                <span className="text-[0.65rem]">07.</span>
                <span>Logout</span>
              </span>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </nav>
        </div>

        <div className="space-y-4 border-t border-hairline pt-5">
          <div>
            <p className="eyebrow text-stone">Signed In As</p>
            <p className="mt-1 truncate text-xs text-charcoal">{ownerEmail}</p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="inline-flex w-full items-center justify-between border border-charcoal/25 px-3.5 py-2.5 text-[0.6875rem] font-medium tracking-[0.2em] uppercase text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
          >
            <span>View Public Website</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-12 lg:px-14">
        {/* Global Status Toast */}
        {toast && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-4 border px-5 py-3.5 text-xs ${
              toast.type === "success"
                ? "border-bronze bg-cream text-charcoal"
                : "border-red-300 bg-red-50 text-red-900"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === "success" && (
                <Check className="h-4 w-4 shrink-0 text-bronze" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4 opacity-60 hover:opacity-100" />
            </button>
          </div>
        )}

        {/* 01. OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-10">
            <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow text-bronze">01 · Overview</p>
                <h1 className="font-editorial mt-2 text-4xl font-light text-charcoal md:text-5xl">
                  Studio Overview
                </h1>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingProject(
                    emptyProjectForm(
                      categories[0]?.name || "Residential Interiors"
                    )
                  );
                  setActiveTab("projects");
                }}
                className="inline-flex items-center justify-center gap-2 bg-obsidian px-6 py-3.5 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-ivory transition-colors hover:bg-bronze"
              >
                <FolderPlus className="h-4 w-4" aria-hidden="true" />
                <span>Create New Project</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {[
                { label: "Total Projects", value: overview.totalProjects },
                { label: "Published", value: overview.publishedProjects },
                { label: "Drafts", value: overview.draftProjects },
                { label: "Uploaded Images", value: overview.totalMedia },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="border border-hairline bg-cream/55 p-6"
                >
                  <p className="eyebrow text-stone">{stat.label}</p>
                  <p className="font-editorial mt-3 text-4xl font-light text-charcoal md:text-5xl">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="eyebrow text-stone">
                  Recently Updated Projects
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("projects")}
                  className="text-xs tracking-[0.16em] uppercase text-bronze hover:underline"
                >
                  Manage All →
                </button>
              </div>
              <div className="divide-y divide-hairline border border-hairline bg-cream/35">
                {overview.recentProjects.map((project) => (
                  <div
                    key={project.id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-editorial text-2xl font-light text-charcoal">
                          {project.title}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 text-[0.625rem] tracking-[0.18em] uppercase ${
                            project.status === "published"
                              ? "bg-obsidian text-ivory"
                              : "border border-bronze/50 text-bronze"
                          }`}
                        >
                          {project.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-stone">
                        {project.category}
                        {project.location ? ` · ${project.location}` : ""}
                        {project.year ? ` · ${project.year}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProject(projectToForm(project));
                        setActiveTab("projects");
                      }}
                      className="border border-charcoal/25 px-4 py-2 text-[0.6875rem] tracking-[0.18em] uppercase hover:bg-charcoal hover:text-ivory"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 02. PROJECTS */}
        {activeTab === "projects" && (
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow text-bronze">02 · Portfolio Management</p>
                <h1 className="font-editorial mt-2 text-4xl font-light text-charcoal">
                  {editingProject
                    ? editingProject.id
                      ? `Edit — ${editingProject.title}`
                      : "New Project"
                    : "Projects"}
                </h1>
              </div>

              {editingProject ? (
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="border border-charcoal/25 px-5 py-2.5 text-[0.7rem] tracking-[0.2em] uppercase hover:bg-cream"
                >
                  ← Back to All Projects
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setEditingProject(
                      emptyProjectForm(
                        categories[0]?.name || "Residential Interiors"
                      )
                    )
                  }
                  className="inline-flex items-center gap-2 bg-obsidian px-6 py-3.5 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-ivory hover:bg-bronze"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Project</span>
                </button>
              )}
            </div>

            {!editingProject ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="flex flex-col justify-between border border-hairline bg-cream/40"
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="eyebrow text-bronze">
                            {project.number} · {project.category}
                          </p>
                          <h2 className="font-editorial mt-1.5 text-3xl font-light text-charcoal">
                            {project.title}
                          </h2>
                          <p className="mt-1 text-xs text-stone">
                            {[project.location, project.year]
                              .filter(Boolean)
                              .join(" · ") || "No location/year set"}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-1 text-[0.625rem] tracking-[0.18em] uppercase ${
                            project.status === "published"
                              ? "bg-obsidian text-ivory"
                              : "border border-bronze text-bronze"
                          }`}
                        >
                          {project.status}
                        </span>
                      </div>
                      {project.excerpt && (
                        <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-stone">
                          {project.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline bg-ivory/70 px-6 py-3.5">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject(projectToForm(project))
                          }
                          className="border border-charcoal/25 px-3.5 py-1.5 text-[0.65rem] tracking-[0.18em] uppercase hover:bg-charcoal hover:text-ivory"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickTogglePublish(project)}
                          className="border border-bronze/50 px-3.5 py-1.5 text-[0.65rem] tracking-[0.18em] uppercase text-bronze hover:bg-bronze hover:text-ivory"
                        >
                          {project.status === "published"
                            ? "Unpublish"
                            : "Publish"}
                        </button>
                        <Link
                          href={
                            project.status === "published"
                              ? `/projects/${project.slug}`
                              : `/projects/${project.slug}?preview=1`
                          }
                          target="_blank"
                          className="inline-flex items-center gap-1 border border-hairline px-3 py-1.5 text-[0.65rem] tracking-[0.18em] uppercase text-stone hover:text-charcoal"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Preview</span>
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project)}
                        aria-label={`Delete ${project.title}`}
                        className="p-1.5 text-stone hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Project Create / Edit Form */
              <div className="space-y-8 border border-hairline bg-cream/35 p-6 md:p-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label htmlFor="proj-title" className={labelClass}>
                      Project Title *
                    </label>
                    <input
                      id="proj-title"
                      type="text"
                      value={editingProject.title}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          title: e.target.value,
                        })
                      }
                      placeholder="e.g. Maitama Courtyard Residence"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-subtitle" className={labelClass}>
                      Subtitle
                    </label>
                    <input
                      id="proj-subtitle"
                      type="text"
                      value={editingProject.subtitle}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          subtitle: e.target.value,
                        })
                      }
                      placeholder="e.g. Travertine, warm oak, and daylight"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="proj-category" className={labelClass}>
                      Category *
                    </label>
                    <select
                      id="proj-category"
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          category: e.target.value,
                        })
                      }
                      className={inputClass}
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="proj-layout" className={labelClass}>
                      Spatial Journal Layout Rhythm
                    </label>
                    <select
                      id="proj-layout"
                      value={editingProject.layoutVariant}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          layoutVariant: e.target.value as JournalLayoutVariant,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="panorama">Full-Width Panorama</option>
                      <option value="split">Asymmetric Split-Screen</option>
                      <option value="offset">Oversized Offset Frame</option>
                      <option value="diptych">Exhibition Diptych</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="proj-location" className={labelClass}>
                      Location (Optional)
                    </label>
                    <input
                      id="proj-location"
                      type="text"
                      value={editingProject.location}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          location: e.target.value,
                        })
                      }
                      placeholder="e.g. Abuja"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="proj-year" className={labelClass}>
                      Completion Year (Optional)
                    </label>
                    <input
                      id="proj-year"
                      type="text"
                      value={editingProject.year}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          year: e.target.value,
                        })
                      }
                      placeholder="e.g. 2026"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Cover Image Upload / Picker */}
                <div className="border-t border-hairline pt-6">
                  <p className={labelClass}>Cover Photograph</p>
                  <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
                    {editingProject.heroImage ? (
                      <div className="relative h-28 w-44 shrink-0 overflow-hidden border border-hairline bg-ivory">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={editingProject.heroImage}
                          alt={editingProject.heroAlt || editingProject.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-28 w-44 shrink-0 items-center justify-center border border-dashed border-hairline bg-ivory text-xs text-stone">
                        No cover image
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 bg-obsidian px-4 py-2.5 text-[0.6875rem] tracking-[0.18em] uppercase text-ivory hover:bg-bronze">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Cover Image</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="hidden"
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            if (e.target.files) {
                              uploadFiles(e.target.files, (assets) => {
                                if (assets[0]) {
                                  setEditingProject((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          heroImage: assets[0].url,
                                          heroAlt:
                                            prev.heroAlt || assets[0].altText,
                                        }
                                      : prev
                                  );
                                }
                              });
                            }
                          }}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget("hero")}
                        className="border border-charcoal/25 px-4 py-2.5 text-[0.6875rem] tracking-[0.18em] uppercase hover:bg-ivory"
                      >
                        Choose from Library
                      </button>
                    </div>
                  </div>
                </div>

                {/* Project Copy */}
                <div className="space-y-5 border-t border-hairline pt-6">
                  <div>
                    <label htmlFor="proj-excerpt" className={labelClass}>
                      Short Excerpt (Shown in The Spatial Journal)
                    </label>
                    <textarea
                      id="proj-excerpt"
                      rows={2}
                      value={editingProject.excerpt}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          excerpt: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-overview" className={labelClass}>
                      Project Overview
                    </label>
                    <textarea
                      id="proj-overview"
                      rows={3}
                      value={editingProject.overview}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          overview: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-concept" className={labelClass}>
                      Design Concept
                    </label>
                    <textarea
                      id="proj-concept"
                      rows={3}
                      value={editingProject.designConcept}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          designConcept: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-materials" className={labelClass}>
                      Material &amp; Texture Notes (One per line)
                    </label>
                    <textarea
                      id="proj-materials"
                      rows={4}
                      value={editingProject.materialNotesText}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          materialNotesText: e.target.value,
                        })
                      }
                      placeholder={"Honed Roman travertine\nSmoked walnut joinery\nRaw Belgian linen"}
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Project Gallery with Upload + Reorder */}
                <div className="border-t border-hairline pt-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <p className={labelClass}>
                      Project Gallery ({editingProject.gallery.length} images)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 border border-charcoal bg-obsidian px-4 py-2 text-[0.65rem] tracking-[0.18em] uppercase text-ivory hover:bg-bronze">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Photos</span>
                        <input
                          type="file"
                          multiple
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="hidden"
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            if (e.target.files) {
                              uploadFiles(e.target.files, (assets) => {
                                setEditingProject((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        gallery: [
                                          ...prev.gallery,
                                          ...assets.map((a) => ({
                                            src: a.url,
                                            alt: a.altText || prev.title,
                                            caption: a.description || "",
                                            span: "standard" as const,
                                          })),
                                        ],
                                      }
                                    : prev
                                );
                              });
                            }
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget("gallery")}
                        className="border border-charcoal/25 px-4 py-2 text-[0.65rem] tracking-[0.18em] uppercase hover:bg-ivory"
                      >
                        Add from Library
                      </button>
                    </div>
                  </div>

                  {editingProject.gallery.length > 0 && (
                    <div className="space-y-3">
                      {editingProject.gallery.map((item, idx) => (
                        <div
                          key={`${item.src}-${idx}`}
                          className="flex flex-col gap-3 border border-hairline bg-ivory p-3 sm:flex-row sm:items-center"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.src}
                            alt={item.alt}
                            className="h-16 w-24 shrink-0 object-cover"
                          />
                          <input
                            type="text"
                            value={item.caption ?? ""}
                            onChange={(e) => {
                              const next = [...editingProject.gallery];
                              next[idx] = { ...next[idx], caption: e.target.value };
                              setEditingProject({
                                ...editingProject,
                                gallery: next,
                              });
                            }}
                            placeholder="Optional image caption"
                            className="flex-1 border border-hairline bg-cream/40 px-3 py-2 text-xs text-charcoal focus:border-bronze focus:outline-none"
                          />
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveGalleryItem(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move image up"
                              className="border border-hairline p-1.5 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveGalleryItem(idx, 1)}
                              disabled={idx === editingProject.gallery.length - 1}
                              aria-label="Move image down"
                              className="border border-hairline p-1.5 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProject({
                                  ...editingProject,
                                  gallery: editingProject.gallery.filter(
                                    (_, i) => i !== idx
                                  ),
                                });
                              }}
                              aria-label="Remove image from gallery"
                              className="border border-hairline p-1.5 text-stone hover:text-red-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Featured Checkbox + Save / Preview / Publish Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
                  <label className="inline-flex items-center gap-2.5 text-xs text-charcoal">
                    <input
                      type="checkbox"
                      checked={editingProject.featured}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          featured: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-bronze"
                    />
                    <span>Feature on Homepage Spatial Journal</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-3">
                    {currentProjectRecord && (
                      <Link
                        href={`/projects/${currentProjectRecord.slug}?preview=1`}
                        target="_blank"
                        className="inline-flex items-center gap-2 border border-hairline bg-ivory px-5 py-3 text-[0.7rem] tracking-[0.2em] uppercase text-charcoal hover:border-charcoal"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Preview</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      disabled={savingProject}
                      onClick={() => handleSaveProject("draft")}
                      className="border border-charcoal/30 bg-ivory px-6 py-3 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-charcoal hover:bg-cream disabled:opacity-50"
                    >
                      Save as Draft
                    </button>

                    <button
                      type="button"
                      disabled={savingProject}
                      onClick={() => handleSaveProject("published")}
                      className="bg-obsidian px-7 py-3 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-ivory hover:bg-bronze disabled:opacity-50"
                    >
                      {savingProject ? "Saving..." : "Publish Project"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 03. IMAGE LIBRARY */}
        {activeTab === "media" && (
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow text-bronze">03 · Image Library</p>
                <h1 className="font-editorial mt-2 text-4xl font-light text-charcoal">
                  Media Assets
                </h1>
                <p className="mt-1 text-xs text-stone">
                  JPEG, PNG, WebP, or AVIF · Up to 10 MB per image · Stored in{" "}
                  {systemInfo.storageMode === "cloudflare-r2"
                    ? "Cloudflare R2"
                    : systemInfo.storageMode === "cloudflare-kv"
                      ? "Cloudflare Workers KV"
                      : "local object storage (Cloudflare KV / R2 ready)"}
                </p>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 bg-obsidian px-6 py-3.5 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-ivory hover:bg-bronze">
                <Upload className="h-4 w-4" />
                <span>{uploading ? "Uploading..." : "Upload Images"}</span>
                <input
                  id="media-library-upload"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files) {
                      uploadFiles(e.target.files);
                      e.target.value = "";
                    }
                  }}
                />
              </label>
            </div>

            {uploading && (
              <div className="space-y-2 border border-hairline bg-cream/60 p-4">
                <div className="flex justify-between text-xs text-charcoal">
                  <span>Uploading photographs...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 w-full bg-hairline">
                  <div
                    className="h-full bg-bronze transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {media.length === 0 ? (
              <div className="border border-dashed border-hairline bg-cream/40 p-14 text-center">
                <p className="font-editorial text-2xl font-light text-charcoal">
                  No uploaded images yet
                </p>
                <p className="mt-2 text-xs text-stone">
                  Upload photographs from your computer or phone to use across
                  projects and website sections.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {media.map((asset) => (
                  <div
                    key={asset.id}
                    className="flex flex-col border border-hairline bg-cream/35"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-ivory">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.url}
                        alt={asset.altText || asset.filename}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      {editingMediaId === asset.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={mediaAltDraft}
                            onChange={(e) => setMediaAltDraft(e.target.value)}
                            placeholder="Alt text"
                            className={inputClass}
                          />
                          <input
                            type="text"
                            value={mediaDescDraft}
                            onChange={(e) => setMediaDescDraft(e.target.value)}
                            placeholder="Description / caption"
                            className={inputClass}
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveMediaMeta(asset.id)}
                              className="bg-obsidian px-3 py-1.5 text-[0.65rem] tracking-[0.18em] uppercase text-ivory"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingMediaId(null)}
                              className="border border-hairline px-3 py-1.5 text-[0.65rem] tracking-[0.18em] uppercase"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div>
                            <p className="truncate text-xs font-medium text-charcoal">
                              {asset.filename}
                            </p>
                            <p className="mt-1 text-[0.6875rem] text-stone">
                              {Math.round(asset.sizeBytes / 1024)} KB ·{" "}
                              {asset.altText || "No alt text"}
                            </p>
                          </div>
                          <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMediaId(asset.id);
                                setMediaAltDraft(asset.altText);
                                setMediaDescDraft(asset.description);
                              }}
                              className="text-[0.65rem] tracking-[0.18em] uppercase text-charcoal hover:text-bronze"
                            >
                              Edit Alt Text
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMedia(asset)}
                              aria-label={`Delete ${asset.filename}`}
                              className="text-stone hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 04. CATEGORIES */}
        {activeTab === "categories" && (
          <div className="max-w-2xl space-y-8">
            <div className="border-b border-hairline pb-6">
              <p className="eyebrow text-bronze">04 · Categories</p>
              <h1 className="font-editorial mt-2 text-4xl font-light text-charcoal">
                Project Categories
              </h1>
            </div>

            <form onSubmit={handleAddCategory} className="flex gap-3">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category name (e.g. Bespoke Joinery)"
                className={inputClass}
              />
              <button
                type="submit"
                className="shrink-0 bg-obsidian px-6 py-2.5 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-ivory hover:bg-bronze"
              >
                Add
              </button>
            </form>

            <div className="divide-y divide-hairline border border-hairline bg-cream/35">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  {editingCategoryId === cat.id ? (
                    <div className="flex flex-1 items-center gap-2">
                      <input
                        type="text"
                        value={editingCategoryName}
                        onChange={(e) => setEditingCategoryName(e.target.value)}
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => handleRenameCategory(cat.id)}
                        className="bg-obsidian px-4 py-2 text-[0.65rem] tracking-[0.18em] uppercase text-ivory"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCategoryId(null)}
                        className="border border-hairline px-3 py-2 text-[0.65rem] uppercase"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-sm text-charcoal">{cat.name}</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategoryId(cat.id);
                            setEditingCategoryName(cat.name);
                          }}
                          className="text-[0.65rem] tracking-[0.18em] uppercase text-stone hover:text-charcoal"
                        >
                          Rename
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          aria-label={`Delete category ${cat.name}`}
                          className="text-stone hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 05. WEBSITE CONTENT */}
        {activeTab === "content" && (
          <div className="max-w-3xl space-y-10">
            <div className="border-b border-hairline pb-6">
              <p className="eyebrow text-bronze">05 · Website Content</p>
              <h1 className="font-editorial mt-2 text-4xl font-light text-charcoal">
                Edit Website Copy &amp; Imagery
              </h1>
              <p className="mt-2 text-xs text-stone">
                Changes saved here publish directly to the live website while
                preserving the ALOY PROJECTS design system.
              </p>
            </div>

            {/* Hero Content */}
            <section className="space-y-5 border border-hairline bg-cream/35 p-6">
              <h2 className="font-editorial text-2xl font-light text-charcoal">
                Homepage Hero
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Headline Line 1</label>
                  <input
                    type="text"
                    value={siteContent.hero.headlineLine1}
                    onChange={(e) =>
                      setSiteContent({
                        ...siteContent,
                        hero: {
                          ...siteContent.hero,
                          headlineLine1: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Headline Line 2 (Italic)</label>
                  <input
                    type="text"
                    value={siteContent.hero.headlineLine2}
                    onChange={(e) =>
                      setSiteContent({
                        ...siteContent,
                        hero: {
                          ...siteContent.hero,
                          headlineLine2: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Supporting Text</label>
                <textarea
                  rows={2}
                  value={siteContent.hero.supportingText}
                  onChange={(e) =>
                    setSiteContent({
                      ...siteContent,
                      hero: {
                        ...siteContent.hero,
                        supportingText: e.target.value,
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setMediaPickerTarget("site-hero")}
                  className="border border-charcoal/25 px-4 py-2 text-[0.65rem] tracking-[0.18em] uppercase hover:bg-ivory"
                >
                  Change Hero Image
                </button>
                <button
                  type="button"
                  disabled={savingContent === "hero"}
                  onClick={() =>
                    handleSaveContentSection("hero", siteContent.hero)
                  }
                  className="bg-obsidian px-6 py-2.5 text-[0.6875rem] tracking-[0.2em] uppercase text-ivory hover:bg-bronze"
                >
                  {savingContent === "hero" ? "Saving..." : "Save Hero"}
                </button>
              </div>
            </section>

            {/* Studio Content */}
            <section className="space-y-5 border border-hairline bg-cream/35 p-6">
              <h2 className="font-editorial text-2xl font-light text-charcoal">
                The Studio Introduction
              </h2>
              <div>
                <label className={labelClass}>Introduction Paragraph 1</label>
                <textarea
                  rows={2}
                  value={siteContent.studio.introParagraph1}
                  onChange={(e) =>
                    setSiteContent({
                      ...siteContent,
                      studio: {
                        ...siteContent.studio,
                        introParagraph1: e.target.value,
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Introduction Paragraph 2</label>
                <textarea
                  rows={3}
                  value={siteContent.studio.introParagraph2}
                  onChange={(e) =>
                    setSiteContent({
                      ...siteContent,
                      studio: {
                        ...siteContent.studio,
                        introParagraph2: e.target.value,
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Philosophy Quote</label>
                <textarea
                  rows={2}
                  value={siteContent.studio.philosophyQuote}
                  onChange={(e) =>
                    setSiteContent({
                      ...siteContent,
                      studio: {
                        ...siteContent.studio,
                        philosophyQuote: e.target.value,
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setMediaPickerTarget("site-studio")}
                  className="border border-charcoal/25 px-4 py-2 text-[0.65rem] tracking-[0.18em] uppercase hover:bg-ivory"
                >
                  Change Studio Image
                </button>
                <button
                  type="button"
                  disabled={savingContent === "studio"}
                  onClick={() =>
                    handleSaveContentSection("studio", siteContent.studio)
                  }
                  className="bg-obsidian px-6 py-2.5 text-[0.6875rem] tracking-[0.2em] uppercase text-ivory hover:bg-bronze"
                >
                  {savingContent === "studio" ? "Saving..." : "Save About Us"}
                </button>
              </div>
            </section>

            {/* Founder (Hope) Content */}
            <section className="space-y-5 border border-hairline bg-cream/35 p-6">
              <h2 className="font-editorial text-2xl font-light text-charcoal">
                Founder — Hope
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Founder Name</label>
                  <input
                    value={siteContent.founder.name}
                    onChange={(e) =>
                      setSiteContent({
                        ...siteContent,
                        founder: {
                          ...siteContent.founder,
                          name: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Role / Designation</label>
                  <input
                    value={siteContent.founder.role}
                    onChange={(e) =>
                      setSiteContent({
                        ...siteContent,
                        founder: {
                          ...siteContent.founder,
                          role: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Personal Introduction</label>
                <textarea
                  rows={3}
                  value={siteContent.founder.introParagraph1}
                  onChange={(e) =>
                    setSiteContent({
                      ...siteContent,
                      founder: {
                        ...siteContent.founder,
                        introParagraph1: e.target.value,
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Design Philosophy &amp; Approach</label>
                <textarea
                  rows={3}
                  value={siteContent.founder.introParagraph2}
                  onChange={(e) =>
                    setSiteContent({
                      ...siteContent,
                      founder: {
                        ...siteContent.founder,
                        introParagraph2: e.target.value,
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Founder Quote (optional)</label>
                <textarea
                  rows={2}
                  value={siteContent.founder.philosophyQuote}
                  onChange={(e) =>
                    setSiteContent({
                      ...siteContent,
                      founder: {
                        ...siteContent.founder,
                        philosophyQuote: e.target.value,
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setMediaPickerTarget("site-founder")}
                  className="border border-charcoal/25 px-4 py-2 text-[0.65rem] tracking-[0.18em] uppercase hover:bg-ivory"
                >
                  Change Founder Portrait
                </button>
                <button
                  type="button"
                  disabled={savingContent === "founder"}
                  onClick={() =>
                    handleSaveContentSection("founder", siteContent.founder)
                  }
                  className="bg-obsidian px-6 py-2.5 text-[0.6875rem] tracking-[0.2em] uppercase text-ivory hover:bg-bronze"
                >
                  {savingContent === "founder" ? "Saving..." : "Save Founder"}
                </button>
              </div>
            </section>

            {/* Contact Details */}
            <section className="space-y-5 border border-hairline bg-cream/35 p-6">
              <h2 className="font-editorial text-2xl font-light text-charcoal">
                Contact &amp; Social Information
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>WhatsApp Number (digits)</label>
                  <input
                    type="text"
                    value={siteContent.contact.whatsappNumber}
                    onChange={(e) =>
                      setSiteContent({
                        ...siteContent,
                        contact: {
                          ...siteContent.contact,
                          whatsappNumber: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Instagram URL</label>
                  <input
                    type="url"
                    value={siteContent.contact.instagramUrl}
                    onChange={(e) =>
                      setSiteContent({
                        ...siteContent,
                        contact: {
                          ...siteContent.contact,
                          instagramUrl: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Studio Email</label>
                  <input
                    type="email"
                    value={siteContent.contact.studioEmail}
                    onChange={(e) =>
                      setSiteContent({
                        ...siteContent,
                        contact: {
                          ...siteContent.contact,
                          studioEmail: e.target.value,
                        },
                      })
                    }
                    placeholder="studio@aloyprojects.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Studio Location</label>
                  <input
                    type="text"
                    value={siteContent.contact.studioLocation}
                    onChange={(e) =>
                      setSiteContent({
                        ...siteContent,
                        contact: {
                          ...siteContent.contact,
                          studioLocation: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Maitama, Abuja"
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingContent === "contact"}
                  onClick={() =>
                    handleSaveContentSection("contact", siteContent.contact)
                  }
                  className="bg-obsidian px-6 py-2.5 text-[0.6875rem] tracking-[0.2em] uppercase text-ivory hover:bg-bronze"
                >
                  {savingContent === "contact" ? "Saving..." : "Save Contact"}
                </button>
              </div>
            </section>
          </div>
        )}

        {/* 06. SETTINGS & BACKUPS */}
        {activeTab === "settings" && (
          <div className="max-w-2xl space-y-8">
            <div className="border-b border-hairline pb-6">
              <p className="eyebrow text-bronze">06 · Settings &amp; Backups</p>
              <h1 className="font-editorial mt-2 text-4xl font-light text-charcoal">
                Infrastructure &amp; Backup
              </h1>
            </div>

            <div className="divide-y divide-hairline border border-hairline bg-cream/35 text-sm">
              <div className="flex items-center justify-between p-5">
                <span className="eyebrow text-stone">Database Engine</span>
                <span className="font-medium text-charcoal">
                  {systemInfo.databaseMode === "cloudflare-d1"
                    ? "Cloudflare D1 (Connected)"
                    : "Local SQLite (Cloudflare D1 Schema)"}
                </span>
              </div>
              <div className="flex items-center justify-between p-5">
                <span className="eyebrow text-stone">Image Storage</span>
                <span className="font-medium text-charcoal">
                  {systemInfo.storageMode === "cloudflare-r2"
                    ? "Cloudflare R2 (Connected)"
                    : systemInfo.storageMode === "cloudflare-kv"
                      ? "Cloudflare Workers KV (Connected)"
                      : "Local Object Store (Cloudflare KV / R2 Ready)"}
                </span>
              </div>
              <div className="flex items-center justify-between p-5">
                <span className="eyebrow text-stone">Approved Owner Emails</span>
                <span className="font-medium text-charcoal">
                  {systemInfo.allowedEmailCount} configured via environment
                </span>
              </div>
              <div className="flex items-center justify-between p-5">
                <span className="eyebrow text-stone">OTP Email Delivery</span>
                <span className="font-medium text-charcoal">
                  {systemInfo.emailDeliveryConfigured
                    ? "Resend Configured"
                    : "Local Preview Mode"}
                </span>
              </div>
            </div>

            <div className="border border-hairline bg-cream/45 p-6">
              <p className="eyebrow text-bronze">Session Security</p>
              <h2 className="font-editorial mt-2 text-2xl font-light text-charcoal">
                Revoke All Active Sessions
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-stone">
                Immediately invalidate every active owner sign-in session across
                all browsers and phones. You will be redirected to sign in again.
              </p>
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/admin/auth/revoke-all", { method: "POST" });
                  router.push("/admin/login");
                  router.refresh();
                }}
                className="mt-5 inline-flex items-center gap-2 border border-charcoal px-6 py-3 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-charcoal hover:bg-obsidian hover:text-ivory"
              >
                <span>Revoke All Sessions</span>
              </button>
            </div>

            <div className="border border-hairline bg-cream/45 p-6">
              <p className="eyebrow text-bronze">Data Backup</p>
              <h2 className="font-editorial mt-2 text-2xl font-light text-charcoal">
                Download Complete Content Backup
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-stone">
                Export all projects, categories, media metadata, and website
                copy as a timestamped JSON snapshot for off-site archival.
              </p>
              <a
                href="/api/admin/backup"
                className="mt-5 inline-flex items-center gap-2 bg-obsidian px-6 py-3 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-ivory hover:bg-bronze"
              >
                <Download className="h-4 w-4" />
                <span>Download JSON Backup</span>
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Media Picker Modal */}
      {mediaPickerTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose image from library"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/70 p-4 backdrop-blur-sm"
          onClick={() => setMediaPickerTarget(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-3xl overflow-y-auto border border-hairline bg-ivory p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-editorial text-2xl font-light text-charcoal">
                Select from Image Library
              </h2>
              <button
                type="button"
                onClick={() => setMediaPickerTarget(null)}
                aria-label="Close library picker"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {media.length === 0 ? (
              <p className="py-10 text-center text-xs text-stone">
                No uploaded images yet. Upload an image first in the Image
                Library.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {media.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => handleSelectFromMediaPicker(asset)}
                    className="group overflow-hidden border border-hairline bg-cream text-left hover:border-bronze"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.url}
                        alt={asset.altText || asset.filename}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    </div>
                    <p className="truncate p-2 text-[0.6875rem] text-charcoal">
                      {asset.filename}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
