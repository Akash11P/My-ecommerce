'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  X,
  Camera,
  Upload,
  Sparkles,
  Sliders,
  Sun,
  RefreshCw,
  AlertCircle,
  VideoOff,
  Layers,
  Eye,
  Activity,
  Glasses,
  Download,
  Check,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { detectAndAutoFit, AutoFitResult, createCleanTransparentProductCutout } from '@/lib/aiLandmarks';
import { getTryOnCategoryType } from '@/lib/tryOnUtils';

// High-Definition SVG Eyewear Assets (100% reliable, zero CORS/network delay, front perspective)
const WAYFARER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240">
  <defs>
    <linearGradient id="lensGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e293b" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.98"/>
    </linearGradient>
    <linearGradient id="shine" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.35"/>
      <stop offset="35%" stop-color="#ffffff" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>
  <g filter="url(#shadow)">
    <!-- Left Lens -->
    <path d="M 80,60 L 260,60 C 265,110 245,175 175,180 C 105,185 75,120 80,60 Z" fill="url(#lensGrad)"/>
    <path d="M 80,60 L 260,60 C 265,110 245,175 175,180 C 105,185 75,120 80,60 Z" fill="url(#shine)"/>
    <!-- Right Lens -->
    <path d="M 340,60 L 520,60 C 525,120 495,185 425,180 C 355,175 335,110 340,60 Z" fill="url(#lensGrad)"/>
    <path d="M 340,60 L 520,60 C 525,120 495,185 425,180 C 355,175 335,110 340,60 Z" fill="url(#shine)"/>
    <!-- Frame Top & Brow -->
    <path d="M 40,50 C 150,45 250,55 268,60 C 280,63 295,78 300,78 C 305,78 320,63 332,60 C 350,55 450,45 560,50 C 575,65 570,85 550,85 C 525,85 528,68 495,68 C 440,68 355,75 345,78 C 330,83 318,105 300,105 C 282,105 270,83 255,78 C 245,75 160,68 105,68 C 72,68 75,85 50,85 C 30,85 25,65 40,50 Z" fill="#090d16"/>
    <!-- Left Outer Rim -->
    <path d="M 70,55 L 270,55 C 275,120 250,190 175,190 C 95,190 65,125 70,55 Z" fill="none" stroke="#090d16" stroke-width="12" stroke-linejoin="round"/>
    <!-- Right Outer Rim -->
    <path d="M 330,55 L 530,55 C 535,125 505,190 425,190 C 350,190 325,120 330,55 Z" fill="none" stroke="#090d16" stroke-width="12" stroke-linejoin="round"/>
    <!-- Bridge -->
    <path d="M 262,65 Q 300,55 338,65 Q 300,78 262,65 Z" fill="#090d16"/>
    <!-- Silver Pins -->
    <ellipse cx="62" cy="62" rx="5" ry="3" fill="#cbd5e1"/>
    <ellipse cx="538" cy="62" rx="5" ry="3" fill="#cbd5e1"/>
  </g>
</svg>
`)}`;

const AVIATOR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240">
  <defs>
    <linearGradient id="aviatorLens" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#334155" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>
    <linearGradient id="aviShine" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.4"/>
      <stop offset="40%" stop-color="#ffffff" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <filter id="drop" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000000" flood-opacity="0.45"/>
    </filter>
  </defs>
  <g filter="url(#drop)">
    <path d="M 100,50 Q 300,38 500,50" fill="none" stroke="url(#gold)" stroke-width="6" stroke-linecap="round"/>
    <path d="M 255,68 Q 300,60 345,68" fill="none" stroke="url(#gold)" stroke-width="5"/>
    <!-- Left Teardrop Lens -->
    <path d="M 95,65 Q 260,55 260,75 Q 260,165 185,195 Q 100,185 85,130 Q 80,80 95,65 Z" fill="url(#aviatorLens)"/>
    <path d="M 95,65 Q 260,55 260,75 Q 260,165 185,195 Q 100,185 85,130 Q 80,80 95,65 Z" fill="url(#aviShine)"/>
    <path d="M 95,65 Q 260,55 260,75 Q 260,165 185,195 Q 100,185 85,130 Q 80,80 95,65 Z" fill="none" stroke="url(#gold)" stroke-width="5"/>
    <!-- Right Teardrop Lens -->
    <path d="M 505,65 Q 340,55 340,75 Q 340,165 415,195 Q 500,185 515,130 Q 520,80 505,65 Z" fill="url(#aviatorLens)"/>
    <path d="M 505,65 Q 340,55 340,75 Q 340,165 415,195 Q 500,185 515,130 Q 520,80 505,65 Z" fill="url(#aviShine)"/>
    <path d="M 505,65 Q 340,55 340,75 Q 340,165 415,195 Q 500,185 515,130 Q 520,80 505,65 Z" fill="none" stroke="url(#gold)" stroke-width="5"/>
    <path d="M 85,75 L 40,65" stroke="url(#gold)" stroke-width="6" stroke-linecap="round"/>
    <path d="M 515,75 L 560,65" stroke="url(#gold)" stroke-width="6" stroke-linecap="round"/>
  </g>
