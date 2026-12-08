# 3D Motion Creator Studio — Operational Playbook

Studio produksi konten **3D Motion Graphics 9:16 (1080×1920, 30fps)** berbasis **Remotion v4 + Three.js (React Three Fiber)** yang sudah dilengkapi **3 Style Ready Presets**, **Procedural & GLB Asset Kit**, **SFX CC0**, **Edge-TTS ID**, dan **AI Agent Skills** dari GitHub.

## 1. Style Presets Siap Pakai (`src/styles/presets.ts`)
- **`clean-clay`**: Latar studio terang, matte clay, 3-point softbox — ideal untuk explainer sains, edukasi, kesehatan, dan data.
- **`dark-glass`**: Latar deep obsidian + grid, frosted glass, neon cyan/violet + Bloom — ideal untuk topik AI, tech, finance, dan mekanisme modern.
- **`isometric-diorama`**: Panggung tile isometrik pastel-vibrant, sudut kamera isometrik konsisten — ideal untuk storytelling bertahap dan sistem/proses.

## 2. Alur Produksi Video Baru
1. **Generate Voiceover & Subtitle Otomatis (Edge-TTS ID):**
   ```bash
   bash scripts/generate-tts.sh "Narasi explainer kamu di sini..." public/voice/ep01 id-ID-ArdiNeural
   ```
   *(Pilihan suara: `id-ID-ArdiNeural` pria, `id-ID-GadisNeural` wanita).*
2. **Impor Aset 3D `.glb` CC0 (opsional, dari Kenney / Quaternius / Poly Pizza / Blender):**
   ```bash
   bash scripts/import-glb.sh /path/to/model.glb nama-aset --jsx
   ```
   Aset otomatis dioptimasi oleh `glTF-Transform`, disimpan ke `public/models/nama-aset.glb`, dan (jika pakai `--jsx`) dikonversi menjadi komponen React Three Fiber via `gltfjsx`.
3. **Susun Komposisi Episode di `src/compositions/`:**
   - Gunakan `<SceneStage preset={getStylePreset('clean-clay')}>`
   - Bungkus timeline 3D dengan `<Sequence layout="none">`
   - **Wajib:** Semua animasi digerakkan oleh `useCurrentFrame()` / `spring()` / `interpolate()` (jangan pakai `useFrame()`).
   - Tambahkan `<ExplainerHUD />` dan `<Audio src={SFX.WHOOSH} />` dari `src/lib/sfx.ts`.
4. **QC Cepat via Still Frames (PNG):**
   ```bash
   pnpm run preview:stills
   # atau preview interaktif di browser:
   pnpm run studio
   ```
5. **Render Final MP4 (saat siap produksi):**
   ```bash
   pnpm exec remotion render src/index.ts <CompositionId> out/<nama-video>.mp4 --gl=swangle
   ```
   *(`swangle` sudah diset sebagai default di `remotion.config.ts` dan terverifikasi stabil untuk WebGL2 3D di Linux headless PC ini).*

## 3. Referensi Sumber Aset CC0 (GitHub & Open Source)
- **Skills terpasang (`.agents/skills/`):** `remotion-best-practices`, `remotion-markup` (`3d.md`), `remotion-captions`, `threejs-skills` (`CloudAI-X/threejs-skills`).
- **MatCaps (`public/matcaps/`):** dikurasi dari `nidorx/matcaps`.
- **Model 3D CC0:** `shorepine/kenney`, `ToxSam/open-source-3D-assets`, `KhronosGroup/glTF-Sample-Assets`, `quaternius.com`, `kenney.nl`.


## 4. Standar Produksi Lokal PC Ini (CPU-Only — i5-12400 + Intel UHD 730)
- **Resolusi & Frame Rate Standar Produksi Lokal:** gunakan **minimal 720p (`720×1280` untuk 9:16)** dan **24 fps** agar waktu render WebGL (`--gl=swangle`) lebih dari 2× lebih cepat dibanding 1080p 30fps sambil tetap tajam di layar HP (TikTok/Reels/Shorts).
- **QC Sebelum Render Penuh:** selalu verifikasi visual lewat `remotion still` (~5 detik) sebelum merender MP4 penuh.
- **Voice Conversion RVC (CPU):** sudah terpasang di `/home/cuker/.venvs/rvc` dengan model Dub Indonesia siap pakai (`sponge-indo`, `patrick-indo`) via `bash scripts/rvc-convert.sh` (~7–8 detik/kalimat di CPU).
- **Opsi Render 1080p/30fps+ Tanpa Bebani PC:** offload render final ke **Google Colab (GPU T4 gratis)** atau **GitHub Actions**.
