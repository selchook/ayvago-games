// Hex Realm: the sizes of the themed cards (declared in the menu theme, painted under the intro).
// 1.2: landscape (1280 × 720): every screen has a left column (title, tabs, purse, LEAVE) and a wide
// content column, or two columns of its own. The game is adaptive: on phones (portrait, 720 × 1280)
// the screens stack their columns (screens.ts); `PORT_SIZES` holds the boards that change shape.
export const SUMMARY_W = 640, SUMMARY_H = 560;
/** The inner screens' board: the whole screen but a margin, centred. */
export const BOARD_W = 1236, BOARD_H = 690;
/** The left column (title, tabs, purse, LEAVE) and the content column. */
export const SIDE_X = 236;
export const CX = 846, CW = 760;
/** A two-column tile (market wares, quests), a three-column tile (talents, cards), a full-width row. */
export const TILE_W = 372, TILE_H = 170;
export const QUEST_H = 190;
export const TILE3_W = 244, TILE3_H = 176;
export const ROW_W = CW, ROW_H = 112;
export const SMITH_H = 150;
/** Worn gear, the bag's slots, the picked item's card, the stats strip. */
export const GEAR_W = 244, GEAR_H = 150;
export const SLOT_W = 100, SLOT_H = 96;
export const DETAIL_H = 170;
export const STATS_H = 84;
/** The class choice: its board on the right half (the 3D hero on the left), its tiles. */
export const CLASS_BOARD_W = 640, CLASS_BOARD_X = 924;
export const CLASS_W = 196, CLASS_H = 132;
export const TUT_W = 640, TUT_H = 184;
/** A first-time hint's card (no title). */
export const HINT_H = 128;
/** The spoils: the board, an item row in the right column. */
export const LOOT_W = 1120, LOOT_H = 640;
export const LOOT_ROW_W = 640, LOOT_ROW_H = 118;
/** A combo card (three side by side), a Shrine row. */
export const COMBO_W = 244, COMBO_H = 560;
export const SHRINE_H = 112;
/** A power card in the draft, the draft's board, and the two cards beside the pause (cards; quest and controls). */
export const CARD_W = 220, CARD_H = 340;
export const DRAFT_W = 1000, DRAFT_H = 660;
export const PCARDS_W = 330, PCARDS_H = 540;
/** The world map's card. */
export const MAP_W = BOARD_W, MAP_H = BOARD_H;

/**
 * Portrait (phones): the boards that change shape (the hero and village board, the map's card, the
 * spoils, the draft) and the pause's strip under the pause card. The village's five tabs sit three to
 * a row.
 */
export const PORT_SIZES = {
  board: [700, 1124] as [number, number],
  map: [700, 1236] as [number, number],
  loot: [680, 1180] as [number, number],
  draft: [700, 820] as [number, number],
  pause: [680, 250] as [number, number],
  tab3: 214,
};