</svg>
`)}`;

const CATEYE_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240">
  <defs>
    <linearGradient id="catLens" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#475569" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.98"/>
    </linearGradient>
    <linearGradient id="catShine" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.4"/>
      <stop offset="30%" stop-color="#ffffff" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <filter id="catDrop" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>
  <g filter="url(#catDrop)">
    <path d="M 40,40 C 140,55 250,60 262,68 C 270,72 250,175 175,185 C 100,185 70,120 40,40 Z" fill="url(#catLens)"/>
    <path d="M 40,40 C 140,55 250,60 262,68 C 270,72 250,175 175,185 C 100,185 70,120 40,40 Z" fill="url(#catShine)"/>
    <path d="M 30,30 C 140,50 250,55 268,65 C 275,80 255,190 175,195 C 90,195 60,125 30,30 Z" fill="none" stroke="#1e1b4b" stroke-width="14" stroke-linejoin="round"/>
    <path d="M 560,40 C 460,55 350,60 338,68 C 330,72 350,175 425,185 C 500,185 530,120 560,40 Z" fill="url(#catLens)"/>
    <path d="M 560,40 C 460,55 350,60 338,68 C 330,72 350,175 425,185 C 500,185 530,120 560,40 Z" fill="url(#catShine)"/>
    <path d="M 570,30 C 460,50 350,55 332,65 C 325,80 345,190 425,195 C 510,195 540,125 570,30 Z" fill="none" stroke="#1e1b4b" stroke-width="14" stroke-linejoin="round"/>
    <path d="M 262,68 Q 300,58 338,68" fill="none" stroke="#1e1b4b" stroke-width="12" stroke-linecap="round"/>
  </g>
</svg>
`)}`;

const SPORT_SHIELD_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240">
  <defs>
    <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.9"/>
      <stop offset="50%" stop-color="#8b5cf6" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#ec4899" stop-opacity="0.9"/>
    </linearGradient>
    <filter id="sportDrop" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>
  <g filter="url(#sportDrop)">
    <path d="M 50,55 Q 300,35 550,55 C 570,95 540,165 460,175 C 380,185 300,125 300,125 C 300,125 220,185 140,175 C 60,165 30,95 50,55 Z" fill="url(#shieldGrad)"/>
    <path d="M 40,48 Q 300,28 560,48" fill="none" stroke="#0f172a" stroke-width="14" stroke-linecap="round"/>
    <path d="M 285,115 Q 300,100 315,115 L 320,135 Q 300,140 280,135 Z" fill="#1e293b"/>
  </g>
</svg>
`)}`;

const ROUND_GOLD_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240">
  <defs>
    <filter id="goldDrop" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>
  <g filter="url(#goldDrop)">
    <circle cx="170" cy="120" r="70" fill="#0f172a" opacity="0.9" stroke="#eab308" stroke-width="8"/>
    <circle cx="430" cy="120" r="70" fill="#0f172a" opacity="0.9" stroke="#eab308" stroke-width="8"/>
    <line x1="240" y1="120" x2="360" y2="120" stroke="#eab308" stroke-width="8"/>
    <line x1="60" y1="110" x2="100" y2="110" stroke="#eab308" stroke-width="8"/>
    <line x1="500" y1="110" x2="540" y2="110" stroke="#eab308" stroke-width="8"/>
  </g>
</svg>
`)}`;

