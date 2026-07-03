import React, { useState, useRef } from 'react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../../firebase';
import { ImageCropperModal } from './ImageCropperModal';

export function ImageUploader({ currentImage, onImageUpload, className = "" }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [cropImageSrc, setCropImageSrc] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      setCropImageSrc(reader.result);
      if (fileInputRef.current) fileInputRef.current.value = "";
    });
    reader.readAsDataURL(file);
  };

  const handleCropComplete = async (croppedBlob) => {
    setCropImageSrc(null);
    setUploading(true);
    setProgress(0);

    try {
      const fileName = `recipes/${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
      const storageRef = ref(storage, fileName);

      const uploadTask = uploadBytesResumable(storageRef, croppedBlob);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setProgress(p);
        }, 
        (error) => {
          console.error("Upload failed:", error);
          setUploading(false);
          alert("Failed to upload image.");
        }, 
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          onImageUpload(downloadURL);
          setUploading(false);
        }
      );
    } catch (err) {
      console.error(err);
      setUploading(false);
    }
  };

  return (
    <>
      <div className={`relative flex flex-col items-center justify-center border-2 border-dashed border-bd rounded-2xl bg-carbon-04 overflow-hidden transition-colors hover:bg-black/5 hover:border-carbon-20 cursor-pointer ${className}`} onClick={() => fileInputRef.current?.click()}>
        {currentImage ? (
          <img src={currentImage} alt="Recipe" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center text-muted p-6 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2 opacity-50"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            <span className="text-xs font-bold uppercase tracking-widest">Upload Photo</span>
          </div>
        )}
        
        {uploading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
            <div className="w-16 h-1.5 bg-bd rounded-full overflow-hidden mb-2">
              <div className="h-full bg-accent transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-[10px] font-bold text-carbon-300">Uploading...</span>
          </div>
        )}

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />
      </div>

      {cropImageSrc && (
        <ImageCropperModal
          imageSrc={cropImageSrc}
          onComplete={handleCropComplete}
          onCancel={() => setCropImageSrc(null)}
        />
      )}
    </>
  );
}
