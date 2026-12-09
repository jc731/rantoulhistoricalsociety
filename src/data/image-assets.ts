/**
 * Image registry from project root image-assets.json.
 * Use for alt_text and description; do not hardcode in components.
 * The image files live only in src/images/ and are processed by astro:assets
 * (resized, converted to WebP, hashed under /_astro/). Use <RegistryImage> to render one.
 */
import type { ImageMetadata } from 'astro';
import imageAssetsJson from '../../image-assets.json';

const files = import.meta.glob<ImageMetadata>('../images/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const byName = new Map(Object.entries(files).map(([path, meta]) => [path.split('/').pop()!, meta]));

export interface ImageAsset {
  file_name: string;
  dimensions: string;
  file_size: string;
  category: string;
  alt_text: string;
  description: string;
}

const assets: ImageAsset[] = (imageAssetsJson as { image_assets: ImageAsset[] }).image_assets;

/** Home page hero/banner image: file_name from registry. Must exist in src/images. */
export const HOME_BANNER_FILE_NAME = 'rantoul-historical-society-museum-building-exterior.jpg';

export function getImageAssets(): ImageAsset[] {
  return assets;
}

export function getImageAssetByFileName(fileName: string): ImageAsset | undefined {
  return assets.find((a) => a.file_name === fileName);
}

/** Home banner asset from registry (Facilities / building exterior). Use this for the home hero; do not reference non-existent ids like "home-banner-slide". */
export function getHomeBannerAsset(): ImageAsset | undefined {
  return getImageAssetByFileName(HOME_BANNER_FILE_NAME);
}

/** The imported image for a registry file name. Throws (failing the build) if the file is not in src/images. */
export function getImageSource(fileName: string): ImageMetadata {
  const meta = byName.get(fileName);
  if (!meta) throw new Error(`Image "${fileName}" is not in src/images/`);
  return meta;
}

export { assets as imageAssets };
