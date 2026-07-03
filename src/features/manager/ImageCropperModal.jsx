import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import getCroppedImg from '../../utils/cropImage';

export function ImageCropperModal({ imageSrc, onComplete, onCancel }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleConfirm = async () => {
    try {
      setIsProcessing(true);
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
      onComplete(croppedBlob);
    } catch (e) {
      console.error(e);
      alert("Failed to crop image.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-white rounded-2xl overflow-hidden w-full max-w-2xl flex flex-col shadow-2xl border border-white/10">
        <div className="px-6 py-4 border-b border-bd flex justify-between items-center bg-bg">
          <h3 className="text-sm font-extrabold text-carbon-300 uppercase tracking-widest">Adjust Photo</h3>
          <button onClick={onCancel} className="text-muted hover:text-carbon-300 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        
        <div className="relative w-full h-[400px] sm:h-[500px] bg-black">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            onCropChange={setCrop}
            onCropComplete={onCropComplete}
            onZoomChange={setZoom}
            classes={{ containerClassName: 'bg-black' }}
          />
        </div>

        <div className="p-6 bg-white space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-muted uppercase tracking-wider w-16">Zoom</span>
            <input
              type="range"
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              aria-labelledby="Zoom"
              onChange={(e) => setZoom(e.target.value)}
              className="flex-1 accent-accent"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="px-5 py-2.5 rounded-lg font-bold text-sm bg-carbon-04 text-carbon-300 hover:bg-carbon-08 transition-colors" onClick={onCancel} disabled={isProcessing}>Cancel</button>
            <button className="px-5 py-2.5 rounded-lg font-bold text-sm bg-accent text-white hover:bg-carbon-300 transition-colors shadow-sm" onClick={handleConfirm} disabled={isProcessing}>
              {isProcessing ? "Processing..." : "Confirm Crop"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
