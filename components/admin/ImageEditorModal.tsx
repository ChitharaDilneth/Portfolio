"use client";

import {
  Crop,
  Crosshair,
  FlipHorizontal,
  FlipVertical,
  Hand,
  Loader2,
  MousePointerClick,
  RotateCcw,
  RotateCw,
  Save,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { uploadMediaWithProgress } from "@/lib/cloudinary-client";
import type { UploadFolder } from "@/lib/cloudinary-url";
import {
  computeWheelZoom,
  fitAspectCropRect,
  moveCropRect,
  panImagePosition,
  resizeCropRect,
  type CropRect,
  type ResizeHandle,
} from "@/lib/image-crop";
import type { ImageTransformSettings, MediaCategory } from "@/types/portfolio";

interface ImageEditorModalProps {
  open: boolean;
  initialUrl: string;
  initialPublicId?: string;
  initialTransform?: ImageTransformSettings;
  folder?: UploadFolder;
  category?: MediaCategory;
  title?: string;
  onClose: () => void;
  onApply: (result: {
    url: string;
    publicId?: string;
    originalUrl?: string;
    transformSettings: ImageTransformSettings;
  }) => void;
}

const ASPECT_PRESETS: Array<{
  id: NonNullable<ImageTransformSettings["aspectPreset"]>;
  label: string;
  ratio: number | null;
}> = [
  { id: "free", label: "Free", ratio: null },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "3:2", label: "3:2", ratio: 3 / 2 },
];

const DEFAULT_TRANSFORM: Required<ImageTransformSettings> = {
  aspectPreset: "free",
  cropX: 0,
  cropY: 0,
  cropWidth: 100,
  cropHeight: 100,
  zoom: 1,
  rotation: 0,
  flipX: false,
  flipY: false,
  objectFit: "cover",
  focalX: 50,
  focalY: 50,
  objectPosition: "50% 50%",
  scale: 1,
};

type InteractionState =
  | {
      kind: "move-crop";
      pointerId: number;
      startX: number;
      startY: number;
      startRect: CropRect;
      snapshot: Required<ImageTransformSettings>;
    }
  | {
      kind: "resize-crop";
      handle: ResizeHandle;
      pointerId: number;
      startX: number;
      startY: number;
      startRect: CropRect;
      snapshot: Required<ImageTransformSettings>;
    }
  | {
      kind: "pan-image";
      pointerId: number;
      startX: number;
      startY: number;
      startFocalX: number;
      startFocalY: number;
      snapshot: Required<ImageTransformSettings>;
    };

const RESIZE_HANDLES: Array<{
  id: ResizeHandle;
  positionCls: string;
  cursorCls: string;
  ariaLabel: string;
}> = [
  {
    id: "nw",
    positionCls: "-left-2 -top-2 h-4 w-4 rounded-full",
    cursorCls: "cursor-nwse-resize",
    ariaLabel: "Resize crop top-left",
  },
  {
    id: "ne",
    positionCls: "-right-2 -top-2 h-4 w-4 rounded-full",
    cursorCls: "cursor-nesw-resize",
    ariaLabel: "Resize crop top-right",
  },
  {
    id: "sw",
    positionCls: "-bottom-2 -left-2 h-4 w-4 rounded-full",
    cursorCls: "cursor-nesw-resize",
    ariaLabel: "Resize crop bottom-left",
  },
  {
    id: "se",
    positionCls: "-bottom-2 -right-2 h-4 w-4 rounded-full",
    cursorCls: "cursor-nwse-resize",
    ariaLabel: "Resize crop bottom-right",
  },
  {
    id: "n",
    positionCls: "left-1/2 -top-1.5 h-3 w-7 -translate-x-1/2 rounded-full",
    cursorCls: "cursor-ns-resize",
    ariaLabel: "Resize crop top edge",
  },
  {
    id: "s",
    positionCls: "left-1/2 -bottom-1.5 h-3 w-7 -translate-x-1/2 rounded-full",
    cursorCls: "cursor-ns-resize",
    ariaLabel: "Resize crop bottom edge",
  },
  {
    id: "w",
    positionCls: "-left-1.5 top-1/2 h-7 w-3 -translate-y-1/2 rounded-full",
    cursorCls: "cursor-ew-resize",
    ariaLabel: "Resize crop left edge",
  },
  {
    id: "e",
    positionCls: "-right-1.5 top-1/2 h-7 w-3 -translate-y-1/2 rounded-full",
    cursorCls: "cursor-ew-resize",
    ariaLabel: "Resize crop right edge",
  },
];

