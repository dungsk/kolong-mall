// Settings. The client id is public by design (Google OAuth web client, no secret).
export const CLIENT_ID = '181624984633-ljorra3q0duqk2j3elm2jnh64ve88ql0.apps.googleusercontent.com';
export const SCOPE = 'https://www.googleapis.com/auth/drive.file'; // only files Korong apps created
export const DB = 'kolong-mall';      // IndexedDB on this device
export const FOLDER = '코롱이 명품관';  // Drive folder

// pay: {n, why, date} by the id of the thing done (the same thing done twice is one record), one file per month.
// buy: {price, at} by item id. wear: one record 'now' = {hat, face, neck}.
export const COLLECTIONS = [
  { name: 'pay', re: /^pay-\d{4}-\d{2}$/, fileOf: (k, v) => 'pay-' + (v.date || '2026-01').slice(0, 7) },
  { name: 'buy', re: /^buy$/, fileOf: () => 'buy' },
  { name: 'wear', re: /^wear$/, fileOf: () => 'wear' },
];

export const SP = Object.fromEntries(['main', 'main-hearts', 'front'].map(n => [n, `sprites/${n}.webp`]));
