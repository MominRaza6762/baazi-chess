# Baazi: chess practice app (v3)

PWA + 3 chhoti Vercel functions + MongoDB. Sirf aik user, jis ka username aur password env mein hai.

## 1. MongoDB Atlas (free)
1. Atlas par free cluster banayein.
2. **Database Access:** aik database user aur password banayein.
3. **Network Access:** `0.0.0.0/0` allow karein (Vercel ka IP badalta rehta hai). Is liye database password lamba aur mushkil rakhein.
4. **Connect > Drivers** se connection string copy karein. Password mein `@ : / #` jaise nishan hon to unhe URL-encode karein.

## 2. Environment variables
| Naam | Kya |
|---|---|
| `APP_USERNAME` | Login ka username |
| `APP_PASSWORD` | Login ka password (lamba rakhein) |
| `MONGODB_URI` | Atlas ki connection string |

## 3. Vercel
    npx vercel                 # project banayein / link karein
    npx vercel env add APP_USERNAME production
    npx vercel env add APP_PASSWORD production
    npx vercel env add MONGODB_URI production
    npx vercel --prod
Ya dashboard: Project > Settings > Environment Variables. **Variable badalne ke baad dobara deploy zaroori hai.**

## Laptop par chalana
`.env.example` ko `.env` naam se copy karein, values bharein, phir:

    npm install
    npm run dev      # http://localhost:3000

## Sync kaise kaam karta hai
- Har tabdeeli pehle device par save hoti hai, phir server par. Internet na ho to wapas aane par khud chali jati hai.
- App khulte hi, samne aate hi, aur khuli ho to har 15 second mein naya data check hota hai.
- Dono devices par alag khela ho to `public/js/merge.js` dono ko jama karta hai: puzzles, games aur rating ki tabdeeli dono taraf se aati hai.
- Aik hi adhoori game dono par aik saath khelein to jis ka move baad mein ho woh rehta hai.

## Security
Session httpOnly cookie mein hai (180 din). 8 ghalat koshishon par 15 minute ki rok. Password badal kar redeploy karein to saare devices logout ho jate hain. `.env` kabhi GitHub par na dalein (`.gitignore` mein hai).

## Files
- `api/`, `lib/server.js`: login, logout, state
- `public/js/sync.js`, `merge.js`, `store.js`: sync aur data
- `public/js/content.js` (Roman Urdu) aur `content-en.js` (English, isi tarteeb se)
- UI ke alfaaz: `T('Roman Urdu','English')`
- JS/CSS badlein to `public/sw.js` mein `baazi-6` ko `baazi-7` karein

## Board aur look
- `public/js/board.js`: board, drag aur tap, check/checkmate effects, awaazein
- Move ke 3 tareeqe (`S.set.input`): `click`, `drag`, `both`
- `public/js/look.js`: board aur pieces ke chunao. Naya set: `public/pieces/NAAM/wP.svg` waghera, `css/pieces.css` mein 12 lines, aur `PIECES` mein naam
- `public/js/avatar.js`: user aur bots ke avatars (code se bane SVG)
- `public/js/wake.js`: board khula ho to screen on rakhna
- `public/js/ui.js`: icons (`P`) aur kaam ke hisaab se button icons (`BI`)

## Licences
Stockfish.js 19 aur chessground GPLv3 hain: app publicly share karein to source code bhi GPLv3 ke tehat dein. chess.js: BSD-2. Puzzles, openings: Lichess CC0. Pieces: `public/pieces/LICENSES.md`. Awaazein: Kenney Impact Sounds, CC0 (`public/sounds`). Font: Hanken Grotesk, OFL.
