import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type Konva from "konva";
import {
  MousePointer2,
  PenTool,
  Ruler,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Save,
  ArrowLeft,
  Columns2,
  Box,
  LayoutTemplate,
  Download,
  Share2,
  FolderOpen,
  User,
  LogOut,
  Copy,
  Trash2,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Crosshair,
  Sun,
  Moon,
  Play,
  Maximize2,
  Minimize2,
  Square,
  DoorOpen,
  Grid2x2,
} from "lucide-react";
import HelpGuideModal from "../components/HelpGuideModal";
import RotateDeviceModal from "../components/RotateDeviceModal";
import ContextualInspector from "../components/ContextualInspector";
import HouseTourModal from "../components/HouseTourModal";
import { useEditorStore } from "../store/editorStore";
import DesignCanvas from "../canvas/DesignCanvas";
import Scene3D from "../three/Scene3D";
import StudioSidebar from "../components/StudioSidebar";
import PropertiesPanel from "../components/PropertiesPanel";
import ExportModal from "../components/ExportModal";
import AuthModal from "../components/AuthModal";
import { api, getStoredToken, setStoredToken } from "../services/api";
import type { AuthUser, EditorTool, ViewMode } from "../types/design.types";

const DesignStudio = () => {
  const [searchParams] = useSearchParams();
  const stageRef = useRef<Konva.Stage | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const {
    projectId,
    projectName,
    saveStatus,
    lastSavedAt,
    viewMode,
    theme,
    toggleTheme,
    activeTool,
    zoom,
    floors,
    rooms,
    balconies,
    customWalls,
    customFloors,
    annotations,
    mergedWallPairs,
    separateWallPairs,
    settings,
    past,
    future,
    selectedElementId,
    setProjectName,
    setProjectMeta,
    setViewMode,
    setActiveTool,
    setZoom,
    zoomCamera3D,
    undo,
    redo,
    copySelected,
    pasteClipboard,
    duplicateSelectedFurniture,
    deleteFurniture,
    deleteOpening,
    deleteBalcony,
    updateOpening,
    updateFurniture,
    moveRoomBy,
    deleteCustomWall,
    deleteCustomFloor,
    pendingWallMerge,
    resolvePendingWallMerge,
    loadProjectData,
    recenterBuilding,
  } = useEditorStore();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(projectName);
  const [showExport, setShowExport] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [ctxInspector, setCtxInspector] = useState<{
    open: boolean;
    pos: { x: number; y: number } | null;
  }>({ open: false, pos: null });
  const [showAuth, setShowAuth] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileLeftOpen, setMobileLeftOpen] = useState(false);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Browser may block fullscreen on unsupported devices
    }
  };
  const [mobileRightOpen, setMobileRightOpen] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [showHelp, setShowHelp] = useState(() => {
    try {
      return !localStorage.getItem("oryn_help_seen_v1");
    } catch {
      return false;
    }
  });
  const [leftOpen, setLeftOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem("oryn_left_open") !== "false";
    } catch {
      return true;
    }
  });
  const [rightOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem("oryn_right_open") !== "false";
    } catch {
      return true;
    }
  });
  const [leftW, setLeftW] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem("oryn_left_w"));
      return saved >= 270 ? saved : 316;
    } catch {
      return 316;
    }
  });
  const [rightW, setRightW] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem("oryn_right_w"));
      return saved >= 250 ? saved : 288;
    } catch {
      return 288;
    }
  });
  const resizingSide = useRef<"left" | "right" | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem("oryn_left_open", String(leftOpen));
      localStorage.setItem("oryn_right_open", String(rightOpen));
      localStorage.setItem("oryn_left_w", String(leftW));
      localStorage.setItem("oryn_right_w", String(rightW));
    } catch {
      // ignore
    }
  }, [leftOpen, rightOpen, leftW, rightW]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!resizingSide.current) return;
      if (resizingSide.current === "left") {
        setLeftW(Math.max(270, Math.min(460, e.clientX)));
      } else {
        setRightW(Math.max(250, Math.min(440, window.innerWidth - e.clientX)));
      }
    };
    const onUp = () => {
      resizingSide.current = null;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  // Update tiny "last saved" label every 30s
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Warn user before refreshing / leaving page with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveStatus === "unsaved") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveStatus]);

  const savedLabel = (() => {
    if (saveStatus === "saving") return "Saving...";
    if (saveStatus === "unsaved") return "Not saved yet";
    if (!lastSavedAt) return "Local draft";
    const diffMin = Math.floor((nowTick - new Date(lastSavedAt).getTime()) / 60000);
    if (diffMin < 1) return "Saved";
    if (diffMin === 1) return "Saved 1m ago";
    return `Saved ${diffMin}m ago`;
  })();

  // Load current user & shared project link if present
  useEffect(() => {
    const shareToken = searchParams.get("share");
    if (shareToken) {
      api
        .getSharedProject(shareToken)
        .then((res) => {
          loadProjectData({
            id: null,
            projectName: `${res.project.name} (Shared)`,
            rooms: res.project.rooms,
            customWalls: res.project.customWalls,
            customFloors: res.project.customFloors,
            annotations: res.project.annotations,
            settings: res.project.settings as never,
          });
          notify("Loaded shared project");
        })
        .catch(() => notify("Shared project unavailable"));
    }

    if (getStoredToken()) {
      api
        .me()
        .then((res) => setUser(res.user))
        .catch(() => setStoredToken(null));
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c") {
        copySelected();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v") {
        pasteClipboard();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateSelectedFurniture();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedElementId) {
          deleteFurniture(selectedElementId);
          deleteOpening(selectedElementId);
          deleteCustomWall(selectedElementId);
          deleteCustomFloor(selectedElementId);
        }
      } else if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(
          e.key.toLowerCase()
        ) &&
        selectedElementId
      ) {
        const k = e.key.toLowerCase();
        const step = e.shiftKey ? 0.2 : 0.5;
        const state = useEditorStore.getState();

        // In 3D walkthrough mode, arrows move the camera instead
        if (state.viewMode === "3d" && state.cameraPreset === "walkthrough") {
          return;
        }

        // Slide selected Door or Window along its wall
        for (const r of state.rooms) {
          const op =
            r.doors.find((d) => d.id === selectedElementId) ??
            r.windows.find((w) => w.id === selectedElementId);
          if (op) {
            e.preventDefault();
            const isHoriz = op.wall === "north" || op.wall === "south";
            const delta = isHoriz
              ? k === "arrowleft"
                ? -step
                : k === "arrowright"
                  ? step
                  : 0
              : k === "arrowup"
                ? -step
                : k === "arrowdown"
                  ? step
                  : 0;
            if (delta !== 0) {
              const wallLen = isHoriz ? r.width : r.height;
              const nextOffset = Number(
                Math.max(0, Math.min(wallLen - op.width, op.offset + delta)).toFixed(2)
              );
              updateOpening(op.id, { offset: nextOffset });
            }
            return;
          }
        }

        // Nudge selected furniture in 2D/Split mode
        if (state.viewMode !== "3d") {
          for (const r of state.rooms) {
            const f = r.furniture.find((item) => item.id === selectedElementId);
            if (f && !f.locked) {
              e.preventDefault();
              const dx = k === "arrowleft" ? -step : k === "arrowright" ? step : 0;
              const dy = k === "arrowup" ? -step : k === "arrowdown" ? step : 0;
              updateFurniture(f.id, {
                x: Number(
                  Math.max(0.1, Math.min(r.width - f.width - 0.1, f.x + dx)).toFixed(2)
                ),
                y: Number(
                  Math.max(0.1, Math.min(r.height - f.height - 0.1, f.y + dy)).toFixed(2)
                ),
              });
              return;
            }
          }
          // Nudge selected room
          const selRoom = state.rooms.find((r) => r.id === selectedElementId);
          if (selRoom) {
            e.preventDefault();
            const dx = k === "arrowleft" ? -step : k === "arrowright" ? step : 0;
            const dy = k === "arrowup" ? -step : k === "arrowdown" ? step : 0;
            moveRoomBy(selRoom.id, dx, dy);
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedElementId, projectId, user]);

  const handleSave = async () => {
    if (!user || !getStoredToken()) {
      setProjectMeta({ saveStatus: "local", lastSavedAt: new Date().toISOString() });
      notify("Saved locally. Sign in to sync with MongoDB.");
      return;
    }

    setProjectMeta({ saveStatus: "saving" });
    try {
      const payload = {
        name: projectName,
        floors,
        rooms,
        balconies,
        customWalls,
        customFloors,
        annotations,
        mergedWallPairs,
        separateWallPairs,
        settings,
      };
      const res = projectId
        ? await api.updateProject(projectId, payload)
        : await api.createProject(payload);
      setProjectMeta({
        id: res.project._id,
        saveStatus: "saved",
        lastSavedAt: new Date().toISOString(),
      });
      notify("Project saved to MongoDB");
    } catch (err) {
      setProjectMeta({ saveStatus: "local" });
      notify(err instanceof Error ? err.message : "Cloud save unavailable — saved locally");
    }
  };

  const handleShare = async () => {
    if (!user || !projectId) {
      setShowExport(true);
      notify("Save to MongoDB to generate a live share URL");
      return;
    }
    try {
      const res = await api.shareProject(projectId, true);
      if (res.sharePath) {
        const url = `${window.location.origin}${res.sharePath}`;
        await navigator.clipboard.writeText(url).catch(() => {});
        notify("Share link copied to clipboard");
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not generate share link");
    }
  };

  const saveTitle = () => {
    const cleaned = titleDraft.trim();
    if (cleaned) setProjectName(cleaned);
    else setTitleDraft(projectName);
    setIsEditingTitle(false);
  };

  const tools: { id: EditorTool; label: string; icon: typeof MousePointer2 }[] = [
    { id: "select", label: "Select", icon: MousePointer2 },
    { id: "wall", label: "Draw Wall", icon: PenTool },
    { id: "floor", label: "Draw Floor", icon: Square },
    { id: "door", label: "Door", icon: DoorOpen },
    { id: "window", label: "Window", icon: Grid2x2 },
    { id: "measure", label: "Measure", icon: Ruler },
  ];

  const views: { id: ViewMode; label: string; icon: typeof Box }[] = [
    { id: "2d", label: "2D", icon: LayoutTemplate },
    { id: "split", label: "Split", icon: Columns2 },
    { id: "3d", label: "3D", icon: Box },
  ];

  return (
    <div
      className={`flex h-screen h-dvh flex-col overflow-hidden bg-[#21151B] text-white ${
        theme === "light" ? "studio-light" : ""
      }`}
    >
      {/* Main Header (exact 35px height) */}
      <header className="z-20 flex h-[35px] shrink-0 items-center justify-between border-b border-white/10 bg-[#170e13] px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            to="/"
            className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-md text-white/65 transition hover:bg-white/10 hover:text-[#f8be38]"
            aria-label="Back to website"
          >
            <ArrowLeft size={13} />
          </Link>

          <div className="flex min-w-0 items-center gap-2 leading-none">
            <span className="font-serif text-[15px] font-semibold leading-none tracking-wider text-white">
              ORYN <span className="text-[#f8be38]">STUDIO</span>
            </span>
            <span className="hidden rounded bg-[#860239]/60 px-1.5 py-[2px] text-[8px] font-medium leading-none tracking-wider text-[#DCEBFA] uppercase sm:inline">
              Building CAD
            </span>
          </div>

          <div className="hidden h-4 w-px bg-white/15 md:block" />

          {/* Editable Project Name */}
          <div className="hidden min-w-0 items-center md:flex">
            {isEditingTitle ? (
              <input
                autoFocus
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={saveTitle}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") {
                    setTitleDraft(projectName);
                    setIsEditingTitle(false);
                  }
                }}
                className="h-[26px] w-48 border-b border-[#f8be38] bg-transparent px-1 text-[11px] leading-none text-white outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setTitleDraft(projectName);
                  setIsEditingTitle(true);
                }}
                className="h-[26px] max-w-52 truncate border-b border-transparent px-1 text-[11px] font-medium leading-none text-white/90 hover:border-[#f8be38]"
                title="Click to rename project"
              >
                {projectName}
              </button>
            )}
          </div>
        </div>

        {/* Right Header Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme"}
            aria-label="Toggle Light/Dark theme"
            className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-md border border-white/15 text-white/75 transition hover:border-[#f8be38] hover:text-[#f8be38]"
          >
            {theme === "dark" ? <Sun size={12} /> : <Moon size={12} />}
          </button>

          <Link
            to="/design-studio/tutorial"
            title="Replay Tutorial"
            className="hidden h-[26px] items-center gap-1 rounded-md border border-white/15 px-2 text-[10px] font-medium leading-none text-[#BFD8EF] transition hover:border-[#f8be38] hover:text-[#f8be38] xl:inline-flex"
          >
            Tutorial
          </Link>

          <button
            type="button"
            onClick={() => setShowHelp(true)}
            title="Help & Shortcuts Guide"
            className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-md border border-white/15 text-white/75 transition hover:border-[#f8be38] hover:text-[#f8be38]"
          >
            <HelpCircle size={12} />
          </button>

          <Link
            to="/design-studio/projects"
            className="hidden h-[26px] items-center gap-1 rounded-md border border-white/15 px-2.5 text-[10px] font-medium leading-none text-white/80 transition hover:border-[#BFD8EF] hover:text-white sm:inline-flex"
          >
            <FolderOpen size={12} /> Projects
          </Link>

          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Full Screen" : "Enter Full Screen"}
            aria-label={isFullscreen ? "Exit Full Screen" : "Enter Full Screen"}
            className="inline-flex h-[24px] w-[24px] items-center justify-center rounded-md border border-white/15 text-white/75 transition hover:border-[#f8be38] hover:text-[#f8be38]"
          >
            {isFullscreen ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="hidden h-[24px] items-center gap-1 rounded-md border border-white/15 px-2 text-[9px] font-medium leading-none text-white/80 transition hover:border-[#BFD8EF] hover:text-white md:inline-flex"
          >
            <Share2 size={11} /> Share
          </button>

          <button
            type="button"
            onClick={() => setShowTour(true)}
            title="Start First-Person House Tour Preview"
            className="inline-flex h-[24px] items-center gap-1 rounded-md border border-[#f8be38]/45 bg-[#860239]/55 px-2 text-[9px] font-semibold leading-none text-[#F8F7F5] transition hover:bg-[#ad084d]"
          >
            <Play size={10} />
            <span className="hidden sm:inline">Preview</span>
          </button>

          <button
            type="button"
            onClick={() => setShowExport(true)}
            className="inline-flex h-[24px] items-center gap-1 rounded-md border border-[#BFD8EF]/40 bg-[#BFD8EF]/10 px-2 text-[9px] font-medium leading-none text-[#DCEBFA] transition hover:border-[#f8be38] hover:text-[#f8be38]"
          >
            <Download size={11} />
            <span className="hidden sm:inline">Export</span>
          </button>

          <div className="flex items-center gap-1.5">
            <span
              className={`hidden h-[26px] items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-medium leading-none sm:inline-flex ${
                saveStatus === "unsaved"
                  ? "border-[#f8be38]/40 bg-[#f8be38]/12 text-[#f8be38]"
                  : saveStatus === "saving"
                    ? "border-[#BFD8EF]/40 bg-[#BFD8EF]/12 text-[#BFD8EF]"
                    : saveStatus === "saved"
                      ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-300"
                      : "border-white/15 bg-white/[0.05] text-white/60"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  saveStatus === "unsaved"
                    ? "bg-[#f8be38]"
                    : saveStatus === "saving"
                      ? "animate-pulse bg-[#67b3ff]"
                      : saveStatus === "saved"
                        ? "bg-emerald-400"
                        : "bg-white/40"
                }`}
              />
              {savedLabel}
            </span>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-[26px] items-center gap-1 rounded-md bg-[#f8be38] px-3 text-[10px] font-semibold leading-none text-[#21151B] transition hover:bg-[#ffcf5d]"
            >
              <Save size={12} />
              <span>Save</span>
            </button>
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => {
                setStoredToken(null);
                setUser(null);
                notify("Signed out");
              }}
              title={`Signed in as ${user.email}`}
              className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-md border border-white/15 text-[#BFD8EF] hover:text-white"
            >
              <LogOut size={12} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="inline-flex h-[26px] items-center gap-1 rounded-md border border-white/15 px-2.5 text-[10px] font-medium leading-none text-white/80 hover:border-[#f8be38] hover:text-[#f8be38]"
            >
              <User size={12} />
              <span className="hidden lg:inline">Sign In</span>
            </button>
          )}
        </div>
      </header>

      {/* Secondary Architectural Toolbar (exact 35px height) */}
      <div className="z-10 flex h-[35px] shrink-0 items-center justify-between gap-2 overflow-x-auto border-b border-white/10 bg-[#1e1419] px-3 sm:px-4 no-scrollbar">
        {/* Drawing Tools + Mobile Library Toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMobileLeftOpen(true);
              setMobileRightOpen(false);
            }}
            className="inline-flex h-[26px] items-center gap-1 rounded-md border border-white/15 px-2 text-[10px] font-medium leading-none text-[#DCEBFA] lg:hidden"
            title="Open Library"
          >
            <PanelLeftOpen size={12} />
            <span className="hidden sm:inline">Library</span>
          </button>
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTool(tool.id)}
                className={`inline-flex h-[26px] items-center gap-1.5 rounded-md px-2.5 text-[10px] font-medium leading-none transition ${
                  activeTool === tool.id
                    ? "bg-[#860239] text-[#DCEBFA]"
                    : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Icon size={12} />
                <span className="hidden sm:inline">{tool.label}</span>
              </button>
            );
          })}

          <div className="mx-1 hidden h-4 w-px bg-white/15 sm:block" />

          <button
            type="button"
            onClick={duplicateSelectedFurniture}
            title="Duplicate selected (Ctrl+D)"
            className="hidden h-[26px] w-[26px] items-center justify-center rounded-md text-white/65 hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            <Copy size={12} />
          </button>
          <button
            type="button"
            onClick={() => {
              if (selectedElementId) {
                deleteFurniture(selectedElementId);
                deleteOpening(selectedElementId);
                deleteBalcony(selectedElementId);
                deleteCustomWall(selectedElementId);
                deleteCustomFloor(selectedElementId);
              }
            }}
            title="Delete selected"
            className="hidden h-[26px] w-[26px] items-center justify-center rounded-md text-white/65 hover:bg-red-500/20 hover:text-red-300 sm:inline-flex"
          >
            <Trash2 size={12} />
          </button>
        </div>

        {/* Center View Mode Switcher: 2D / Split / 3D */}
        <div className="flex h-[26px] items-center gap-0.5 rounded-md border border-white/15 bg-[#160e12] p-0.5">
          {views.map((v) => {
            const Icon = v.icon;
            const active = viewMode === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewMode(v.id)}
                className={`inline-flex h-[20px] items-center gap-1 rounded px-2.5 text-[10px] font-semibold leading-none transition ${
                  active
                    ? "bg-[#f8be38] text-[#21151B]"
                    : "text-white/65 hover:text-white"
                }`}
              >
                <Icon size={11} />
                <span>{v.label}</span>
              </button>
            );
          })}
        </div>

        {/* Undo / Redo & Zoom (works for BOTH 2D and 3D!) */}
        <div className="flex items-center gap-1 text-white/65">
          <button
            type="button"
            onClick={undo}
            disabled={past.length === 0}
            title="Undo (Ctrl+Z)"
            className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-md hover:bg-white/10 hover:text-white disabled:opacity-30"
          >
            <Undo2 size={13} />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Y)"
            className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-md hover:bg-white/10 hover:text-white disabled:opacity-30"
          >
            <Redo2 size={13} />
          </button>

          <button
            type="button"
            onClick={() => {
              recenterBuilding();
              notify("Building re-centered on grid");
            }}
            title="Re-center Building & Camera"
            aria-label="Re-center Building & Camera"
            className="hidden h-[26px] w-[26px] items-center justify-center rounded-md border border-[#f8be38]/35 bg-[#f8be38]/10 text-[#f8be38] transition hover:bg-[#f8be38]/20 sm:inline-flex"
          >
            <Crosshair size={13} />
          </button>

          <div className="mx-0.5 hidden h-4 w-px bg-white/15 sm:block" />

          <button
            type="button"
            onClick={() => {
              setZoom(zoom - 0.1);
              zoomCamera3D(-1);
            }}
            className="hidden h-[26px] w-[26px] items-center justify-center rounded-md hover:bg-white/10 hover:text-white sm:inline-flex"
            title="Zoom out (2D & 3D)"
          >
            <ZoomOut size={13} />
          </button>
          <span className="hidden w-9 text-center font-mono text-[10px] leading-none tabular-nums sm:inline">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => {
              setZoom(zoom + 0.1);
              zoomCamera3D(1);
            }}
            className="hidden h-[26px] w-[26px] items-center justify-center rounded-md hover:bg-white/10 hover:text-white sm:inline-flex"
            title="Zoom in (2D & 3D)"
          >
            <ZoomIn size={13} />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileRightOpen(true);
              setMobileLeftOpen(false);
            }}
            className="inline-flex h-[26px] items-center gap-1 rounded-md border border-white/15 px-2 text-[10px] font-medium leading-none text-[#DCEBFA] lg:hidden"
            title="Open Inspector"
          >
            <PanelRightOpen size={14} />
            <span className="hidden sm:inline">Edit</span>
          </button>
        </div>
      </div>

      {/* Main Workspace with Collapsible & Resizable Sidebars */}
      <main className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar */}
        {leftOpen ? (
          <aside
            className="relative hidden min-h-0 shrink-0 overflow-hidden border-r border-white/10 lg:flex lg:flex-col"
            style={{ width: leftW }}
          >
            <StudioSidebar />
            <button
              type="button"
              onClick={() => setLeftOpen(false)}
              title="Collapse left panel"
              className="absolute top-2.5 right-1.5 z-10 rounded bg-[#180f14]/80 p-1 text-white/45 hover:text-[#f8be38]"
            >
              <PanelLeftClose size={13} />
            </button>
          </aside>
        ) : (
          <div className="hidden shrink-0 flex-col items-center border-r border-white/10 bg-[#1c1217] py-2 lg:flex">
            <button
              type="button"
              onClick={() => setLeftOpen(true)}
              title="Expand left panel"
              className="rounded p-1.5 text-white/60 hover:bg-white/10 hover:text-[#f8be38]"
            >
              <PanelLeftOpen size={15} />
            </button>
          </div>
        )}

        {/* Left Resize Handle */}
        {leftOpen && (
          <div
            onMouseDown={() => {
              resizingSide.current = "left";
            }}
            className="hidden w-1 shrink-0 cursor-col-resize bg-transparent transition hover:bg-[#f8be38]/60 lg:block"
          />
        )}

        <section
          onContextMenu={(e) => {
            e.preventDefault();
            setCtxInspector({ open: true, pos: { x: e.clientX, y: e.clientY } });
          }}
          className={`relative grid min-h-0 min-w-0 flex-1 overflow-hidden bg-[#2a2126] ${
            viewMode === "split" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {(viewMode === "2d" || viewMode === "split") && (
            <div className="relative min-h-0 min-w-0 overflow-hidden border-b border-white/10 md:border-r md:border-b-0">
              <DesignCanvas stageRef={stageRef} />
            </div>
          )}
          {(viewMode === "3d" || viewMode === "split") && (
            <div className="relative min-h-0 min-w-0 overflow-hidden">
              <Scene3D canvasRef={glCanvasRef} />
            </div>
          )}

          {/* Subtle floating Inspector toggle when closed */}
          {!ctxInspector.open && selectedElementId && (
            <button
              type="button"
              onClick={() => setCtxInspector({ open: true, pos: null })}
              title="Open Contextual Inspector (or right-click any object)"
              className="absolute right-3 bottom-14 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#f8be38]/40 bg-[#1e1419]/90 px-3 py-1.5 text-[10px] font-medium text-[#f8be38] shadow-xl backdrop-blur-md hover:bg-[#2b1d24]"
            >
              Inspect
            </button>
          )}
        </section>
      </main>

      {/* Canva-Style Floating Contextual Inspector */}
      <ContextualInspector
        open={ctxInspector.open}
        position={ctxInspector.pos}
        onClose={() => setCtxInspector({ open: false, pos: null })}
      />

      {/* Real-Project House Tour Preview */}
      <HouseTourModal open={showTour} onClose={() => setShowTour(false)} />

      {/* Mobile & Tablet Slide-Over Drawers */}
      {(mobileLeftOpen || mobileRightOpen) && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => {
            setMobileLeftOpen(false);
            setMobileRightOpen(false);
          }}
        />
      )}

      {mobileLeftOpen && (
        <aside className="fixed inset-y-0 left-0 z-50 flex w-[min(90vw,330px)] flex-col border-r border-white/15 bg-[#1e1419] shadow-2xl lg:hidden">
          <StudioSidebar />
          <button
            type="button"
            onClick={() => setMobileLeftOpen(false)}
            aria-label="Close library"
            className="absolute top-2.5 right-2.5 z-10 rounded bg-[#150c11]/90 p-1.5 text-white/70 hover:text-[#f8be38]"
          >
            <PanelLeftClose size={15} />
          </button>
        </aside>
      )}

      {mobileRightOpen && (
        <aside className="fixed inset-y-0 right-0 z-50 flex w-[min(90vw,310px)] flex-col border-l border-white/15 bg-[#1e1419] shadow-2xl lg:hidden">
          <PropertiesPanel />
          <button
            type="button"
            onClick={() => setMobileRightOpen(false)}
            aria-label="Close inspector"
            className="absolute top-2.5 right-2.5 z-10 rounded bg-[#150c11]/90 p-1.5 text-white/70 hover:text-[#f8be38]"
          >
            <PanelRightClose size={15} />
          </button>
        </aside>
      )}

      {/* Modals */}
      <ExportModal
        open={showExport}
        onClose={() => setShowExport(false)}
        stageRef={stageRef}
        glCanvasRef={glCanvasRef}
      />
      <AuthModal
        open={showAuth}
        onClose={() => setShowAuth(false)}
        onAuthenticated={(u) => {
          setUser(u);
          notify(`Welcome, ${u.name}`);
        }}
      />
      <HelpGuideModal
        open={showHelp}
        onClose={() => {
          setShowHelp(false);
          try {
            localStorage.setItem("oryn_help_seen_v1", "1");
          } catch {
            // ignore
          }
        }}
      />

      {/* Shared Wall Merge Confirmation Modal */}
      {pendingWallMerge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-[#f8be38]/40 bg-[#21151B] p-5 text-white shadow-2xl">
            <h3 className="font-serif text-xl text-[#F8F7F5]">
              Merge Adjoining Walls?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/75">
              <strong className="text-[#f8be38]">{pendingWallMerge.roomAName}</strong>{" "}
              and{" "}
              <strong className="text-[#f8be38]">{pendingWallMerge.roomBName}</strong>{" "}
              now share an adjoining wall. Would you like to merge them into one continuous wall (allowing pass-through doors and windows)?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  resolvePendingWallMerge(false);
                  notify("Kept walls separate");
                }}
                className="rounded-md border border-white/20 px-3.5 py-1.5 text-xs font-medium text-white/80 hover:border-white/50"
              >
                No, Keep Separate
              </button>
              <button
                type="button"
                onClick={() => {
                  resolvePendingWallMerge(true);
                  notify("Walls merged into one continuous wall");
                }}
                className="rounded-md bg-[#f8be38] px-3.5 py-1.5 text-xs font-semibold text-[#21151B] hover:bg-[#ffcf5d]"
              >
                Yes, Merge Walls
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Portrait Orientation Guidance */}
      <RotateDeviceModal />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#f8be38]/50 bg-[#1c1217]/95 px-4 py-2.5 text-xs text-[#DCEBFA] shadow-2xl backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
};

export default DesignStudio;
