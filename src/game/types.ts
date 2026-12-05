export interface Track {
  title: string;
  artist: string;
  album: string;
  year: string;
  genre: string;
  cat: string;
  /** iTunes 30 秒试听直链（audio-ssl.itunes.apple.com），本站不托管音频。 */
  preview: string;
  /** Apple Music 歌曲页链接。 */
  link: string;
  /** iTunes 官方封面图直链（is*-ssl.mzstatic.com），本站不托管封面。 */
  art: string;
}

/** 每首歌的游玩状态。字段与单文件版存档完全一致，勿改名。 */
export interface SongState {
  matched: boolean;
  wrongs: number;
  hintUsed: boolean;
  firstTry: boolean;
  heard: boolean;
}

/** 每关的汇总状态。字段与单文件版存档完全一致，勿改名。 */
export interface LevelState {
  matched: number;
  firstTry: number;
  done: boolean;
  passed: boolean;
}

export interface GameData {
  currentLevel: number;
  levels: LevelState[];
  states: SongState[];
  /** 每关的歌名格顺序（全局曲目下标的打乱排列），与单文件版存档一致。 */
  titleOrder: number[][];
}

/** localStorage 存档结构（v1），与单文件版逐字段兼容。 */
export interface SaveData {
  v: 1;
  total: number;
  currentLevel: number;
  levels: LevelState[];
  states: SongState[];
  titleOrder: number[][];
}