const CLEAR_CRYSTAL_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240">
  <defs>
    <filter id="crystDrop" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.3"/>
    </filter>
  </defs>
  <g filter="url(#crystDrop)">
    <path d="M 70,55 L 270,55 C 275,120 250,190 175,190 C 95,190 65,125 70,55 Z" fill="none" stroke="#cbd5e1" stroke-width="14" stroke-linejoin="round"/>
    <path d="M 330,55 L 530,55 C 535,125 505,190 425,190 C 350,190 325,120 330,55 Z" fill="none" stroke="#cbd5e1" stroke-width="14" stroke-linejoin="round"/>
    <path d="M 262,65 Q 300,55 338,65 Q 300,78 262,65 Z" fill="#cbd5e1"/>
  </g>
</svg>
`)}`;

const FRONT_GLASSES_PRESETS = [
  {
    id: 'classic-wayfarer',
    name: 'Classic Black Wayfarer',
    url: WAYFARER_SVG,
  },
  {
    id: 'designer-gold-round',
    name: 'Designer Gold Round Wire',
    url: ROUND_GOLD_SVG,
  },
  {
    id: 'aviator-metallic',
    name: 'Aviator Gold Polarized',
    url: AVIATOR_SVG,
  },
  {
    id: 'cateye-modern',
    name: 'Cat-Eye Acetate',
    url: CATEYE_SVG,
  },
  {
    id: 'clear-crystal',
    name: 'Clear Crystal Frame',
    url: CLEAR_CRYSTAL_SVG,
  },
  {
    id: 'sport-shield',
    name: 'Sport Visor Shield',
    url: SPORT_SHIELD_SVG,
  },
];

export interface VirtualTryOnProduct {
  id?: string;
  slug: string;
  name: string;
  price: number | string;
  image_url: string;
  category?: string;
  tryon_type?: string | null;
  try_on_type?: string | null;
  try_on_overlay_url?: string | null;
}

interface VirtualTryOnModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: VirtualTryOnProduct;
}

