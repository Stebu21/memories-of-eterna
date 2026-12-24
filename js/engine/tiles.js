// Tile grid shared by the map data and the 3D world: one tile is 16 units of movement,
// and these map characters cannot be walked through.
export const T = 16;
export const BLOCKED = new Set(['d','~','^','T','#','C','W','M','K','l','Z','O','H','P',' ','G','Q','E','b','m','U','X','V','f']);
