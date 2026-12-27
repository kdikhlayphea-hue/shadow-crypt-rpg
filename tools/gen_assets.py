import os, math, wave, struct, zlib, array, random

OUT_SFX = "/home/antigravity/shadow-crypt-rpg/app/src/main/assets/sfx"
OUT_GFX = "/home/antigravity/shadow-crypt-rpg/app/src/main/assets/gfx"
SR = 44100

def write_wav(path, samples):
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(samples.tobytes())

def synth_track(filename, duration_sec, bpm, scale_notes, bass_notes, lead_pattern, style="fantasy"):
    total_samples = int(SR * duration_sec)
    buf = array.array("h", [0] * total_samples)
    beat_sec = 60.0 / bpm
    step_sec = beat_sec / 2.0  # 8th notes
    step_samples = int(SR * step_sec)

    num_steps = total_samples // step_samples + 1
    for s in range(num_steps):
        start = s * step_samples
        end = min(total_samples, start + step_samples)
        lead_idx = lead_pattern[s % len(lead_pattern)]
        bass_idx = bass_notes[(s // 2) % len(bass_notes)]

        lead_freq = scale_notes[lead_idx] if lead_idx >= 0 else 0
        bass_freq = scale_notes[bass_idx] * 0.5 if bass_idx >= 0 else 0

        for i in range(start, end):
            t_local = (i - start) / SR
            t_global = i / SR
            env_lead = math.exp(-t_local * (5.5 if style == "lute" else 3.2))
            env_bass = math.exp(-t_local * 2.2)

            val = 0.0
            # Lead voice
            if lead_freq > 0:
                if style == "boss":
                    # Square/sawtooth chiptune lead
                    ph = (t_global * lead_freq) % 1.0
                    val += (0.28 if ph < 0.5 else -0.28) * env_lead
                    val += (0.12 * math.sin(2 * math.pi * lead_freq * 2.0 * t_global)) * env_lead
                elif style == "lute":
                    val += 0.32 * math.sin(2 * math.pi * lead_freq * t_global) * env_lead
                    val += 0.14 * math.sin(2 * math.pi * lead_freq * 2.0 * t_global) * env_lead
                else:
                    # Triangle + soft harmonic
                    ph = (t_global * lead_freq) % 1.0
                    tri = 4.0 * abs(ph - 0.5) - 1.0
                    val += 0.30 * tri * env_lead
                    val += 0.10 * math.sin(2 * math.pi * lead_freq * 1.5 * t_global) * env_lead

            # Bass voice
            if bass_freq > 0:
                ph_b = (t_global * bass_freq) % 1.0
                tri_b = 4.0 * abs(ph_b - 0.5) - 1.0
                val += 0.28 * tri_b * env_bass

            # Subtle pad / percussion on boss & inferno
            if style in ("boss", "inferno") and (s % 2 == 0) and t_local < 0.04:
                val += 0.18 * math.sin(2 * math.pi * (120.0 - t_local * 1800.0) * t_local)

            sample = max(-32000, min(32000, int(val * 24000)))
            buf[i] = sample

    write_wav(os.path.join(OUT_SFX, filename), buf)

def synth_sfx(filename, dur, fn):
    n = int(SR * dur)
    buf = array.array("h", [0] * n)
    for i in range(n):
        t = i / SR
        v = fn(t, dur)
        buf[i] = max(-32000, min(32000, int(v * 26000)))
    write_wav(os.path.join(OUT_SFX, filename), buf)

def write_png(path, width, height, pixels):
    # pixels: bytes of RGBA (width * height * 4)
    def chunk(tag, data):
        return struct.pack("!I", len(data)) + tag + data + struct.pack("!I", zlib.crc32(tag + data) & 0xffffffff)
    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)
        raw.extend(pixels[y * stride : (y + 1) * stride])
    ihdr = struct.pack("!IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 6)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b""))

def gen_title_art():
    W, H = 320, 200
    px = bytearray(W * H * 4)
    random.seed(42)
    for y in range(H):
        for x in range(W):
            idx = (y * W + x) * 4
            # Night sky gradient
            r = int(10 + (y / H) * 24)
            g = int(10 + (y / H) * 14)
            b = int(28 + (y / H) * 38)
            # Purple moon
            dx, dy = x - 245, y - 48
            if dx*dx + dy*dy < 26*26:
                r, g, b = 192, 132, 252
                if dx*dx + dy*dy < 21*21:
                    r, g, b = 233, 213, 255
            # Stars
            elif y < 120 and random.random() < 0.004:
                r, g, b = 240, 244, 255
            # Distant mountains
            mh = 125 + int(18 * math.sin(x * 0.03) + 10 * math.cos(x * 0.07))
            if y > mh:
                r, g, b = 16, 18, 32
            # Castle silhouette
            if (95 <= x <= 225 and y > 105) or (110 <= x <= 135 and y > 72) or (185 <= x <= 210 and y > 72) or (145 <= x <= 175 and y > 58):
                r, g, b = 9, 10, 18
                # Glowing castle windows
                if (x in (122, 160, 197) and y in (88, 125)) or (x in (123, 161, 198) and y in (88, 125)):
                    r, g, b = 250, 204, 21
            px[idx:idx+4] = bytes((r, g, b, 255))
    write_png(os.path.join(OUT_GFX, "title_bg.png"), W, H, px)

def main():
    os.makedirs(OUT_SFX, exist_ok=True)
    os.makedirs(OUT_GFX, exist_ok=True)

    # A minor / Dorian / Phrygian scales (Hz)
    A_MIN = [220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 523.25, 587.33]
    D_MIN = [146.83, 164.81, 174.61, 196.00, 220.00, 233.08, 261.63, 293.66, 349.23, 392.00]
    E_PHR = [164.81, 174.61, 196.00, 220.00, 246.94, 261.63, 293.66, 329.63, 392.00, 440.00]

    print("Generating BGM tracks (~47 MB)...")
    synth_track("bgm_title.wav",   43, 96,  A_MIN, [0, 5, 3, 4, 0, 2, 4, 0], [0, 4, 7, 5, 4, 2, 0, -1, 2, 4, 5, 7, 5, 4, 2, -1], "lute")
    synth_track("bgm_town.wav",    88, 108, A_MIN, [0, 4, 5, 2, 0, 3, 4, 0], [0, 2, 4, 7, 4, 2, 3, 2, 0, -1, 4, 5, 7, 5, 4, 2], "lute")
    synth_track("bgm_crypt.wav",   84, 118, A_MIN, [0, 0, 5, 4, 0, 0, 3, 4], [0, 4, 2, 5, 4, 2, 1, 0, 4, 7, 5, 4, 2, 1, 0, -1], "dungeon")
    synth_track("bgm_cavern.wav",  84, 112, D_MIN, [0, 3, 4, 2, 0, 5, 4, 0], [0, 2, 5, 7, 5, 2, 4, 3, 0, 4, 7, 8, 7, 4, 2, -1], "dungeon")
    synth_track("bgm_inferno.wav", 84, 134, E_PHR, [0, 1, 0, 3, 0, 1, 4, 3], [0, 1, 4, 5, 4, 1, 0, 3, 4, 5, 7, 8, 7, 5, 4, 1], "inferno")
    synth_track("bgm_void.wav",    84, 122, E_PHR, [0, 4, 5, 1, 0, 3, 4, 1], [7, 5, 4, 1, 0, 4, 5, 7, 8, 7, 5, 4, 2, 1, 0, -1], "dungeon")
    synth_track("bgm_boss.wav",    90, 148, A_MIN, [0, 0, 5, 6, 0, 0, 3, 4], [0, 4, 7, 4, 8, 7, 5, 4, 2, 4, 5, 7, 8, 9, 7, 4], "boss")

    print("Generating SFX...")
    synth_sfx("sfx_slash.wav", 0.14, lambda t, d: (random.uniform(-0.3, 0.3) + 0.5*math.sin(2*math.pi*(360 - t*1600)*t)) * math.exp(-t*22))
    synth_sfx("sfx_crit.wav",  0.22, lambda t, d: (0.6 if ((t*520)%1 < 0.5) else -0.6) * math.exp(-t*12))
    synth_sfx("sfx_heal.wav",  0.30, lambda t, d: 0.5*math.sin(2*math.pi*(440 + t*900)*t) * math.exp(-t*6))
    synth_sfx("sfx_coin.wav",  0.20, lambda t, d: 0.5*math.sin(2*math.pi*(988 if t < 0.08 else 1318)*t) * math.exp(-t*10))
    synth_sfx("sfx_forge.wav", 0.32, lambda t, d: (0.5*math.sin(2*math.pi*1200*t) + 0.3*math.sin(2*math.pi*1850*t)) * math.exp(-t*9))

    print("Generating HD Pixel Art PNG...")
    gen_title_art()

    total_bytes = sum(os.path.getsize(os.path.join(OUT_SFX, f)) for f in os.listdir(OUT_SFX))
    total_bytes += sum(os.path.getsize(os.path.join(OUT_GFX, f)) for f in os.listdir(OUT_GFX))
    print(f"Total generated asset size: {total_bytes / (1024*1024):.2f} MB")

if __name__ == "__main__":
    main()
