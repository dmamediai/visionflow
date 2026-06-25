'use client';

import { useCallback, useState } from 'react';
import { StorageClient, validateFile, formatFileSize } from '@/lib/storage/StorageClient';

interface AssetUploadProps {
  workspaceId: string;
  projectId?: string;
  onUploadComplete?: (assetId: string) => void;
}

export function AssetUpload({ workspaceId, projectId, onUploadComplete }: AssetUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const storage = new StorageClient(workspaceId);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      // Validate file
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      setUploading(true);
      setFileName(file.name);
      setProgress(0);

      try {
        // Request upload URL
        const uploadResult = await storage.requestUploadUrl({
          filename: file.name,
          contentType: file.type,
          fileSize: file.size,
          workspaceId,
          projectId,
        });

        // Upload file to presigned URL
        await storage.uploadFile(file, uploadResult.uploadUrl, (progress) => {
          setProgress(progress);
        });

        // Complete upload
        await storage.completeUpload(uploadResult.assetId);

        setProgress(100);
        setUploading(false);
        setFileName(null);

        if (onUploadComplete) {
          onUploadComplete(uploadResult.assetId);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        setError(message);
        setUploading(false);
      }
    },
    [workspaceId, projectId, storage, onUploadComplete]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.currentTarget.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  return (
    <div className="w-full">
      {/* Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-lg border-2 border-dashed p-8 text-center transition ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-gray-50 hover:border-gray-400'
        } ${uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <input
          type="file"
          id="asset-upload"
          onChange={handleInputChange}
          disabled={uploading}
          className="hidden"
          accept="image/*,video/*,audio/*"
        />

        <label htmlFor="asset-upload" className="block cursor-pointer">
          <div className="text-4xl mb-3">📁</div>
          <h3 className="text-lg font-semibold text-gray-900">
            {uploading ? `Uploading ${fileName}...` : 'Drop files to upload'}
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            or click to browse your computer
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Max 500MB • Supports images, videos, and audio
          </p>
        </label>

        {/* Progress Bar */}
        {uploading && (
          <div className="mt-6">
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-gray-600">{Math.round(progress)}%</p>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-4">
          <p className="text-sm text-red-800">
            <span className="font-semibold">Upload Error:</span> {error}
          </p>
        </div>
      )}

      {/* Success Message */}
      {progress === 100 && !uploading && (
        <div className="mt-4 rounded-lg bg-green-50 border border-green-200 p-4">
          <p className="text-sm text-green-800">
            ✓ File uploaded successfully!
          </p>
        </div>
      )}
    </div>
  );
}
