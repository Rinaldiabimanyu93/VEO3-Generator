
import { GoogleGenAI } from "@google/genai";
import { ImageData, AspectRatio } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const VEO_MODEL = 'veo-2.0-generate-001';

export const generateVideo = async (
    prompt: string,
    image: ImageData | null,
    aspectRatio: AspectRatio,
    onProgress: (message: string) => void
): Promise<Blob> => {
    onProgress("Initializing video generation...");

    const generateParams: any = {
        model: 'veo-3.0-generate-preview',
        prompt,
        config: {
            numberOfVideos: 1,
            // Note: Aspect ratio is not directly supported in the public API schema as of documentation.
            // This is implemented based on potential future support. For now, it might not affect output.
            // A real implementation would map this to supported values if they exist.
        }
    };
    
    if (image) {
        generateParams.image = {
            imageBytes: image.bytes,
            mimeType: image.mimeType,
        };
    }

    let operation = await ai.models.generateVideos(generateParams);
    
    onProgress("Request sent. The model is now working its magic...");

    let checks = 0;
    const maxChecks = 30; // 5 minutes max polling (30 * 10s)
    while (!operation.done && checks < maxChecks) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
        onProgress(`Processing... [${checks * 10}s elapsed]`);
        operation = await ai.operations.getVideosOperation({ operation: operation });
        checks++;
    }

    if (!operation.done) {
        throw new Error("Video generation timed out. Please try again with a simpler prompt.");
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

    if (!downloadLink) {
        throw new Error("Failed to retrieve video URL. The generation might have failed.");
    }

    onProgress("Finalizing video... Fetching data.");
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);

    if (!response.ok) {
        throw new Error(`Failed to download video file. Status: ${response.statusText}`);
    }
    
    onProgress("Video generated successfully!");
    const videoBlob = await response.blob();
    return videoBlob;
};
