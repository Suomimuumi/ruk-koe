// Palikkamallit: neljä rotaatiota (top, left, right - näkyvät tahkot)
const BLOCK_SHAPES = [
  {
    id: 0,
    rotations: [
      ["#ef4444", "#3b82f6", "#22c55e"],
      ["#22c55e", "#ef4444", "#3b82f6"],
      ["#3b82f6", "#22c55e", "#ef4444"],
      ["#f59e0b", "#8b5cf6", "#06b6d4"],
    ],
  },
  {
    id: 1,
    rotations: [
      ["#8b5cf6", "#f97316", "#14b8a6"],
      ["#14b8a6", "#8b5cf6", "#f97316"],
      ["#f97316", "#14b8a6", "#8b5cf6"],
      ["#ec4899", "#6366f1", "#10b981"],
    ],
  },
  {
    id: 2,
    rotations: [
      ["#06b6d4", "#eab308", "#a855f7"],
      ["#a855f7", "#06b6d4", "#eab308"],
      ["#eab308", "#a855f7", "#06b6d4"],
      ["#f43f5e", "#0ea5e9", "#84cc16"],
    ],
  },
  {
    id: 3,
    rotations: [
      ["#10b981", "#f43f5e", "#3b82f6"],
      ["#3b82f6", "#10b981", "#f43f5e"],
      ["#f43f5e", "#3b82f6", "#10b981"],
      ["#64748b", "#f59e0b", "#22d3ee"],
    ],
  },
  {
    id: 4,
    rotations: [
      ["#dc2626", "#2563eb", "#ca8a04"],
      ["#ca8a04", "#dc2626", "#2563eb"],
      ["#2563eb", "#ca8a04", "#dc2626"],
      ["#7c3aed", "#059669", "#d97706"],
    ],
  },
];

const BLOCK_ROTATION_LABELS = {
  1: "90° oikealle",
  2: "180°",
  3: "90° vasemmalle",
};
