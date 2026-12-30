import { Plus, Trash2 } from "lucide-react";
import { resolveBackdrop } from "../data/luxuryBackdrops";
import { getThemeById } from "../data/themes";
import { VideoProject } from "../types";

interface ProjectsViewProps {
  projects: VideoProject[];
  activeProjectId: string;
  onOpenProject: (project: VideoProject) => void;
  onDeleteProject: (id: string) => void;
  onCreateNew: () => void;
}

export function ProjectsView({
  projects,
  activeProjectId,
  onOpenProject,
  onDeleteProject,
  onCreateNew,
}: ProjectsViewProps) {
  return (
    <div className="h-full overflow-y-auto px-6 lg:px-10 py-8">
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1E2623]">
          <div>
            <p className="text-xs text-[#C8A252] mb-1.5">Saved locally in your browser</p>
            <h1
              className="text-3xl font-semibold text-[#F4F1E8]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Your Short Video Projects
            </h1>
          </div>
          <button
            type="button"
            onClick={onCreateNew}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold studio-3d-btn-gold rounded-lg whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Short Video
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-8">
          {projects.map((proj) => {
            const theme = getThemeById(proj.themeId);
            const totalDuration = proj.slides.reduce((acc, s) => acc + s.duration, 0);
            const firstArabic = proj.slides[0]?.arabic || "";
            const isActive = proj.id === activeProjectId;

            return (
              <div
                key={proj.id}
                className={`group rounded-xl overflow-hidden studio-3d-card border ${
                  isActive ? "border-[#C8A252]" : "border-[#222B27] hover:border-[#3D4C45]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(proj)}
                  className="w-full text-left"
                >
                  <div
                    className="h-48 px-5 flex flex-col items-center justify-center text-center relative overflow-hidden"
                    style={{
                      background: `linear-gradient(${theme.gradientAngle}deg, ${theme.bgStops[0]}, ${theme.bgStops[1]} 55%, ${theme.bgStops[2]})`,
                    }}
                  >
                    {(() => {
                      const bp = resolveBackdrop(proj.settings.backdropPhoto);
                      if (!bp.src) return null;
                      return (
                        <img
                          src={bp.src}
                          alt={proj.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          style={bp.luxury?.filter ? { filter: bp.luxury.filter } : undefined}
                          className="absolute inset-0 w-full h-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                        />
                      );
                    })()}
                    <div
                      className="absolute inset-0"
                      style={{
                        background: theme.isLight
                          ? `linear-gradient(180deg, ${theme.bgStops[0]}66, ${theme.bgStops[1]}99)`
                          : `linear-gradient(180deg, rgba(5,8,8,0.38), rgba(5,8,8,0.68))`,
                      }}
                    />
                    <p
                      dir="rtl"
                      className="relative z-10 text-xl leading-loose line-clamp-2 drop-shadow"
                      style={{
                        fontFamily: "var(--font-arabic)",
                        color: theme.primaryTextColor,
                      }}
                    >
                      {firstArabic || theme.arabicMotif}
                    </p>
                    <span
                      className="relative z-10 mt-2 text-[11px] font-mono tabular-nums opacity-85"
                      style={{ color: theme.accentColor }}
                    >
                      {proj.settings.aspectRatio} · {totalDuration.toFixed(1)}s
                    </span>
                  </div>
                </button>
                <div className="p-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenProject(proj)}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="text-sm font-medium text-[#EAE8E1] truncate">
                      {proj.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#8B958F] truncate">
                      {theme.name} · {proj.slides.length} slides
                    </div>
                  </button>
                  {projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteProject(proj.id)}
                      aria-label={`Delete ${proj.title}`}
                      className="p-2 text-[#7D8781] hover:text-[#E58A7E] rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
