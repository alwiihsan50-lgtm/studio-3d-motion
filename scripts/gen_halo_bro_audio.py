#!/usr/bin/env python3
"""
Generate all 13 voice lines (Edge-TTS + RVC SpongeBob/Patrick Indo + Kasir),
plus procedural upbeat comedy BGM (accelerating tempo) and cricket SFX for ending.
"""
import json
import math
import os
import subprocess
import wave
import numpy as np

STUDIO = "/home/cuker/video-lab/studio-3d-motion"
EDGE_TTS = "/home/cuker/.virtualenvs/moneyprinterturbo/bin/edge-tts"
RVC_PY = "/home/cuker/.venvs/rvc/bin/python"

RAW_DIR = os.path.join(STUDIO, "voices/raw/halo-bro")
OUT_DIR = os.path.join(STUDIO, "public/voice/halo-bro")
os.makedirs(RAW_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)

LINES = [
    # (id, speaker, rvc_model, pitch, rate, is_vo, text)
    ("01_kamu_sapa", "kamu", "sponge-indo", 4, "+5%", False, "Woy! Astaga, apa kabar?!"),
    ("02_teman_sapa", "teman", "patrick-indo", -2, "+5%", False, "Ehhh! Gila, udah lama banget nggak ketemu! Ke mana aja lo?!"),
    ("03_vo_kamu_1", "kamu", "sponge-indo", 3, "+22%", True, "Waduh. Muka familier banget. Temen kuliah? Temen SMA? Namanya siapa ya?!"),
    ("04_vo_teman_1", "teman", "patrick-indo", -1, "+22%", True, "Mampus. Gue kenal mukanya. Siapa ya namanya? Jangan sampai ketahuan lupa."),
    ("05_kamu_pancing", "kamu", "sponge-indo", 4, "+4%", False, "Eh, lo masih di tempat yang lama?"),
    ("06_teman_balik", "teman", "patrick-indo", -2, "+4%", False, "Masih dong, lo juga masih sama yang dulu kan?"),
    ("07_kamu_hp", "kamu", "sponge-indo", 4, "+6%", False, "Hahaha iya dong! Eh, ngomong-ngomong, nomor HP lo masih yang lama nggak? Sini gue miss call."),
    ("08_teman_hp", "teman", "patrick-indo", -2, "+8%", False, "Waduh, HP gue lagi di-cas di mobil nih! Eh, lo ketik aja nomor lo di catatan HP gue, biar gue save!"),
    ("09_vo_kamu_2", "kamu", "sponge-indo", 3, "+22%", True, "Sialan, dia juga mau nyontek nama!"),
    ("10_kamu_bro", "kamu", "sponge-indo", 4, "+6%", False, "Yaudah deh Bro, kapan-kapan kita ngopi bareng anak-anak ya, Bro!"),
    ("11_teman_bro", "teman", "patrick-indo", -2, "+8%", False, "Siap, Man! Kabarin aja ya, Bro! Duluan ya, Coy!"),
    ("12_kamu_bisik", "kamu", "sponge-indo", 2, "+10%", True, "Untung dia nggak sadar gue lupa namanya."),
    ("13_teman_bisik", "teman", "patrick-indo", -3, "+10%", True, "Untung dia nggak sadar gue lupa namanya."),
    ("14_kasir", "kasir", None, 0, "+0%", False, "Pesanan atas nama... Budi!"),
]

SPONGE_PTH = os.path.join(STUDIO, "voices/rvc-models/sponge-indo/SpongeIndo_V1_e300_s5100.pth")
SPONGE_IDX = os.path.join(STUDIO, "voices/rvc-models/sponge-indo/added_IVF687_Flat_nprobe_1_SpongeIndo_V1_v2.index")
PATRICK_PTH = os.path.join(STUDIO, "voices/rvc-models/patrick-indo/PatrickIndo_e190_s7980.pth")
PATRICK_IDX = os.path.join(STUDIO, "voices/rvc-models/patrick-indo/added_IVF693_Flat_nprobe_1_PatrickIndo_v2.index")

def get_duration(path: str) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]).decode().strip()
    return float(out)

# Step 1: Generate all Edge-TTS base clips
for lid, spk, rvc, pitch, rate, is_vo, text in LINES:
    voice = "id-ID-GadisNeural" if spk == "kasir" else "id-ID-ArdiNeural"
    raw_mp3 = os.path.join(RAW_DIR, f"{lid}.mp3")
    if not os.path.exists(raw_mp3):
        subprocess.run([
            EDGE_TTS, "--voice", voice, f"--rate={rate}",
            "--text", text, "--write-media", raw_mp3
        ], check=True)

# Step 2: Run RVC batch inside a single Python process (or CLI per model) for speed!
from rvc_python.infer import RVCInference

rvc = RVCInference(device="cpu")
durations = {}

