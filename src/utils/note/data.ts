export type Finger = 'press' | 'half' | 'open'
export type FingerPosition = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

export type Key = "F4" | "F#4" | "G4" | "G#4" | "A4" | "A#4" | "B4" |
                  "C5" | "C#5" | "D5" | "D#5" | "E5" |
                  "F5" | "F#5" | "G5" | "G#5" | "A5" | "A#5" | "B5" |
                  "C6" | "C#6" | "D6" | "D#6" | "E6" |
                  "F6" | "F#6" | "G6" | 'rest'

export const RECORDER_FINGERS: {
  [key in Key]: { [finger in FingerPosition]: Finger }
} = {
  // --- 第一オクターブ（F4〜E5） ---
  // 最低音Fはすべて閉じる
  "F4":  {0:"press",1:"press",2:"press",3:"press",4:"press",5:"press",6:"press",7:"press"},
  // F#は7番のダブルホール片方開け(half)、あるいは7番のキー操作
  "F#4": {0:"press",1:"press",2:"press",3:"press",4:"press",5:"press",6:"press",7:"half"},
  "G4":  {0:"press",1:"press",2:"press",3:"press",4:"press",5:"press",6:"press",7:"open"},
  "G#4": {0:"press",1:"press",2:"press",3:"press",4:"press",5:"press",6:"half", 7:"open"},
  "A4":  {0:"press",1:"press",2:"press",3:"press",4:"press",5:"press",6:"open", 7:"open"},
  // Bb (A#) はバロック式特有のフォーク運指
  "A#4": {0:"press",1:"press",2:"press",3:"press",4:"press",5:"open", 6:"press",7:"open"}, 
  "B4":  {0:"press",1:"press",2:"press",3:"press",4:"press",5:"open", 6:"open", 7:"open"},
  "C5":  {0:"press",1:"press",2:"press",3:"press",4:"open", 5:"open", 6:"open", 7:"open"},
  "C#5": {0:"press",1:"press",2:"press",3:"open", 4:"press",5:"open", 6:"half", 7:"open"}, // 6 halfは補正用(楽器による)
  "D5":  {0:"press",1:"press",2:"press",3:"open", 4:"open", 5:"open", 6:"open", 7:"open"},
  "D#5": {0:"press",1:"press",2:"open", 3:"press",4:"press",5:"open", 6:"open", 7:"open"},
  "E5":  {0:"press",1:"press",2:"open", 3:"open", 4:"open", 5:"open", 6:"open", 7:"open"},

  // --- 第二オクターブ（F5〜E6） ---
  // 基本的に親指(0)以外の構成が変わる、またはサミングが必要になる
  "F5":  {0:"press",1:"open", 2:"press",3:"open", 4:"open", 5:"open", 6:"open", 7:"open"},
  "F#5": {0:"open",1:"press", 2:"press",3:"open",4:"open", 5:"open", 6:"open", 7:"open"}, // 下の指を使う場合もあり
  "G5":  {0:"open",1:"open", 2:"press", 3:"open", 4:"open", 5:"open", 6:"open", 7:"open"},
  
  // ここからサミング (Thumb = half) 開始
  "G#5": {0:"half", 1:"open", 2:"press",3:"press",4:"press",5:"press",6:"half", 7:"open"},
  "A5":  {0:"half", 1:"press",2:"press",3:"press",4:"press",5:"press",6:"open", 7:"open"},
  "A#5": {0:"half", 1:"press",2:"press",3:"press",4:"press",5:"open", 6:"press",7:"open"},
  "B5":  {0:"half", 1:"press",2:"press",3:"press",4:"press",5:"open", 6:"open", 7:"open"},
  "C6":  {0:"half", 1:"press",2:"press",3:"press",4:"open", 5:"open", 6:"open", 7:"open"},
  "C#6": {0:"half", 1:"press",2:"press",3:"open", 4:"press",5:"press",6:"open", 7:"open"}, // 運指は複雑でバリエーション多
  "D6":  {0:"half", 1:"press",2:"press",3:"open", 4:"open", 5:"open", 6:"open", 7:"open"},
  "D#6": {0:"half", 1:"press",2:"open", 3:"press",4:"press",5:"open", 6:"open", 7:"open"},
  "E6":  {0:"half", 1:"press",2:"open", 3:"open", 4:"open", 5:"open", 6:"open", 7:"open"},

  // --- 第三オクターブ（F6〜G6） ---
  // ここからは非常に複雑なクロスフィンガリングになる
  "F6":  {0:"half", 1:"open", 2:"press",3:"open", 4:"press",5:"open", 6:"open", 7:"open"},
  "F#6": {0:"half", 1:"open", 2:"press",3:"open", 4:"open", 5:"press",6:"press",7:"open"},
  "G6":  {0:"half", 1:"open", 2:"open", 3:"press",4:"open", 5:"open", 6:"open", 7:"open"}, // オルタネート指使い多数あり

  'rest': {0:"open", 1:"open", 2:"open", 3:"open", 4:"open", 5:"open", 6:"open", 7:"open"},
} 

export const KEY_FREQUENCIES: { [key in Exclude<Key, 'rest'>]: number } = {
  "F4":  349.23,
  "F#4": 369.99,
  "G4":  392.00,
  "G#4": 415.30,
  "A4":  440.00,
  "A#4": 466.16,
  "B4":  493.88,
  "C5":  523.25,
  "C#5": 554.37,
  "D5":  587.33,
  "D#5": 622.25,
  "E5":  659.25,
  "F5":  680, // 698.46,
  "F#5": 739.99,
  "G5":  783.99,
  "G#5": 830.61,
  "A5":  880.00,
  "A#5": 932.33,
  "B5":  987.77,
  "C6":  1046.50,
  "C#6": 1108.73,
  "D6":  1174.66,
  "D#6": 1244.51,
  "E6":  1318.51,
  "F6":  1396.91,
  "F#6": 1479.98,
  "G6":  1567.98,
}

export const KEY_JANAMES: { [key in Key]: string } = {
  "F4":  "ファ4",
  "F#4": "ファ#4",
  "G4":  "ソ4",
  "G#4": "ソ#4",
  "A4":  "ラ4",
  "A#4": "ラ#4",
  "B4":  "シ4",
  "C5":  "ド5",
  "C#5": "ド#5",
  "D5":  "レ5",
  "D#5": "レ#5",
  "E5":  "ミ5",
  "F5":  "ファ5",
  "F#5": "ファ#5",
  "G5":  "ソ5",
  "G#5": "ソ#5",
  "A5":  "ラ5",
  "A#5": "ラ#5",
  "B5":  "シ5",
  "C6":  "ド6",
  "C#6": "ド#6",
  "D6":  "レ6",
  "D#6": "レ#6",
  "E6":  "ミ6",
  "F6":  "ファ6",
  "F#6": "ファ#6",
  "G6":  "ソ6",
  "rest": "休符",
}
