
export enum AspectRatio {
  SixteenNine = '16:9',
  NineSixteen = '9:16',
}

export enum Resolution {
  HD720p = '720p',
  HD1080p = '1080p',
}

export interface ImageData {
  base64: string; // Full data URL for preview
  mimeType: string;
  bytes: string; // Just the base64 bytes for API
}