for model_key, pth, idx in [
    ("sponge-indo", SPONGE_PTH, SPONGE_IDX),
    ("patrick-indo", PATRICK_PTH, PATRICK_IDX),
]:
    rvc.load_model(pth)
    for lid, spk, rvc_m, pitch, rate, is_vo, text in LINES:
        if rvc_m != model_key:
            continue
        raw_mp3 = os.path.join(RAW_DIR, f"{lid}.mp3")
        tmp_wav = os.path.join(RAW_DIR, f"{lid}_rvc.wav")
        out_wav = os.path.join(OUT_DIR, f"{lid}.wav")
        rvc.set_params(
            f0up_key=pitch,
            f0method="rmvpe",
            index_path=idx,
            index_rate=0.72,
        )
        rvc.infer_file(raw_mp3, tmp_wav)
        # Apply subtle inner-thought EQ filter for VO lines, clean loudnorm for normal lines
        if is_vo:
            af = "highpass=f=320,lowpass=f=3400,aecho=0.8:0.7:28:0.22,volume=1.15"
        else:
            af = "highpass=f=80,volume=1.1"
        subprocess.run([
            "ffmpeg", "-y", "-i", tmp_wav, "-af", af, "-ar", "44100", "-ac", "1", out_wav
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        durations[lid] = round(get_duration(out_wav), 3)
        print(f"OK {lid}: {durations[lid]}s")

# Kasir line (GadisNeural with slight PA speaker effect)
kasir_mp3 = os.path.join(RAW_DIR, "14_kasir.mp3")
kasir_wav = os.path.join(OUT_DIR, "14_kasir.wav")
subprocess.run([
    "ffmpeg", "-y", "-i", kasir_mp3,
    "-af", "highpass=f=280,lowpass=f=3800,aecho=0.8:0.6:35:0.18,volume=1.25",
    "-ar", "44100", "-ac", "1", kasir_wav
], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
durations["14_kasir"] = round(get_duration(kasir_wav), 3)
print(f"OK 14_kasir: {durations['14_kasir']}s")

# Step 3: Procedural Comedy Pizzicato BGM (65s, tempo accelerates from 112 BPM to 152 BPM)
sr = 22050
bgm_dur = 64.0
n_samples = int(sr * bgm_dur)
bgm = np.zeros(n_samples, dtype=np.float32)

# Quirky comedy bass + pluck melody notes (Hz)
notes_mel = [523.25, 659.25, 587.33, 783.99, 659.25, 523.25, 440.0, 587.33]
notes_bass = [130.81, 196.00, 146.83, 196.00, 164.81, 130.81, 110.00, 146.83]

t_cur = 0.0
step = 0
while t_cur < bgm_dur - 0.5:
    # Accelerate smoothly between 12s and 48s
    if t_cur < 12.0:
        bpm = 112.0
    elif t_cur < 48.0:
        bpm = 112.0 + ((t_cur - 12.0) / 36.0) * 44.0
    else:
        bpm = 104.0
    beat_len = 60.0 / bpm / 2.0  # eighth notes

    idx_start = int(t_cur * sr)
    note_len = min(int(beat_len * 0.85 * sr), n_samples - idx_start)
    if note_len <= 0:
        break
    tt = np.arange(note_len, dtype=np.float32) / sr

    # Plucked marimba/pizzicato tone
    f_mel = notes_mel[step % len(notes_mel)]
    env_mel = np.exp(-tt * 14.0) * np.minimum(1.0, tt * 120.0)
    tone = 0.14 * env_mel * (np.sin(2 * np.pi * f_mel * tt) + 0.35 * np.sin(4 * np.pi * f_mel * tt))

    # Bouncy bass on even beats
    if step % 2 == 0:
        f_bass = notes_bass[(step // 2) % len(notes_bass)]
        env_bass = np.exp(-tt * 9.0) * np.minimum(1.0, tt * 80.0)
        tone += 0.18 * env_bass * np.sin(2 * np.pi * f_bass * tt)

    bgm[idx_start:idx_start + note_len] += tone
    t_cur += beat_len
    step += 1

bgm = np.clip(bgm, -0.9, 0.9)
bgm_path = os.path.join(OUT_DIR, "bgm_comedy.wav")
with wave.open(bgm_path, "w") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes((bgm * 32767).astype(np.int16).tobytes())
print(f"OK bgm_comedy.wav ({bgm_dur}s)")

# Step 4: Procedural Cricket Chirp SFX (4.5s awkward silence ending)
crick_dur = 4.5
cn = int(sr * crick_dur)
crick = np.zeros(cn, dtype=np.float32)
for chirp_start in [0.25, 1.35, 2.55, 3.65]:
    for pulse in range(3):
        p_t = chirp_start + pulse * 0.085
        i0 = int(p_t * sr)
        plen = min(int(0.055 * sr), cn - i0)
        if plen <= 0:
            continue
        tt = np.arange(plen, dtype=np.float32) / sr
        env = np.sin(np.pi * tt / (plen / sr)) ** 2
        sig = 0.28 * env * (np.sin(2 * np.pi * 4250.0 * tt) + 0.4 * np.sin(2 * np.pi * 8500.0 * tt))
        crick[i0:i0 + plen] += sig

crick_path = os.path.join(OUT_DIR, "sfx_cricket.wav")
with wave.open(crick_path, "w") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes((np.clip(crick, -0.9, 0.9) * 32767).astype(np.int16).tobytes())
print("OK sfx_cricket.wav (4.5s)")

with open(os.path.join(OUT_DIR, "durations.json"), "w") as f:
    json.dump(durations, f, indent=2)
print("ALL AUDIO READY:", json.dumps(durations))
