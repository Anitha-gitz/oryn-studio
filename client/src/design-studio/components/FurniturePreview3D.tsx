import type { FurnitureCatalogItem } from "../types/design.types";

/**
 * Lightweight isometric 3D-shaded architectural preview matching the real
 * 3D furniture models in the viewport — zero extra WebGL contexts so dozens
 * of library cards render crisply and instantaneously on desktop & mobile.
 */
export function FurniturePreview3D({ item }: { item: FurnitureCatalogItem }) {
  const c = item.defaultColor;

  return (
    <svg
      viewBox="0 0 80 56"
      className="h-12 w-full"
      aria-hidden="true"
    >
      {/* Subtle studio shadow */}
      <ellipse cx="40" cy="46" rx="26" ry="6" fill="rgba(0,0,0,0.28)" />

      {item.shape === "sofa" && (
        <g>
          {/* Backrest */}
          <polygon points="16,22 52,14 64,20 28,28" fill={c} stroke="rgba(255,255,255,0.2)" strokeWidth="0.6" />
          <polygon points="16,22 28,28 28,40 16,34" fill={c} opacity="0.72" />
          {/* Seat */}
          <polygon points="20,30 56,22 66,27 30,35" fill={c} stroke="rgba(255,255,255,0.25)" strokeWidth="0.7" />
          <polygon points="20,30 30,35 30,43 20,38" fill={c} opacity="0.65" />
          <polygon points="30,35 66,27 66,35 30,43" fill={c} opacity="0.82" />
          {/* Gold legs */}
          <line x1="23" y1="39" x2="23" y2="45" stroke="#f8be38" strokeWidth="1.6" />
          <line x1="33" y1="42" x2="33" y2="47" stroke="#f8be38" strokeWidth="1.6" />
          <line x1="62" y1="35" x2="62" y2="41" stroke="#f8be38" strokeWidth="1.6" />
        </g>
      )}

      {item.shape === "armchair" && (
        <g>
          <polygon points="26,20 48,16 54,20 32,24" fill={c} />
          <polygon points="26,20 32,24 32,37 26,33" fill={c} opacity="0.7" />
          <polygon points="28,30 48,26 56,30 36,34" fill={c} stroke="rgba(255,255,255,0.25)" strokeWidth="0.6" />
          <polygon points="36,34 56,30 56,39 36,43" fill={c} opacity="0.85" />
          <line x1="30" y1="40" x2="30" y2="46" stroke="#5c4233" strokeWidth="1.6" />
          <line x1="53" y1="39" x2="53" y2="45" stroke="#5c4233" strokeWidth="1.6" />
        </g>
      )}

      {item.shape === "bed" && (
        <g>
          {/* Headboard */}
          <polygon points="18,16 52,10 56,12 22,18" fill="#6d5660" />
          <polygon points="18,16 22,18 22,36 18,34" fill="#533f48" />
          {/* Mattress */}
          <polygon points="20,28 54,22 66,28 32,34" fill={c} stroke="rgba(255,255,255,0.2)" strokeWidth="0.6" />
          <polygon points="20,28 32,34 32,42 20,36" fill={c} opacity="0.7" />
          <polygon points="32,34 66,28 66,36 32,42" fill="#594235" />
          {/* Pillows */}
          <polygon points="24,25 36,23 41,25 29,27" fill="#F8F7F5" />
          <polygon points="38,22 50,20 55,22 43,24" fill="#F8F7F5" />
        </g>
      )}

      {(item.shape === "table" || item.shape === "coffee-table") && (
        <g>
          <polygon points="16,28 48,20 66,28 34,36" fill={c} stroke="rgba(255,255,255,0.25)" strokeWidth="0.7" />
          <polygon points="16,28 34,36 34,39 16,31" fill={c} opacity="0.72" />
          <polygon points="34,36 66,28 66,31 34,39" fill={c} opacity="0.85" />
          <line x1="20" y1="32" x2="20" y2="45" stroke={item.shape === "coffee-table" ? "#f8be38" : "#59402e"} strokeWidth="1.8" />
          <line x1="34" y1="38" x2="34" y2="48" stroke={item.shape === "coffee-table" ? "#f8be38" : "#59402e"} strokeWidth="1.8" />
          <line x1="62" y1="31" x2="62" y2="43" stroke={item.shape === "coffee-table" ? "#f8be38" : "#59402e"} strokeWidth="1.8" />
        </g>
      )}

      {item.shape === "chair" && (
        <g>
          <polygon points="30,12 46,9 49,11 33,14" fill={c} />
          <polygon points="30,12 33,14 33,29 30,27" fill={c} opacity="0.7" />
          <polygon points="28,28 46,24 54,28 36,32" fill={c} stroke="rgba(255,255,255,0.2)" strokeWidth="0.6" />
          <line x1="30" y1="31" x2="30" y2="44" stroke="#4a382c" strokeWidth="1.5" />
          <line x1="38" y1="33" x2="38" y2="46" stroke="#4a382c" strokeWidth="1.5" />
          <line x1="51" y1="29" x2="51" y2="42" stroke="#4a382c" strokeWidth="1.5" />
        </g>
      )}

      {(item.shape === "wardrobe" || item.shape === "cabinet" || item.shape === "bookshelf" || item.shape === "fridge") && (
        <g>
          <polygon points="26,10 46,6 58,12 38,16" fill={c} stroke="rgba(255,255,255,0.2)" strokeWidth="0.6" />
          <polygon points="26,10 38,16 38,44 26,38" fill={c} opacity="0.68" />
          <polygon points="38,16 58,12 58,40 38,44" fill={c} opacity="0.88" stroke="rgba(0,0,0,0.2)" strokeWidth="0.6" />
          <line x1="48" y1="14" x2="48" y2="42" stroke="rgba(0,0,0,0.35)" strokeWidth="0.8" />
          <circle cx="46" cy="28" r="1.2" fill="#f8be38" />
          <circle cx="50" cy="27" r="1.2" fill="#f8be38" />
        </g>
      )}

      {item.shape === "tv-unit" && (
        <g>
          <polygon points="16,32 50,24 66,30 32,38" fill={c} />
          <polygon points="16,32 32,38 32,44 16,38" fill={c} opacity="0.68" />
          <polygon points="32,38 66,30 66,36 32,44" fill={c} opacity="0.86" />
          {/* Screen */}
          <polygon points="24,14 54,8 56,9 26,15" fill="#1f1f24" />
          <polygon points="24,14 54,8 54,23 24,29" fill="#18181b" stroke="#67b3ff" strokeOpacity="0.4" strokeWidth="0.7" />
        </g>
      )}

      {(item.shape === "kitchen-counter" || item.shape === "vanity" || item.shape === "bathtub" || item.shape === "toilet") && (
        <g>
          <polygon points="18,26 48,18 64,24 34,32" fill="#F0EDE8" stroke="rgba(255,255,255,0.25)" strokeWidth="0.6" />
          <polygon points="18,26 34,32 34,43 18,37" fill={c} opacity="0.7" />
          <polygon points="34,32 64,24 64,35 34,43" fill={c} opacity="0.9" />
          {item.shape === "bathtub" && (
            <polygon points="24,26 46,20 58,24 36,30" fill="#BFD8EF" opacity="0.8" />
          )}
        </g>
      )}

      {(item.shape === "lamp-floor" || item.shape === "lamp-table" || item.shape === "chandelier") && (
        <g>
          <line x1="40" y1="20" x2="40" y2="44" stroke="#f8be38" strokeWidth="2" />
          <ellipse cx="40" cy="44" rx="8" ry="3" fill="#443c40" />
          <polygon points="30,10 50,10 54,22 26,22" fill="#fff0c4" stroke="#f8be38" strokeWidth="0.9" />
          <ellipse cx="40" cy="10" rx="10" ry="3" fill="#ffe091" />
        </g>
      )}

      {item.shape === "plant" && (
        <g>
          <polygon points="32,32 48,32 45,45 35,45" fill="#d8cfc4" />
          <line x1="40" y1="22" x2="40" y2="33" stroke="#5b4636" strokeWidth="2" />
          <circle cx="40" cy="18" r="10" fill={c} />
          <circle cx="33" cy="22" r="7" fill="#5a7f56" />
          <circle cx="47" cy="21" r="6" fill="#3d5e3d" />
        </g>
      )}

      {(item.shape === "rug" || item.shape === "artwork") && (
        <g>
          <polygon points="14,30 48,20 68,28 34,38" fill={c} stroke="#f8be38" strokeOpacity="0.45" strokeWidth="1" />
          <polygon points="22,30 46,23 59,28 35,35" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.7" />
        </g>
      )}

      {(item.shape === "person-standing" || item.shape === "person-walking" || item.shape === "person-seated") && (
        <g>
          <circle cx="40" cy="14" r="5" fill="#d8a888" />
          <rect x="34" y="20" width="12" height="16" rx="4" fill={c} />
          <line x1="37" y1="36" x2={item.shape === "person-walking" ? "33" : "37"} y2="48" stroke="#2f3238" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="43" y1="36" x2={item.shape === "person-walking" ? "47" : "43"} y2="48" stroke="#2f3238" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {item.shape === "person-lying" && (
        <g>
          <circle cx="22" cy="34" r="4.5" fill="#d8a888" />
          <rect x="27" y="30" width="20" height="9" rx="4" fill={c} />
          <rect x="47" y="31" width="15" height="7" rx="3" fill="#2f3238" />
        </g>
      )}

      {(item.shape === "car-sedan" || item.shape === "car-suv" || item.shape === "motorcycle") && (
        <g>
          <rect x="18" y="26" width="44" height="14" rx="4" fill={c} stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />
          {item.shape !== "motorcycle" && (
            <polygon points="26,26 33,16 50,16 56,26" fill={c} stroke="#BFD8EF" strokeOpacity="0.55" strokeWidth="0.8" />
          )}
          <circle cx="28" cy="41" r="5" fill="#18181b" stroke="#9aa0a6" strokeWidth="1" />
          <circle cx="52" cy="41" r="5" fill="#18181b" stroke="#9aa0a6" strokeWidth="1" />
        </g>
      )}

      {item.shape === "parking-bay" && (
        <g>
          <polygon points="16,32 50,20 66,28 32,40" fill={c} stroke="#f8be38" strokeWidth="1.5" />
          <text x="40" y="33" textAnchor="middle" fill="#f8be38" fontSize="9" fontWeight="bold">P</text>
        </g>
      )}

      {(item.shape === "stair-straight" || item.shape === "stair-l" || item.shape === "stair-u" || item.shape === "stair-spiral" || item.shape === "stair-floating") && (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={18 + i * 7}
              y={40 - i * 5}
              width="12"
              height="4"
              fill={c}
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="0.5"
            />
          ))}
        </g>
      )}

      {item.shape === "ceiling-fan" && (
        <g>
          <circle cx="40" cy="28" r="5" fill="#f8be38" />
          <ellipse cx="40" cy="14" rx="4" ry="11" fill={c} />
          <ellipse cx="26" cy="34" rx="12" ry="4" transform="rotate(-25 26 34)" fill={c} />
          <ellipse cx="54" cy="34" rx="12" ry="4" transform="rotate(25 54 34)" fill={c} />
        </g>
      )}

      {(item.shape === "ac-split" || item.shape === "ac-outdoor" || item.shape === "switchboard" || item.shape === "socket" || item.shape === "window-screen" || item.shape === "window-blinds" || item.shape === "curtains") && (
        <g>
          <rect x="20" y="18" width="40" height="22" rx="3" fill={c} stroke="rgba(255,255,255,0.28)" strokeWidth="0.9" />
          {item.shape === "curtains" ? (
            <>
              <line x1="20" y1="16" x2="60" y2="16" stroke="#f8be38" strokeWidth="2" />
              <line x1="40" y1="18" x2="40" y2="40" stroke="rgba(0,0,0,0.45)" strokeWidth="2" />
            </>
          ) : (
            <line x1="25" y1="29" x2="55" y2="29" stroke="rgba(0,0,0,0.35)" strokeWidth="1.5" />
          )}
        </g>
      )}

      {(item.shape === "toilet" ||
        item.shape === "toilet-wall-hung" ||
        item.shape === "toilet-one-piece" ||
        item.shape === "toilet-traditional") && (
        <g>
          {/* Tank */}
          {item.shape !== "toilet-wall-hung" && (
            <rect
              x="28"
              y={item.shape === "toilet-traditional" ? "10" : "15"}
              width="24"
              height={item.shape === "toilet-traditional" ? "16" : "12"}
              rx="2"
              fill={c}
              stroke="rgba(0,0,0,0.22)"
              strokeWidth="0.7"
            />
          )}
          {item.shape === "toilet-wall-hung" && (
            <rect x="28" y="13" width="24" height="10" rx="1.5" fill="#d4d4d8" stroke="rgba(0,0,0,0.2)" strokeWidth="0.7" />
          )}
          {/* Bowl */}
          <ellipse cx="40" cy="34" rx="12" ry="9" fill={c} stroke="rgba(0,0,0,0.22)" strokeWidth="0.8" />
          <ellipse cx="40" cy="33" rx="9" ry="6" fill="rgba(255,255,255,0.65)" />
        </g>
      )}

      {(item.shape === "pillar-classical" ||
        item.shape === "pillar-modern" ||
        item.shape === "pillar-decorative" ||
        item.shape === "pillar-square" ||
        item.shape === "pillar-round" ||
        item.shape === "pillar-column") && (
        <g>
          {/* Plinth base */}
          <rect x="28" y="42" width="24" height="6" rx="1" fill={c} stroke="rgba(0,0,0,0.25)" strokeWidth="0.7" />
          {/* Shaft */}
          <rect
            x={item.shape === "pillar-round" || item.shape === "pillar-classical" ? "33" : "32"}
            y="14"
            width={item.shape === "pillar-round" || item.shape === "pillar-classical" ? "14" : "16"}
            height="28"
            fill={c}
            stroke="rgba(0,0,0,0.22)"
            strokeWidth="0.7"
          />
          {item.shape === "pillar-modern" && (
            <rect x="31" y="27" width="18" height="2.5" fill="#f8be38" />
          )}
          {item.shape === "pillar-classical" && (
            <>
              <line x1="36" y1="15" x2="36" y2="41" stroke="rgba(0,0,0,0.2)" strokeWidth="0.8" />
              <line x1="40" y1="15" x2="40" y2="41" stroke="rgba(0,0,0,0.2)" strokeWidth="0.8" />
              <line x1="44" y1="15" x2="44" y2="41" stroke="rgba(0,0,0,0.2)" strokeWidth="0.8" />
            </>
          )}
          {/* Capital */}
          <rect x="27" y="9" width="26" height="5" rx="1" fill={c} stroke="rgba(0,0,0,0.25)" strokeWidth="0.7" />
        </g>
      )}

      {(item.shape === "sink" || item.shape === "hob" || item.shape === "chimney" || item.shape === "oven" || item.shape === "shower" || item.shape === "mirror" || item.shape === "faucet" || item.shape === "pendant-light" || item.shape === "ceiling-light" || item.shape === "spotlight" || item.shape === "wall-light" || item.shape === "led-strip") && (
        <g>
          <rect x="24" y="16" width="32" height="24" rx="4" fill={c} stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />
          <line x1="28" y1="22" x2="52" y2="22" stroke="#f8be38" strokeOpacity="0.65" strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );
}

export default FurniturePreview3D;
