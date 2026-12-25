
import { useState } from "react";
import { Plus, Trash2, DoorOpen, AppWindow } from "lucide-react";
import { useEditorStore, type WallSide } from "../store/editorStore";

const OpeningControls = () => {
  const room = useEditorStore((state) => state.room);
  const addDoor = useEditorStore((state) => state.addDoor);
  const addWindow = useEditorStore((state) => state.addWindow);
  const deleteOpening = useEditorStore((state) => state.deleteOpening);

  const [doorWall, setDoorWall] = useState<WallSide>("south");
  const [doorWidth, setDoorWidth] = useState(3);
  const [doorOffset, setDoorOffset] = useState(3);
  const [doorSwing, setDoorSwing] = useState<"inward" | "outward">("inward");

  const [windowWall, setWindowWall] = useState<WallSide>("north");
  const [windowWidth, setWindowWidth] = useState(4);
  const [windowOffset, setWindowOffset] = useState(4);

  if (!room) {
    return (
      <p className="px-1 py-2 text-[9px] leading-relaxed text-[#DCEBFA]/50">
        Create a room first to add doors and windows.
      </p>
    );
  }

  const getWallLength = (wall: WallSide) =>
    wall === "north" || wall === "south" ? room.width : room.height;

  const isValidOpening = (
    wall: WallSide,
    width: number,
    offset: number
  ) => {
    const wallLength = getWallLength(wall);

    return (
      Number.isFinite(width) &&
      Number.isFinite(offset) &&
      width > 0 &&
      offset >= 0 &&
      offset + width <= wallLength
    );
  };

  const handleAddDoor = () => {
    if (!isValidOpening(doorWall, doorWidth, doorOffset)) {
      alert("The door must fit within the selected wall.");
      return;
    }

    addDoor({
      wall: doorWall,
      width: doorWidth,
      offset: doorOffset,
      swing: doorSwing,
    });
  };

  const handleAddWindow = () => {
    if (!isValidOpening(windowWall, windowWidth, windowOffset)) {
      alert("The window must fit within the selected wall.");
      return;
    }

    addWindow({
      wall: windowWall,
      width: windowWidth,
      offset: windowOffset,
    });
  };

  const fieldClass =
    "w-full min-w-0 border border-white/10 bg-[#21151B] px-2 py-1.5 text-[10px] text-white outline-none focus:border-[#BFD8EF]";

  const labelClass = "mb-1 block text-[9px] text-[#DCEBFA]/55";

  const iconButtonClass =
    "flex h-7 w-7 shrink-0 items-center justify-center border border-white/15 text-[#DCEBFA] transition hover:border-[#f8be38] hover:bg-[#f8be38]/10 hover:text-[#f8be38]";

  return (
    <div className="space-y-3 text-white">

      {/* Door Controls */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <DoorOpen size={13} className="text-[#f8be38]" />
            <h3 className="text-[10px] font-semibold text-[#f8be38]">
              Door
            </h3>
          </div>

          <button
            type="button"
            onClick={handleAddDoor}
            title="Add door"
            aria-label="Add door"
            className={iconButtonClass}
          >
            <Plus size={14} />
          </button>
        </div>

        <div>
          <label className={labelClass}>Wall</label>
          <select
            className={fieldClass}
            value={doorWall}
            onChange={(e) => setDoorWall(e.target.value as WallSide)}
          >
            <option value="north">North</option>
            <option value="south">South</option>
            <option value="east">East</option>
            <option value="west">West</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={labelClass}>Width (ft)</label>
            <input
              className={fieldClass}
              type="number"
              min="0.1"
              step="0.5"
              value={doorWidth}
              onChange={(e) => setDoorWidth(Number(e.target.value))}
            />
          </div>

          <div>
            <label className={labelClass}>Offset (ft)</label>
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.5"
              value={doorOffset}
              onChange={(e) => setDoorOffset(Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Opening direction</label>
          <select
            className={fieldClass}
            value={doorSwing}
            onChange={(e) =>
              setDoorSwing(e.target.value as "inward" | "outward")
            }
          >
            <option value="inward">Inward</option>
            <option value="outward">Outward</option>
          </select>
        </div>
      </section>

      <div className="border-t border-white/[0.08]" />

      {/* Window Controls */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <AppWindow size={13} className="text-[#BFD8EF]" />
            <h3 className="text-[10px] font-semibold text-[#DCEBFA]">
              Window
            </h3>
          </div>

          <button
            type="button"
            onClick={handleAddWindow}
            title="Add window"
            aria-label="Add window"
            className={iconButtonClass}
          >
            <Plus size={14} />
          </button>
        </div>

        <div>
          <label className={labelClass}>Wall</label>
          <select
            className={fieldClass}
            value={windowWall}
            onChange={(e) => setWindowWall(e.target.value as WallSide)}
          >
            <option value="north">North</option>
            <option value="south">South</option>
            <option value="east">East</option>
            <option value="west">West</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={labelClass}>Width (ft)</label>
            <input
              className={fieldClass}
              type="number"
              min="0.1"
              step="0.5"
              value={windowWidth}
              onChange={(e) => setWindowWidth(Number(e.target.value))}
            />
          </div>

          <div>
            <label className={labelClass}>Offset (ft)</label>
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.5"
              value={windowOffset}
              onChange={(e) => setWindowOffset(Number(e.target.value))}
            />
          </div>
        </div>
      </section>

      <div className="border-t border-white/[0.08]" />

      {/* Existing Openings */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[9px] font-semibold uppercase tracking-wider text-[#f8be38]">
            Room Openings
          </h3>

          <span className="text-[9px] text-white/35">
            {room.doors.length + room.windows.length} total
          </span>
        </div>

        <div className="space-y-1.5">
          {room.doors.map((door, index) => (
            <div
              key={door.id}
              className="flex items-center justify-between border border-white/[0.07] bg-white/[0.03] px-2 py-1.5"
            >
              <div className="flex min-w-0 items-center gap-2">
                <DoorOpen size={12} className="shrink-0 text-[#f8be38]" />
                <div className="min-w-0">
                  <p className="text-[10px] text-white/85">
                    Door {index + 1}
                  </p>
                  <p className="text-[8px] text-white/40">
                    {door.wall} · {door.width} ft
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => deleteOpening(door.id)}
                title={`Remove door ${index + 1}`}
                aria-label={`Remove door ${index + 1}`}
                className="flex h-6 w-6 shrink-0 items-center justify-center text-white/35 transition hover:bg-red-400/10 hover:text-red-300"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          {room.windows.map((window, index) => (
            <div
              key={window.id}
              className="flex items-center justify-between border border-white/[0.07] bg-white/[0.03] px-2 py-1.5"
            >
              <div className="flex min-w-0 items-center gap-2">
                <AppWindow size={12} className="shrink-0 text-[#BFD8EF]" />
                <div className="min-w-0">
                  <p className="text-[10px] text-white/85">
                    Window {index + 1}
                  </p>
                  <p className="text-[8px] text-white/40">
                    {window.wall} · {window.width} ft
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => deleteOpening(window.id)}
                title={`Remove window ${index + 1}`}
                aria-label={`Remove window ${index + 1}`}
                className="flex h-6 w-6 shrink-0 items-center justify-center text-white/35 transition hover:bg-red-400/10 hover:text-red-300"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          {room.doors.length === 0 && room.windows.length === 0 && (
            <p className="py-1 text-[9px] text-white/35">
              No openings added yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default OpeningControls;