export default function VirtualTryOnModal({
  isOpen,
  onClose,
  product,
}: VirtualTryOnModalProps) {
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState<'camera' | 'upload'>('camera');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cleanCutoutUrl, setCleanCutoutUrl] = useState<string | null>(null);

  const tryOnCategoryType = getTryOnCategoryType(product);
  const isSunglassesMode = tryOnCategoryType === 'face';
  const isNoneMode = tryOnCategoryType === 'none';

  const activePresets = FRONT_GLASSES_PRESETS;

  // Selected Preset State for AR Overlays (Defaults to product's exact overlay)
  const [userSelectedPreset, setUserSelectedPreset] = useState<string | null>(
    product?.try_on_overlay_url || null
  );

  // Initial Fit Parameters for Eyewear
  const getInitialFit = () => {
    return { x: 0, y: 15, scale: 0.70, rotation: 0 };
  };

  const initialFit = getInitialFit();
  const [scale, setScale] = useState(initialFit.scale);
  const [rotation, setRotation] = useState(initialFit.rotation);
  const [position, setPosition] = useState({ x: initialFit.x, y: initialFit.y });

  const [opacity, setOpacity] = useState(95);
  const [brightness, setBrightness] = useState(100);
  const [blendMode, setBlendMode] = useState<'multiply' | 'normal' | 'darken' | 'overlay'>('normal');
  const [addedToCart, setAddedToCart] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // AI Auto-Landmark Tracking States
  const [isLiveTracking, setIsLiveTracking] = useState(true);
  const [autoSnapStatus, setAutoSnapStatus] = useState<string | null>(
    '✨ Fitted Glasses to Eye Bridge'
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const uploadedImgRef = useRef<HTMLImageElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const formattedPrice =
    typeof product.price === 'number'
      ? new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(product.price)
      : product.price;

  // Active overlay prioritizing isolated cutout over raw product photo
  const activeOverlayUrl =
    userSelectedPreset ||
    cleanCutoutUrl ||
    product.try_on_overlay_url ||
    product.image_url;

  // Generate clean transparent product cutout image when modal opens
  useEffect(() => {
    if (isOpen && product) {
      const src = product.try_on_overlay_url || product.image_url;

      if (product.try_on_overlay_url) {
        setUserSelectedPreset(product.try_on_overlay_url);
      } else {
        setUserSelectedPreset(null);
      }

      createCleanTransparentProductCutout(src).then((cutout) => {
        setCleanCutoutUrl(cutout);
        if (!product.try_on_overlay_url) {
          setUserSelectedPreset(cutout);
        }
      });

      // Reset fit parameters for current product category
      const fit = getInitialFit();
      setPosition({ x: fit.x, y: fit.y });
      setScale(fit.scale);
      setRotation(fit.rotation);
    }
  }, [isOpen, product]);

  // Single Frame Landmark Snap
  const runAutoSnap = async (targetEl?: HTMLVideoElement | HTMLImageElement | null) => {
    const el = targetEl || (activeTab === 'camera' ? videoRef.current : uploadedImgRef.current);
    if (!el) return;

    try {
      const result: AutoFitResult = await detectAndAutoFit(el, 'face', 500, 375);
      setPosition({ x: result.x, y: result.y });
      setScale(result.scale);
      setRotation(result.rotation);
      setAutoSnapStatus('✨ Fitted Eyewear to Eye Bridge');
    } catch (err) {
      console.error('Auto snap error:', err);
    }
  };

  // Continuous FPS Tracking Loop
  useEffect(() => {
    if (isOpen && activeTab === 'camera' && isCameraActive && isLiveTracking && !isDragging) {
      let active = true;

      const trackingLoop = async () => {
        if (!active) return;
        if (videoRef.current && videoRef.current.readyState >= 2) {
          const result = await detectAndAutoFit(videoRef.current, tryOnCategoryType, 500, 375);

          setPosition((prev) => ({
            x: Math.round(prev.x * 0.75 + result.x * 0.25),
            y: Math.round(prev.y * 0.75 + result.y * 0.25),
          }));
          setScale((prev) => Number((prev * 0.8 + result.scale * 0.2).toFixed(2)));
          setRotation((prev) => Math.round(prev * 0.75 + result.rotation * 0.25));
        }

        animFrameRef.current = requestAnimationFrame(trackingLoop);
      };

      trackingLoop();

      return () => {
        active = false;
        if (animFrameRef.current) {
          cancelAnimationFrame(animFrameRef.current);
        }
      };
    }
  }, [isOpen, activeTab, isCameraActive, isLiveTracking, isDragging, tryOnCategoryType]);

  // Handle WebCam activation
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: false,
        });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setIsCameraActive(true);
      } else {
        setCameraError('Webcam access is not supported by your browser.');
      }
    } catch (err: any) {
      console.error('Camera permission error:', err);
      setCameraError('Camera access denied or unavailable. You can upload a photo instead.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab]);

  // Handle Photo Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedImage(url);
      setActiveTab('upload');
      setTimeout(() => {
        if (uploadedImgRef.current) {
          runAutoSnap(uploadedImgRef.current);
        }
      }, 300);
    }
  };

  // Dragging Product Overlay Controls
  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setDragStart({ x: clientX - position.x, y: clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setPosition({
      x: clientX - dragStart.x,
      y: clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const snapToCategoryLevel = () => {
    const fit = getInitialFit();
    setPosition({ x: fit.x, y: fit.y });
    setScale(fit.scale);
    setRotation(fit.rotation);
  };

  const resetAdjustments = () => {
    const fit = getInitialFit();
    setScale(fit.scale);
    setRotation(fit.rotation);
    setPosition({ x: fit.x, y: fit.y });
    setOpacity(95);
    setBrightness(100);
    setBlendMode('normal');
  };

  const handleAddToCart = async () => {
    const productId = product.id || product.slug;
    const success = await addToCart(productId);
    if (success) {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2500);
    }
  };

  // Export & Download Composite Snapshot
  const downloadSnapshot = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`✨ AR Try-On: ${product.name}`, 40, 50);

    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`Price: ${formattedPrice} | Category: ${product.category || 'Wearables'}`, 40, 80);

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = activeOverlayUrl;
    img.onload = () => {
      ctx.drawImage(img, 220, 140, 360, 360);
      const link = document.createElement('a');
      link.download = `try-on-${product.slug}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 transition-all duration-300">
      <div
        className="relative w-full max-w-4xl rounded-2xl border border-border bg-card text-card-foreground shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary animate-pulse">
              <Glasses className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                <span>AI Glasses Virtual Try-On</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary capitalize">
                  Eyewear Mode
                </span>
              </h2>
              <p className="text-xs text-muted-foreground truncate max-w-xs sm:max-w-md">
                {product.name} — <span className="font-semibold text-foreground">{formattedPrice}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close Try-On Modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-border bg-muted/40 px-4 sm:px-6 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('camera')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'camera'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Camera className="h-4 w-4" />
            <span>Live Camera (AR Tracking)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'upload'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Upload className="h-4 w-4" />
            <span>Upload Photo (AI)</span>
          </button>
        </div>

        {/* Modal Main Workspace */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4">
          {isNoneMode && (
            <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-amber-600 dark:text-amber-400 text-sm">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>
                <strong>Virtual Try-On Notice:</strong> This product ({product.name}) is a non-wearable item. AR Try-On fitting works best for eyewear, watches, headphones, apparel, and jewelry.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Visualizer Canvas Area */}
            <div className="lg:col-span-8 flex flex-col items-center">
              <div className="relative w-full aspect-[4/3] rounded-xl border border-border bg-muted overflow-hidden shadow-inner flex items-center justify-center select-none touch-none bg-slate-900">
              {/* Mode A: Camera Feed */}
              {activeTab === 'camera' && (
                <>
                  {cameraError ? (
                    <div className="flex flex-col items-center justify-center p-6 text-center text-muted-foreground space-y-3">
                      <VideoOff className="h-10 w-10 text-muted-foreground/60" />
                      <p className="text-sm">{cameraError}</p>
                      <button
                        type="button"
                        onClick={startCamera}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Retry Camera</span>
                      </button>
                    </div>
                  ) : (
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="absolute inset-0 h-full w-full object-cover"
                      style={{ filter: `brightness(${brightness}%)` }}
                    />
                  )}
                </>
              )}

              {/* Mode B: Photo Upload */}
              {activeTab === 'upload' && (
                <>
                  {uploadedImage ? (
                    <img
                      ref={uploadedImgRef}
                      src={uploadedImage}
                      alt="Uploaded preview"
                      onLoad={() => runAutoSnap(uploadedImgRef.current)}
                      className="absolute inset-0 h-full w-full object-cover"
                      style={{ filter: `brightness(${brightness}%)` }}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Upload className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-foreground">Upload a Photo</h4>
                        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                          Upload a photo to automatically fit glasses onto your eye bridge.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors min-h-[44px]"
                      >
                        <Upload className="h-4 w-4" />
                        <span>Select Photo</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                </>
              )}

              {/* Category Positioning Alignment Guide Overlay */}
              {isSunglassesMode && (
                <div className="pointer-events-none absolute top-[34%] inset-x-16 flex flex-col items-center justify-center border-2 border-dashed border-primary/30 rounded-3xl py-4 bg-primary/5 text-primary/80 transition-all">
                  <Glasses className="h-5 w-5 animate-pulse mb-1" />
                  <span className="text-xs font-bold tracking-wide">Align Eyes / Face in Guide</span>
                </div>
              )}

              {/* Isolated Product Cutout AR Overlay Element */}
              <div
                onMouseDown={handleMouseDown}
                onTouchStart={handleMouseDown}
                className="absolute cursor-grab active:cursor-grabbing transition-transform duration-75 flex items-center justify-center"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`,
                  opacity: opacity / 100,
                  mixBlendMode: blendMode,
                  filter: 'contrast(115%) brightness(105%) drop-shadow(0 6px 14px rgba(0,0,0,0.45))',
                }}
              >
                <div className="relative h-48 w-48 sm:h-56 sm:w-56 flex items-center justify-center">
                  <img
                    src={activeOverlayUrl || WAYFARER_SVG}
                    alt={product.name}
                    onError={(e) => {
                      // Fallback to high definition SVG if image fails to load
                      (e.currentTarget as HTMLImageElement).src = WAYFARER_SVG;
                    }}
                    className="h-full w-full object-contain pointer-events-none drop-shadow-md"
                  />
                </div>
              </div>

              {/* AI Live Tracking Pill */}
              {autoSnapStatus && (
                <div className="absolute top-3 left-3 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-primary/30 text-[11px] font-bold text-primary flex items-center gap-1.5 shadow-md">
                  <Glasses className="h-3.5 w-3.5 text-primary" />
                  <span>{autoSnapStatus}</span>
                </div>
              )}
            </div>

            {/* AR Model Overlay Preset Selector */}
            {!isNoneMode && (
              <div className="mt-3 w-full border border-border rounded-xl bg-card p-3">
                <div className="text-xs font-bold text-foreground mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    <span>Select AR Model Overlay:</span>
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(product.try_on_overlay_url || cleanCutoutUrl) && (
                    <button
                      type="button"
                      onClick={() =>
                        setUserSelectedPreset(
                          product.try_on_overlay_url || cleanCutoutUrl
                        )
                      }
                      className={`px-2 py-1.5 rounded-lg border text-xs font-semibold text-center transition-all truncate ${
                        userSelectedPreset ===
                          (product.try_on_overlay_url || cleanCutoutUrl) ||
                        !userSelectedPreset
                          ? 'border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/30'
                          : 'border-border bg-muted/40 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      ✨ Exact Product Overlay
                    </button>
                  )}
                  {activePresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setUserSelectedPreset(preset.url)}
                      className={`px-2 py-1.5 rounded-lg border text-xs font-semibold text-center transition-all truncate ${
                        userSelectedPreset === preset.url
                          ? 'border-primary bg-primary/10 text-primary shadow-sm'
                          : 'border-border bg-muted/40 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Actions Bar under Visualizer */}
            <div className="mt-3 flex flex-wrap items-center justify-between w-full text-xs text-muted-foreground px-1 gap-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsLiveTracking(!isLiveTracking)}
                  className={`inline-flex items-center gap-1.5 font-bold transition-colors p-1 ${
                    isLiveTracking ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                  <span>{isLiveTracking ? 'AI Tracking: ON' : 'AI Tracking: OFF'}</span>
                </button>

                <button
                  type="button"
                  onClick={snapToCategoryLevel}
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors p-1"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Eye Level</span>
                </button>
              </div>

              <button
                type="button"
                onClick={resetAdjustments}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors p-1"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reset Alignment</span>
              </button>
            </div>
          </div>

          {/* Controls Sidebar */}
          <div className="lg:col-span-4 rounded-xl border border-border bg-card p-4 space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Sliders className="h-4 w-4 text-primary" />
                <span>Optical Fit Controls</span>
              </h3>
              <button
                type="button"
                onClick={() => setBlendMode(blendMode === 'multiply' ? 'normal' : 'multiply')}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors flex items-center gap-1 border ${
                  blendMode === 'normal'
                    ? 'bg-primary/10 border-primary/30 text-primary'
                    : 'bg-muted border-border text-muted-foreground'
                }`}
              >
                <Layers className="h-3 w-3" />
                <span>{blendMode === 'normal' ? 'AI Cutout Active ✓' : 'Multiply Box'}</span>
              </button>
            </div>

            {/* Product Scale Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-foreground">Glasses Size</span>
                <span className="text-muted-foreground">{Math.round(scale * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.25"
                max="2.0"
                step="0.02"
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
              />
            </div>

            {/* Rotation Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-foreground">Frame Angle / Tilt</span>
                <span className="text-muted-foreground">{rotation}°</span>
              </div>
              <input
                type="range"
                min="-180"
                max="180"
                step="2"
                value={rotation}
                onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
              />
            </div>

            {/* Lens / Product Opacity Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-foreground">Lens Transparency (See-Through)</span>
                <span className="text-muted-foreground">{opacity}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(parseInt(e.target.value, 10))}
                className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
              />
            </div>

            {/* Blend Mode Selection */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Background Blending Mode
              </label>
              <select
                value={blendMode}
                onChange={(e) => setBlendMode(e.target.value as any)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="normal">Normal (Clean Transparent AR Cutout)</option>
                <option value="multiply">Multiply (Blend Light Shadows)</option>
                <option value="darken">Darken (Isolate Frame Contours)</option>
                <option value="overlay">Overlay (Vibrant Tint)</option>
              </select>
            </div>

            {/* Brightness Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-foreground flex items-center gap-1">
                  <Sun className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Lighting Contrast</span>
                </span>
                <span className="text-muted-foreground">{brightness}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="150"
                value={brightness}
                onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
        <div className="border-t border-border bg-muted/30 p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={downloadSnapshot}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground hover:bg-muted transition-colors min-h-[44px]"
          >
            <Download className="h-4 w-4" />
            <span>Download Snapshot</span>
          </button>

          <div className="w-full sm:w-auto flex items-center gap-3">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold text-primary-foreground shadow-md hover:bg-primary-hover active:scale-[0.99] transition-all"
            >
              {addedToCart ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Cart & Checkout</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