export function ImageEditorModal(props: ImageEditorModalProps) {
  if (!props.open || typeof document === "undefined") return null;
  return createPortal(
    <ImageEditorModalInner
      key={`${props.initialUrl}::${props.initialPublicId ?? ""}::${JSON.stringify(
        props.initialTransform ?? {}
      )}`}
      {...props}
    />,
    document.body
  );
}

function ImageEditorModalInner({
  initialUrl,
  initialPublicId = "",
  initialTransform,
  folder = "projects",
  category,
  title = "Image Editor & Cropper",
  onClose,
  onApply,
}: ImageEditorModalProps) {
  const [sourceUrl, setSourceUrl] = useState(initialUrl);
  const [sourcePublicId, setSourcePublicId] = useState(initialPublicId);
  const [transform, setTransform] = useState<Required<ImageTransformSettings>>({
    ...DEFAULT_TRANSFORM,
    ...initialTransform,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number } | null>(null);
  const [toolMode, setToolMode] = useState<"crop" | "pan">("crop");
  const [spacePressed, setSpacePressed] = useState(false);
  const [activeInteractionKind, setActiveInteractionKind] = useState<
    InteractionState["kind"] | null
  >(null);

  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const interactionRef = useRef<InteractionState | null>(null);

  const rotated90 = Math.abs(transform.rotation % 180) === 90;
  const rawW = naturalDims?.w || 1600;
  const rawH = naturalDims?.h || 1000;
  const stageAspect = rotated90 ? rawH / rawW : rawW / rawH;
  const effectiveRatio =
    ASPECT_PRESETS.find((p) => p.id === transform.aspectPreset)?.ratio ?? null;

  // Non-passive mouse wheel zoom inside workspace + Escape/Spacebar handling
  useEffect(() => {
    const el = workspaceRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setTransform((t) => ({
        ...t,
        zoom: computeWheelZoom(t.zoom, e.deltaY),
      }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [sourceUrl]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        setSpacePressed(true);
      }
      if (e.key === "Escape") {
        if (interactionRef.current) {
          e.preventDefault();
          const snap = interactionRef.current.snapshot;
          interactionRef.current = null;
          setActiveInteractionKind(null);
          setTransform(snap);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setSpacePressed(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  function applyAspectPreset(preset: NonNullable<ImageTransformSettings["aspectPreset"]>) {
    const entry = ASPECT_PRESETS.find((p) => p.id === preset);
    const nextRect = fitAspectCropRect(stageAspect, entry?.ratio ?? null);
    setTransform((t) => ({
      ...t,
      aspectPreset: preset,
      cropX: nextRect.x,
      cropY: nextRect.y,
      cropWidth: nextRect.width,
      cropHeight: nextRect.height,
    }));
  }

  function handleResetAll() {
    setTransform({ ...DEFAULT_TRANSFORM });
    setError(null);
  }

  function handleResetPosition() {
    setTransform((t) => ({
      ...t,
      zoom: 1,
      scale: 1,
      focalX: 50,
      focalY: 50,
      objectPosition: "50% 50%",
    }));
  }

  async function handleLocalFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSaving(true);
    try {
      const uploaded = await uploadMediaWithProgress({
        file,
        folder,
        category,
      });
      setSourceUrl(uploaded.url);
      setSourcePublicId(uploaded.publicId);
      setTransform({ ...DEFAULT_TRANSFORM });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error while uploading source image."
      );
    } finally {
      setSaving(false);
      e.target.value = "";
    }
  }

  function beginMoveCrop(e: React.PointerEvent<HTMLElement>) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (toolMode === "pan" || spacePressed) {
      beginPanImage(e);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    stageRef.current?.setPointerCapture?.(e.pointerId);
    interactionRef.current = {
      kind: "move-crop",
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startRect: {
        x: transform.cropX,
        y: transform.cropY,
        width: transform.cropWidth,
        height: transform.cropHeight,
      },
      snapshot: { ...transform },
    };
    setActiveInteractionKind("move-crop");
  }

  function beginResizeCrop(handle: ResizeHandle, e: React.PointerEvent<HTMLElement>) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    e.stopPropagation();
    stageRef.current?.setPointerCapture?.(e.pointerId);
    interactionRef.current = {
      kind: "resize-crop",
      handle,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startRect: {
        x: transform.cropX,
        y: transform.cropY,
        width: transform.cropWidth,
        height: transform.cropHeight,
      },
      snapshot: { ...transform },
    };
    setActiveInteractionKind("resize-crop");
  }

  function beginPanImage(e: React.PointerEvent<HTMLElement>) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    e.stopPropagation();
    stageRef.current?.setPointerCapture?.(e.pointerId);
    interactionRef.current = {
      kind: "pan-image",
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startFocalX: transform.focalX,
      startFocalY: transform.focalY,
      snapshot: { ...transform },
    };
    setActiveInteractionKind("pan-image");
  }

  function handleStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const active = interactionRef.current;
    const stageEl = stageRef.current;
    if (!active || !stageEl) return;

    const rect = stageEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dxPct = ((e.clientX - active.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - active.startY) / rect.height) * 100;

    if (active.kind === "move-crop") {
      const next = moveCropRect(active.startRect, dxPct, dyPct, e.shiftKey);
      setTransform((t) => ({
        ...t,
        cropX: next.x,
        cropY: next.y,
        cropWidth: next.width,
        cropHeight: next.height,
      }));
      return;
    }

    if (active.kind === "resize-crop") {
      const next = resizeCropRect(
        active.startRect,
        active.handle,
        dxPct,
        dyPct,
        stageAspect,
        effectiveRatio,
        e.shiftKey
      );
      setTransform((t) => ({
        ...t,
        aspectPreset: e.shiftKey && effectiveRatio ? "free" : t.aspectPreset,
        cropX: next.x,
        cropY: next.y,
        cropWidth: next.width,
        cropHeight: next.height,
      }));
      return;
    }

    if (active.kind === "pan-image") {
      const panned = panImagePosition(
        active.startFocalX,
        active.startFocalY,
        dxPct,
        dyPct,
        e.shiftKey
      );
      setTransform((t) => ({
        ...t,
        focalX: panned.focalX,
        focalY: panned.focalY,
        objectPosition: `${panned.focalX}% ${panned.focalY}%`,
      }));
    }
  }

  function finishInteraction(e?: React.PointerEvent<HTMLDivElement>) {
    if (e && stageRef.current?.hasPointerCapture?.(e.pointerId)) {
      stageRef.current.releasePointerCapture(e.pointerId);
    }
    interactionRef.current = null;
    setActiveInteractionKind(null);
  }

  async function renderCroppedBlob(): Promise<Blob | null> {
    if (!sourceUrl) return null;
    return new Promise((resolve) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const nw = img.naturalWidth || 800;
          const nh = img.naturalHeight || 800;
          const isRot90 = Math.abs(transform.rotation % 180) === 90;
          const stageLogicalW = isRot90 ? nh : nw;
          const stageLogicalH = isRot90 ? nw : nh;

          const cropW = Math.max(10, (transform.cropWidth / 100) * stageLogicalW);
          const cropH = Math.max(10, (transform.cropHeight / 100) * stageLogicalH);

          // Cap max side at 1800px while preserving exact aspect ratio
          const scaleFactor = Math.min(1, 1800 / Math.max(cropW, cropH));
          const targetW = Math.max(16, Math.round(cropW * scaleFactor));
          const targetH = Math.max(16, Math.round(cropH * scaleFactor));

          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(null);
            return;
          }

          const stageOutW = stageLogicalW * scaleFactor;
          const stageOutH = stageLogicalH * scaleFactor;
          const cropCenterNormX = (transform.cropX + transform.cropWidth / 2) / 100;
          const cropCenterNormY = (transform.cropY + transform.cropHeight / 2) / 100;
          const panNormX = (transform.focalX - 50) / 100;
          const panNormY = (transform.focalY - 50) / 100;

          const originX = targetW / 2 + (0.5 + panNormX - cropCenterNormX) * stageOutW;
          const originY = targetH / 2 + (0.5 + panNormY - cropCenterNormY) * stageOutH;

          ctx.translate(originX, originY);
          ctx.scale(transform.zoom * transform.scale, transform.zoom * transform.scale);
          ctx.rotate((transform.rotation * Math.PI) / 180);
          ctx.scale(transform.flipX ? -1 : 1, transform.flipY ? -1 : 1);

          const drawW = nw * scaleFactor;
          const drawH = nh * scaleFactor;
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

          canvas.toBlob((blob) => resolve(blob), "image/png", 0.94);
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = sourceUrl;
    });
  }

  async function handleSave() {
    if (!sourceUrl) {
      setError("Please upload or provide an image URL first.");
      return;
    }

    const normalizedTransform: ImageTransformSettings = {
      ...transform,
      objectPosition: `${transform.focalX}% ${transform.focalY}%`,
    };

    const hasPixelEdits =
      transform.cropX !== 0 ||
      transform.cropY !== 0 ||
      transform.cropWidth < 99.5 ||
      transform.cropHeight < 99.5 ||
      transform.rotation !== 0 ||
      transform.flipX ||
      transform.flipY ||
      transform.zoom !== 1 ||
      transform.focalX !== 50 ||
      transform.focalY !== 50;

    if (!hasPixelEdits) {
      onApply({
        url: sourceUrl,
        publicId: sourcePublicId || undefined,
        originalUrl: sourceUrl,
        transformSettings: normalizedTransform,
      });
      onClose();
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const blob = await renderCroppedBlob();
      if (blob) {
        const file = new File([blob], `edited-${Date.now()}.png`, {
          type: "image/png",
        });
        const uploaded = await uploadMediaWithProgress({
          file,
          folder,
          category,
          originalUrl: sourceUrl,
          originalPublicId: sourcePublicId || undefined,
          transformSettings: normalizedTransform,
          skipDedupe: true,
        });

        const bakedOutputTransform: ImageTransformSettings = {
          aspectPreset: transform.aspectPreset,
          cropX: 0,
          cropY: 0,
          cropWidth: 100,
          cropHeight: 100,
          zoom: 1,
          rotation: 0,
          flipX: false,
          flipY: false,
          objectFit: transform.objectFit,
          focalX: 50,
          focalY: 50,
          objectPosition: "50% 50%",
          scale: 1,
        };

        onApply({
          url: uploaded.url,
          publicId: uploaded.publicId,
          originalUrl: sourceUrl,
          transformSettings: bakedOutputTransform,
        });
        onClose();
        return;
      }

      onApply({
        url: sourceUrl,
        publicId: sourcePublicId || undefined,
        originalUrl: sourceUrl,
        transformSettings: normalizedTransform,
      });
      onClose();
    } catch {
      setError("Failed to process edited image.");
    } finally {
      setSaving(false);
    }
  }

  const panX = transform.focalX - 50;
  const panY = transform.focalY - 50;
  const outputCropPxW = Math.max(
    1,
    Math.round((transform.cropWidth / 100) * (rotated90 ? rawH : rawW))
  );
  const outputCropPxH = Math.max(
    1,
    Math.round((transform.cropHeight / 100) * (rotated90 ? rawW : rawH))
  );
  const previewCropAspect = Math.max(0.2, Math.min(4, outputCropPxW / outputCropPxH));

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm sm:px-8 sm:py-10"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="flex h-[84vh] max-h-[780px] min-h-[520px] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white text-[#111111] shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
      >
        {/* Top Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-[#111111]">{title}</h3>
            <p className="text-xs text-zinc-500">
              Drag corners or edges to resize crop, drag inside to move selection, drag outside (or hold Space) to reposition image, scroll to zoom.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image editor"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 hover:bg-zinc-100 hover:text-[#111111]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Workspace */}
        <div className="grid min-h-0 flex-1 gap-6 overflow-y-auto p-5 lg:grid-cols-12 lg:p-6">
          {/* Direct Mouse Crop Canvas */}
          <div className="min-w-0 space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {ASPECT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyAspectPreset(preset.id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      transform.aspectPreset === preset.id
                        ? "bg-[#8B5CF6] text-white"
                        : "border border-zinc-300 bg-zinc-50 text-zinc-700 hover:border-[#8B5CF6]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-full border border-zinc-300 bg-zinc-100 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setToolMode("crop")}
                    title="Crop & Move Selection"
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors ${
                      toolMode === "crop"
                        ? "bg-[#111111] text-white"
                        : "text-zinc-600 hover:text-[#111111]"
                    }`}
                  >
                    <Crop className="h-3 w-3" /> Crop
                  </button>
                  <button
                    type="button"
                    onClick={() => setToolMode("pan")}
                    title="Drag anywhere to reposition image"
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors ${
                      toolMode === "pan"
                        ? "bg-[#111111] text-white"
                        : "text-zinc-600 hover:text-[#111111]"
                    }`}
                  >
                    <Hand className="h-3 w-3" /> Pan Image
                  </button>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs font-semibold text-[#111111] hover:border-[#8B5CF6]">
                  <Upload className="h-3.5 w-3.5" />
                  Replace Source
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleLocalFilePick}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {sourceUrl ? (
              <div
                ref={workspaceRef}
                onDoubleClick={handleResetPosition}
                data-testid="image-editor-workspace"
                className="relative flex h-[320px] w-full select-none items-center justify-center overflow-hidden rounded-2xl border border-zinc-300 bg-[#121216] p-4 sm:h-[380px]"
              >
                {/* Stage aligned 1:1 to displayed rotated image dimensions */}
                <div
                  ref={stageRef}
                  data-testid="image-editor-stage"
                  onPointerDown={beginPanImage}
                  onPointerMove={handleStagePointerMove}
                  onPointerUp={finishInteraction}
                  onPointerCancel={finishInteraction}
                  style={{
                    aspectRatio: `${stageAspect}`,
                    maxHeight: "100%",
                    maxWidth: "100%",
                    height: stageAspect < 1.25 ? "100%" : "auto",
                    width: stageAspect >= 1.25 ? "100%" : "auto",
                  }}
                  className={`relative touch-none select-none overflow-hidden shadow-inner ${
                    toolMode === "pan" || spacePressed
                      ? "cursor-grab active:cursor-grabbing"
                      : "cursor-grab"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sourceUrl}
                    alt="Editable preview"
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    onLoad={(e) =>
                      setNaturalDims({
                        w: e.currentTarget.naturalWidth,
                        h: e.currentTarget.naturalHeight,
                      })
                    }
                    style={{
                      width: rotated90 ? `${(rawW / rawH) * 100}%` : "100%",
                      height: rotated90 ? `${(rawH / rawW) * 100}%` : "100%",
                      left: `${50 + panX}%`,
                      top: `${50 + panY}%`,
                      position: "absolute",
                      maxWidth: "none",
                      objectFit: transform.objectFit,
                      transformOrigin: "center center",
                      transform: `translate(-50%, -50%) scale(${
                        transform.zoom * transform.scale
                      }) rotate(${transform.rotation}deg) scaleX(${
                        transform.flipX ? -1 : 1
                      }) scaleY(${transform.flipY ? -1 : 1})`,
                    }}
                    className={`pointer-events-none select-none ${
                      activeInteractionKind ? "" : "transition-transform duration-100"
                    }`}
                  />

                  {/* Crop Selection Overlay */}
                  <div
                    role="region"
                    aria-label="Crop selection area"
                    data-testid="crop-selection-box"
                    onPointerDown={beginMoveCrop}
                    style={{
                      left: `${transform.cropX}%`,
                      top: `${transform.cropY}%`,
                      width: `${transform.cropWidth}%`,
                      height: `${transform.cropHeight}%`,
                    }}
                    className={`absolute touch-none select-none border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.58)] ${
                      toolMode === "pan" || spacePressed
                        ? "cursor-grab active:cursor-grabbing"
                        : "cursor-move"
                    }`}
                  >
                    {/* Inner purple accent outline */}
                    <div className="pointer-events-none absolute inset-0 border border-[#8B5CF6]/80" />

                    {/* Rule-of-thirds overlay grid */}
                    <div className="pointer-events-none absolute inset-0">
                      <div className="absolute top-0 bottom-0 left-1/3 w-px bg-white/35" />
                      <div className="absolute top-0 bottom-0 left-2/3 w-px bg-white/35" />
                      <div className="absolute right-0 left-0 top-1/3 h-px bg-white/35" />
                      <div className="absolute right-0 left-0 top-2/3 h-px bg-white/35" />
                    </div>

                    {/* Draggable Focal Pin indicator when panning or center cue */}
                    <div
                      onPointerDown={beginPanImage}
                      title="Drag focal pin to reposition image"
                      style={{
                        left: `${transform.focalX}%`,
                        top: `${transform.focalY}%`,
                      }}
                      className="absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full bg-black/50 p-1 text-white/90 ring-1 ring-white/60 transition-opacity hover:bg-[#8B5CF6] active:cursor-grabbing"
                    >
                      <Crosshair className="h-3 w-3" />
                    </div>

                    {/* Live Dimensions Badge inside Crop Box */}
                    <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                      {outputCropPxW} × {outputCropPxH} px
                    </span>

                    {/* 8 Corner & Side Resize Handles */}
                    {RESIZE_HANDLES.map((h) => (
                      <div
                        key={h.id}
                        role="slider"
                        tabIndex={0}
                        aria-label={h.ariaLabel}
                        aria-valuenow={Math.round(transform.cropWidth)}
                        data-handle={h.id}
                        onPointerDown={(e) => beginResizeCrop(h.id, e)}
                        className={`absolute z-20 touch-none border-2 border-[#8B5CF6] bg-white shadow-md transition-transform hover:scale-125 ${h.positionCls} ${h.cursorCls}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Live Zoom Indicator HUD */}
                <div className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/70 px-2.5 py-1 font-mono text-[11px] font-semibold text-zinc-200 backdrop-blur-xs">
                  {Math.round(transform.zoom * 100)}% Zoom
                </div>
              </div>
            ) : (
              <div className="flex h-[380px] items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 text-xs text-zinc-500">
                Upload an image above to begin editing
              </div>
            )}

            {/* Quick Transform Toolbar */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200 bg-[#F8F8FA] p-3">
              <button
                type="button"
                onClick={() =>
                  setTransform((t) => ({
                    ...t,
                    zoom: Math.max(0.5, Number((t.zoom - 0.15).toFixed(2))),
                  }))
                }
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#8B5CF6]"
              >
                <ZoomOut className="h-3.5 w-3.5" /> Zoom Out
              </button>
              <button
                type="button"
                onClick={() =>
                  setTransform((t) => ({
                    ...t,
                    zoom: Math.min(3, Number((t.zoom + 0.15).toFixed(2))),
                  }))
                }
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#8B5CF6]"
              >
                <ZoomIn className="h-3.5 w-3.5" /> Zoom In
              </button>
              <button
                type="button"
                onClick={() =>
                  setTransform((t) => ({ ...t, rotation: (t.rotation - 90 + 360) % 360 }))
                }
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#8B5CF6]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Rotate Left
              </button>
              <button
                type="button"
                onClick={() =>
                  setTransform((t) => ({ ...t, rotation: (t.rotation + 90) % 360 }))
                }
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#8B5CF6]"
              >
                <RotateCw className="h-3.5 w-3.5" /> Rotate Right
              </button>
              <button
                type="button"
                onClick={() => setTransform((t) => ({ ...t, flipX: !t.flipX }))}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  transform.flipX
                    ? "border-[#8B5CF6] bg-[#8B5CF6]/10 text-[#8B5CF6]"
                    : "border-zinc-300 bg-white"
                }`}
              >
                <FlipHorizontal className="h-3.5 w-3.5" /> Flip H
              </button>
              <button
                type="button"
                onClick={() => setTransform((t) => ({ ...t, flipY: !t.flipY }))}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  transform.flipY
                    ? "border-[#8B5CF6] bg-[#8B5CF6]/10 text-[#8B5CF6]"
                    : "border-zinc-300 bg-white"
                }`}
              >
                <FlipVertical className="h-3.5 w-3.5" /> Flip V
              </button>
            </div>
          </div>

          {/* Right Live Preview & Mouse Shortcut Inspector */}
          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-[#F8F8FA] p-5 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                Live Crop Output Preview
              </h4>
              <span className="rounded-full bg-[#8B5CF6]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#8B5CF6]">
                {transform.aspectPreset.toUpperCase()}
              </span>
            </div>

            {/* Live Crop Result Box (mirrors exact saved output) */}
            <div className="flex min-h-[175px] items-center justify-center rounded-2xl border border-zinc-200 bg-[#141417] p-3">
              {sourceUrl && (
                <div
                  data-testid="live-crop-preview"
                  style={{
                    aspectRatio: `${previewCropAspect}`,
                    maxHeight: "155px",
                    maxWidth: "100%",
                    height: previewCropAspect < 1.2 ? "155px" : "auto",
                    width: previewCropAspect >= 1.2 ? "100%" : "auto",
                  }}
                  className="relative overflow-hidden rounded-lg border border-white/25 bg-black shadow-lg"
                >
                  {/* Simulated exact crop slice using proportional inverse crop scale */}
                  <div
                    style={{
                      position: "absolute",
                      width: `${(100 / Math.max(1, transform.cropWidth)) * 100}%`,
                      height: `${(100 / Math.max(1, transform.cropHeight)) * 100}%`,
                      left: `${-(transform.cropX / Math.max(1, transform.cropWidth)) * 100}%`,
                      top: `${-(transform.cropY / Math.max(1, transform.cropHeight)) * 100}%`,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sourceUrl}
                      alt="Cropped output preview"
                      draggable={false}
                      style={{
                        width: rotated90 ? `${(rawW / rawH) * 100}%` : "100%",
                        height: rotated90 ? `${(rawH / rawW) * 100}%` : "100%",
                        left: `${50 + panX}%`,
                        top: `${50 + panY}%`,
                        position: "absolute",
                        maxWidth: "none",
                        objectFit: transform.objectFit,
                        transformOrigin: "center center",
                        transform: `translate(-50%, -50%) scale(${
                          transform.zoom * transform.scale
                        }) rotate(${transform.rotation}deg) scaleX(${
                          transform.flipX ? -1 : 1
                        }) scaleY(${transform.flipY ? -1 : 1})`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Compact Readout & Display Mode */}
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-3.5 text-xs">
              <div className="flex items-center justify-between text-zinc-600">
                <span>Crop Dimensions</span>
                <span className="font-mono font-bold text-[#111111]">
                  {outputCropPxW} × {outputCropPxH} px
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-600">
                <span>Zoom / Rotation</span>
                <span className="font-mono font-semibold text-[#111111]">
                  {Math.round(transform.zoom * 100)}% · {transform.rotation}°
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <label className="font-semibold text-zinc-600" htmlFor="image-object-fit">
                  Display Fit
                </label>
                <select
                  id="image-object-fit"
                  value={transform.objectFit}
                  onChange={(e) =>
                    setTransform((t) => ({
                      ...t,
                      objectFit: e.target.value as "cover" | "contain" | "fill",
                    }))
                  }
                  className="h-8 rounded-lg border border-zinc-300 bg-zinc-50 px-2 text-xs font-semibold outline-none"
                >
                  <option value="cover">Cover</option>
                  <option value="contain">Contain</option>
                  <option value="fill">Fill</option>
                </select>
              </div>
            </div>

            {/* Mouse & Keyboard Controls Guide */}
            <div className="rounded-xl border border-zinc-200 bg-white p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                <MousePointerClick className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Direct Mouse Controls
              </p>
              <ul className="space-y-1.5 text-[11px] text-zinc-600">
                <li className="flex justify-between gap-2">
                  <span>Drag inside box</span>
                  <span className="font-semibold text-[#111111]">Move Crop</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>Drag 8 handles</span>
                  <span className="font-semibold text-[#111111]">Resize Selection</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>Drag pin / Space+Drag</span>
                  <span className="font-semibold text-[#111111]">Reposition Image</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>Mouse Wheel / Ctrl+Wheel</span>
                  <span className="font-semibold text-[#111111]">Smooth Zoom</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>Double Click Canvas</span>
                  <span className="font-semibold text-[#111111]">Reset Position</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>Shift + Drag / Escape</span>
                  <span className="font-semibold text-[#111111]">Free / Cancel</span>
                </li>
              </ul>
            </div>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 px-6 py-4">
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-700 hover:border-zinc-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Image
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 rounded-full border border-zinc-300 bg-white px-5 text-xs font-semibold text-[#111111]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || !sourceUrl}
              onClick={handleSave}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#8B5CF6] px-6 text-xs font-semibold text-white hover:bg-[#7C3AED] disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save Cropped Image
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
