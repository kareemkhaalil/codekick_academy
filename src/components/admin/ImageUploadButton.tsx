"use client";

import { useState } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { getUploadSignature } from "@/app/actions/cloudinary";

interface UploadButtonProps {
    onUploadSuccess: (url: string) => void;
    folder?: string;
}

export function ImageUploadButton({ onUploadSuccess, folder = "lms_thumbnails" }: UploadButtonProps) {
    const [isUploading, setIsUploading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setIsUploading(true);

            // 1. Get auth signature from secure Next.js Server Action
            const { timestamp, signature } = await getUploadSignature();

            // 2. Prepare FormData for Cloudinary API
            const formData = new FormData();
            formData.append("file", file);
            formData.append("api_key", process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || "");
            formData.append("timestamp", timestamp.toString());
            formData.append("signature", signature);
            formData.append("folder", folder);

            // 3. Upload directly from Browser to Cloudinary (Bypassing our Vercel Server)
            const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
            const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (data.secure_url) {
                onUploadSuccess(data.secure_url);
            } else {
                throw new Error(data.error?.message || "Upload failed");
            }
        } catch (error) {
            console.error("Upload error:", error);
            alert("Failed to upload image. Make sure you are an admin.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="relative inline-block">
            <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={isUploading}
                className="absolute inset-0 z-50 h-full w-full cursor-pointer opacity-0"
            />
            <button
                type="button"
                disabled={isUploading}
                className="flex items-center gap-2 rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:opacity-50"
            >
                {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                {isUploading ? "Uploading..." : "Upload Image"}
            </button>
        </div>
    );
}
