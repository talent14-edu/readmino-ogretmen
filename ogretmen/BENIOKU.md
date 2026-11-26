# Readmino teacher area (web)

English sister of the Okumino teacher area (okumino.app/ogretmen/, the `ogretmen/` folder of the talent14-edu/okumino repo; push to main = deploy via Coolify).

- Same code as the student area (`../ogrenci/`): Books, My Trail, Game Cabinet and Profile (My Sapling, My Badges, My Account) work exactly the same. Teachers earn drops as they read and their sapling grows too. The teacher's journal lives under its own key (`okumino-ogrt-…`) and never mixes with a student's.
- Teacher-only screens live in `js/ogretmen.js`: TeachTech (4 lesson cards, covers in `img/tt_*.webp`), My Classes (grades 1-8, using the Talent14 flow with **trail assignments** only: who → book trail → start/end stop → title and description), Assignments (completion + student progress), Students.
- Top right shows a class picker instead of the drop counter. Classes, students and assignments are stored on this device for now (demo, `okumino-ogrt-veri-v1`); student progress values are samples.
- Hooks in `uygulama.js`: `OKUMINO_ROL`, `EK_EKRAN`, `EK_SEKME`, `EK_ANA`, `OGRT_BILDIRIM`.
