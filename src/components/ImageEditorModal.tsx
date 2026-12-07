import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  ZoomIn,
  Sun,
  Palette,
  Upload,
  Check,
  RefreshCw,
} from 'lucide-react';

interface ImageEditorModalProps {
  title: string;
  initialImageUrl?: string;
  shape?: 'circle' | 'square' | 'portrait';
  onSave: (editedDataUrl: string) => void;
  onClose: () => void;
}

type EditorSection = 'transform' | 'color';

const clampByte = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

/**
 * Cross-browser pixel-level color filter engine (Brightness, Contrast, Saturation, Hue-Rotate).
 * Works reliably on Safari / iOS WebKit where CanvasRenderingContext2D.filter is unsupported.
 */
function applyPixelFilters(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opts: { brightness: number; contrast: number; saturate: number; hue: number }
): boolean {
  const { brightness, contrast, saturate, hue } = opts;
  if (brightness === 100 && contrast === 100 && saturate === 100 && hue === 0) {
    return true;
  }
  try {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    const bFactor = brightness / 100;
    const cFactor = contrast / 100;
    const sFactor = saturate / 100;

    // W3C hue-rotate 3x3 matrix coefficients
    const rad = (hue * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const m00 = 0.213 + cosA * 0.787 - sinA * 0.213;
    const m01 = 0.715 - cosA * 0.715 - sinA * 0.715;
    const m02 = 0.072 - cosA * 0.072 + sinA * 0.928;
    const m10 = 0.213 - cosA * 0.213 + sinA * 0.143;
    const m11 = 0.715 + cosA * 0.285 + sinA * 0.14;
    const m12 = 0.072 - cosA * 0.072 - sinA * 0.283;
    const m20 = 0.213 - cosA * 0.213 - sinA * 0.787;
    const m21 = 0.715 - cosA * 0.715 + sinA * 0.715;
    const m22 = 0.072 + cosA * 0.928 + sinA * 0.072;

    const applyHue = hue !== 0;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;

      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // 1. Brightness
      r *= bFactor;
      g *= bFactor;
      b *= bFactor;

      // 2. Contrast
      r = (r - 128) * cFactor + 128;
      g = (g - 128) * cFactor + 128;
      b = (b - 128) * cFactor + 128;

      // 3. Saturation (Rec.709 luminance)
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = lum + (r - lum) * sFactor;
      g = lum + (g - lum) * sFactor;
      b = lum + (b - lum) * sFactor;

      // 4. Hue rotation
      if (applyHue) {
        const nr = r * m00 + g * m01 + b * m02;
        const ng = r * m10 + g * m11 + b * m12;
        const nb = r * m20 + g * m21 + b * m22;
        r = nr;
        g = ng;
        b = nb;
      }

      data[i] = clampByte(r);
      data[i + 1] = clampByte(g);
      data[i + 2] = clampByte(b);
    }

    ctx.putImageData(imageData, 0, 0);
    return true;
  } catch {
    return false;
  }
}

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({
  title,
  initialImageUrl,
  shape = 'circle',
  onSave,
  onClose,
}) => {
  const [imageSrc, setImageSrc] = useState<string | undefined>(initialImageUrl);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [section, setSection] = useState<EditorSection>('transform');

  // Transform controls
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  // Color & filter controls
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [hue, setHue] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const canvasW = shape === 'portrait' ? 240 : 280;
  const canvasH = shape === 'portrait' ? 380 : 280;

  // Load image whenever source changes
  useEffect(() => {
    if (!imageSrc) {
      setLoadedImg(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLoadedImg(img);
    img.src = imageSrc;
  }, [imageSrc]);

  // Render live canvas preview with universal pixel-level color engine
  const [cssFilterFallback, setCssFilterFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasW, canvasH);

    // Dark background for preview
    ctx.fillStyle = '#0A0A0A';
    ctx.fillRect(0, 0, canvasW, canvasH);

    if (!loadedImg) return;

    ctx.save();
    ctx.translate(canvasW / 2 + offsetX, canvasH / 2 + offsetY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -zoom : zoom, zoom);

    // Cover/contain initial fit
    const fitScale =
      shape === 'portrait'
        ? Math.min(canvasW / loadedImg.width, canvasH / loadedImg.height)
        : Math.max(canvasW / loadedImg.width, canvasH / loadedImg.height);
    const drawW = loadedImg.width * fitScale;
    const drawH = loadedImg.height * fitScale;

    ctx.drawImage(loadedImg, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    const ok = applyPixelFilters(ctx, canvasW, canvasH, {
      brightness,
      contrast,
      saturate,
      hue,
    });
    setCssFilterFallback(!ok);
  }, [
    loadedImg,
    zoom,
    rotation,
    flipH,
    offsetX,
    offsetY,
    brightness,
    contrast,
    saturate,
    hue,
    canvasW,
    canvasH,
    shape,
  ]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(String(reader.result));
      resetAll();
    };
    reader.readAsDataURL(file);
  };

  const resetAll = () => {
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setOffsetX(0);
    setOffsetY(0);
    setBrightness(100);
    setContrast(100);
    setSaturate(100);
    setHue(0);
  };

  const applyPreset = (preset: 'original' | 'bw' | 'pro' | 'warm' | 'vivid') => {
    if (preset === 'original') {
      setBrightness(100);
      setContrast(100);
      setSaturate(100);
      setHue(0);
    } else if (preset === 'bw') {
      setBrightness(105);
      setContrast(128);
      setSaturate(0);
      setHue(0);
    } else if (preset === 'pro') {
      setBrightness(104);
      setContrast(125);
      setSaturate(115);
      setHue(0);
    } else if (preset === 'warm') {
      setBrightness(106);
      setContrast(112);
      setSaturate(135);
      setHue(-14);
    } else if (preset === 'vivid') {
      setBrightness(108);
      setContrast(118);
      setSaturate(155);
      setHue(0);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offsetX,
      origY: offsetY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    setOffsetX(dragRef.current.origX + (e.clientX - dragRef.current.startX));
    setOffsetY(dragRef.current.origY + (e.clientY - dragRef.current.startY));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg) return;
    // Use PNG for portrait anatomy (keeps transparency if any), JPEG for compact avatars
    const dataUrl =
      shape === 'portrait'
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', 0.85);
    onSave(dataUrl);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-sm">
      <div className="w-full max-w-md max-h-[94vh] bg-neutral-950 border border-neutral-800 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800 bg-black">
          <div>
            <h3 className="text-sm font-black text-white">{title}</h3>
            <p className="text-[10px] text-neutral-400">
              Arraste a imagem para enquadrar • Ajuste tamanho, rotação e cor
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Canvas Preview Area */}
        <div className="p-4 flex flex-col items-center justify-center bg-black border-b border-neutral-900 space-y-2.5">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div
            className={`relative overflow-hidden border-2 border-orange-500 shadow-lg ${
              shape === 'circle' ? 'rounded-full' : 'rounded-2xl'
            }`}
            style={{ width: canvasW, height: canvasH }}
          >
            <canvas
              ref={canvasRef}
              width={canvasW}
              height={canvasH}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={
                cssFilterFallback
                  ? {
                      filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) hue-rotate(${hue}deg)`,
                    }
                  : undefined
              }
              className="block touch-none cursor-grab active:cursor-grabbing"
            />
            {!loadedImg && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-950/90 text-neutral-300 hover:text-white"
              >
                <Upload className="w-7 h-7 text-orange-500" />
                <span className="text-xs font-bold">Escolher Imagem</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-bold text-white"
            >
              <Upload className="w-3.5 h-3.5 text-orange-500" />
              {loadedImg ? 'Trocar Imagem' : 'Carregar Foto'}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-bold text-neutral-400 hover:text-white"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Resetar
            </button>
          </div>
        </div>

        {/* Editor Controls Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1.5 bg-neutral-950 border-b border-neutral-900">
          <button
            type="button"
            onClick={() => setSection('transform')}
            className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
              section === 'transform'
                ? 'bg-orange-500 text-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <ZoomIn className="w-3.5 h-3.5" />
            Tamanho & Rotação
          </button>
          <button
            type="button"
            onClick={() => setSection('color')}
            className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
              section === 'color'
                ? 'bg-orange-500 text-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            Cor & Filtros
          </button>
        </div>

        {/* Sliders Area */}
        <div className="overflow-y-auto p-4 space-y-3">
          {section === 'transform' ? (
            <>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-neutral-300">Tamanho (Zoom)</span>
                  <span className="text-orange-400">{Math.round(zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.5}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full accent-orange-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-neutral-300">Rotação</span>
                  <span className="text-orange-400">{rotation}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={rotation}
                  onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                  className="w-full accent-orange-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r - 90 < -180 ? r + 270 : r - 90))}
                  className="py-2 rounded-xl bg-black border border-neutral-800 hover:border-orange-500 text-xs font-bold text-white flex items-center justify-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-orange-500" /> -90°
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90 > 180 ? r - 270 : r + 90))}
                  className="py-2 rounded-xl bg-black border border-neutral-800 hover:border-orange-500 text-xs font-bold text-white flex items-center justify-center gap-1"
                >
                  <RotateCw className="w-3.5 h-3.5 text-orange-500" /> +90°
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((f) => !f)}
                  className={`py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 ${
                    flipH
                      ? 'bg-orange-500 text-black border-orange-500'
                      : 'bg-black text-white border-neutral-800 hover:border-orange-500'
                  }`}
                >
                  <FlipHorizontal className="w-3.5 h-3.5" /> Espelhar
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Quick Color Presets */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {[
                  { id: 'original' as const, label: 'Original' },
                  { id: 'bw' as const, label: 'P&B Studio' },
                  { id: 'pro' as const, label: 'Contraste Pro' },
                  { id: 'warm' as const, label: 'Laranja Quente' },
                  { id: 'vivid' as const, label: 'Vibrante' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-black border border-neutral-800 hover:border-orange-500 text-[11px] font-bold text-white"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-0.5">
                    <span className="text-neutral-300 flex items-center gap-1">
                      <Sun className="w-3 h-3 text-orange-500" /> Brilho
                    </span>
                    <span className="text-orange-400">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={160}
                    value={brightness}
                    onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                    className="w-full accent-orange-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-0.5">
                    <span className="text-neutral-300">Contraste</span>
                    <span className="text-orange-400">{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={180}
                    value={contrast}
                    onChange={(e) => setContrast(parseInt(e.target.value, 10))}
                    className="w-full accent-orange-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-0.5">
                    <span className="text-neutral-300">Saturação</span>
                    <span className="text-orange-400">{saturate}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={saturate}
                    onChange={(e) => setSaturate(parseInt(e.target.value, 10))}
                    className="w-full accent-orange-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-0.5">
                    <span className="text-neutral-300">Matiz / Tom de Cor</span>
                    <span className="text-orange-400">{hue}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={hue}
                    onChange={(e) => setHue(parseInt(e.target.value, 10))}
                    className="w-full accent-orange-500"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="p-4 border-t border-neutral-800 bg-black flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-neutral-900 text-neutral-300 text-xs font-bold"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!loadedImg}
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-orange-500 disabled:opacity-40 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Aplicar Imagem
          </button>
        </div>
      </div>
    </div>
  );
};
