# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=2,<3", "pillow>=10"]
# ///
"""Mapa de profundidad del paisaje del afiche v09 (portada del sitio).

No genera imagen: deriva un mapa de grises (blanco = cerca) del paisaje original,
para que el sitio mueva cada punto según su distancia. Modelo de matte painting:
cielo como bóveda, suelo como plano que se acerca hacia abajo, y laderas oscuras
(más cercanas que la sierra lejana, que la bruma aclara) en relieve.

Uso: uv run scripts/portada-profundidad.py public/portada/fondo.webp public/portada/profundidad.webp
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
W, H = 512, 768
img = Image.open(src).convert("RGB").resize((W, H), Image.LANCZOS)
a = np.asarray(img, dtype=np.float32) / 255
lum = a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
lum = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6)), dtype=np.float32) / 255

v = np.linspace(0, 1, H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32)
VH, VF = 0.205, 0.80  # horizonte y suelo cercano (fracción de alto)

# Cielo: bóveda, las nubes de arriba un poco más cerca que el horizonte.
cielo = 0.05 + 0.17 * np.clip((VH - v) / VH, 0, 1) ** 1.4
# Suelo: la inversa de la distancia crece lineal desde el horizonte.
suelo = 0.05 + 0.95 * np.clip((v - VH) / (VF - VH), 0, 1)
d = np.where(v < VH, cielo, suelo)

# Relieve: en cada fila, lo más oscuro que el promedio es ladera cercana; lo claro, sierra con bruma.
tierra = (v > VH + 0.02) & (v < VF)
media = np.array([lum[i][tierra[i]].mean() if tierra[i].any() else 0 for i in range(H)], np.float32)[:, None]
relieve = np.clip((media - lum) * 1.3, -0.08, 0.16)
# Cerca del horizonte la sombra no dice distancia: el relieve entra de a poco.
peso = np.clip((v - VH) / 0.3, 0, 1) * np.clip((VF - v) / 0.12, 0, 1)
d = np.clip(d + relieve * peso, 0, 1)

m = Image.fromarray((d * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(12))
m.save(out, "WEBP", quality=88)
print(out, m.size, float(d.min()), float(d.max()))
