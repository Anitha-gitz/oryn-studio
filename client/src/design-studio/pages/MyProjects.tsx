import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Copy, FolderOpen, Plus, Share2, Trash2 } from "lucide-react";
import { api, getStoredToken } from "../services/api";
import { useEditorStore } from "../store/editorStore";
import type { SavedProjectSummary } from "../types/design.types";

const MyProjects = () => {
  const navigate = useNavigate();
  const { projectId, loadProjectData, resetProject } = useEditorStore();
  const [projects, setProjects] = useState<SavedProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    if (!getStoredToken()) {
      setLoading(false);
      setError("Sign in inside the Design Studio to view your cloud-saved MongoDB projects.");
      return;
    }
    try {
      const res = await api.listProjects();
      setProjects(res.projects);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openProject = (proj: SavedProjectSummary) => {
    loadProjectData({
      id: proj._id,
      projectName: proj.name,
      floors: proj.floors,
      rooms: proj.rooms,
      balconies: proj.balconies,
      customWalls: proj.customWalls,
      customFloors: proj.customFloors,
      annotations: proj.annotations,
      settings: proj.settings as never,
      ...( { mergedWallPairs: proj.mergedWallPairs ?? [], separateWallPairs: proj.separateWallPairs ?? [] } as object ),
    });
    navigate("/design-studio");
  };

  const handleNew = () => {
    resetProject(true);
    navigate("/design-studio");
  };

  const handleDuplicate = async (id: string) => {
    await api.duplicateProject(id);
    fetchProjects();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this project permanently?")) return;
    await api.deleteProject(id);
    if (projectId === id) {
      resetProject(false);
    }
    fetchProjects();
  };

  const handleShare = async (id: string) => {
    const res = await api.shareProject(id, true);
    if (res.sharePath) {
      const url = `${window.location.origin}${res.sharePath}`;
      await navigator.clipboard.writeText(url).catch(() => {});
      alert(`Share link copied:\n${url}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#21151B] px-6 py-8 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/design-studio")}
              className="rounded-lg border border-white/15 p-2 text-white/70 hover:border-[#f8be38] hover:text-[#f8be38]"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <p className="text-[10px] tracking-[0.22em] text-[#BFD8EF] uppercase">
                ORYN Studio Workspace
              </p>
              <h1 className="font-serif text-3xl">My Projects</h1>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNew}
            className="flex items-center gap-2 rounded-lg bg-[#f8be38] px-4 py-2.5 text-xs font-semibold text-[#21151B] hover:bg-[#ffcf5d]"
          >
            <Plus size={15} /> New Design Project
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-white/50">Loading your projects...</p>
        ) : error ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center">
            <p className="mb-4 text-sm text-white/70">{error}</p>
            <button
              type="button"
              onClick={() => navigate("/design-studio")}
              className="rounded-lg bg-[#860239] px-5 py-2 text-xs font-medium text-[#DCEBFA] hover:bg-[#ad084d]"
            >
              Return to Design Studio
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-10 text-center">
            <FolderOpen size={32} className="mx-auto mb-3 text-[#f8be38]/70" />
            <p className="mb-1 text-base">No saved projects yet</p>
            <p className="mb-5 text-xs text-white/50">
              Create your first interior concept and save it to your account.
            </p>
            <button
              type="button"
              onClick={handleNew}
              className="rounded-lg bg-[#f8be38] px-5 py-2 text-xs font-semibold text-[#21151B]"
            >
              Launch Studio
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <article
                key={p._id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-[#f8be38]/50"
              >
                <div>
                  <h2 className="font-serif text-xl text-white">{p.name}</h2>
                  <p className="mt-1 text-xs text-[#BFD8EF]">
                    {p.rooms?.length || 0} room(s) · Updated{" "}
                    {p.updatedAt
                      ? new Date(p.updatedAt).toLocaleDateString()
                      : "recently"}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openProject(p)}
                    className="flex-1 rounded bg-[#860239] py-2 text-[11px] font-medium text-[#DCEBFA] hover:bg-[#ad084d]"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(p._id)}
                    title="Share"
                    className="rounded border border-white/15 p-2 text-white/60 hover:text-[#f8be38]"
                  >
                    <Share2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(p._id)}
                    title="Duplicate"
                    className="rounded border border-white/15 p-2 text-white/60 hover:text-[#BFD8EF]"
                  >
                    <Copy size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    title="Delete"
                    className="rounded border border-white/15 p-2 text-white/60 hover:text-red-300"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProjects;
