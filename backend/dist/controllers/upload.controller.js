"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadService = void 0;
class UploadService {
    static async uploadImage(file) {
        const formData = new FormData();
        formData.append("image", file);
        const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
        });
        if (!response.ok) {
            throw new Error("Upload failed");
        }
        const result = await response.json();
        return result.url || result.data?.url;
    }
}
exports.UploadService = UploadService;
