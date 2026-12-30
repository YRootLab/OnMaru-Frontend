import { useState } from "react";
import type { PlaceResource } from "../../types/exploration.types";
import { figureVariants } from "./storyMotion";
import {
  Figure,
  Gallery,
  GalleryThumbnails,
} from "./chapter.styles";

export function usePlaceGallery(place: PlaceResource) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const images = place.images?.filter((image) => image.url) ?? [];
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const galleryImages = (images.length ? images : place.image ? [place.image] : [])
    .filter(image => !failedImages.includes(image.url));
  const selectedImage = galleryImages[Math.min(selectedImageIndex, galleryImages.length - 1)];
  const [loadedPhoto, setLoadedPhoto] = useState<string>();
  const hasImage = Boolean(selectedImage?.url);
  return {
    hasImage, selectedImage, galleryImages, selectedImageIndex, setSelectedImageIndex,
    loadedPhoto, setLoadedPhoto, setFailedImages,
  };
}

type GalleryProps = {
  place: PlaceResource;
  english?: boolean;
  index: number;
  reduce: boolean | null;
  gallery: ReturnType<typeof usePlaceGallery>;
};

export function PlaceGallery({ place, index, reduce, gallery, english = false }: GalleryProps) {
  const {
    selectedImage, galleryImages, selectedImageIndex, setSelectedImageIndex,
    loadedPhoto, setLoadedPhoto, setFailedImages,
  } = gallery;

  return (
    <Gallery data-gallery>
      <Figure variants={reduce ? undefined : figureVariants} $fallback={false}>
        <img key={selectedImage.url} src={selectedImage.url} alt={selectedImage.alt || place.title}
          loading={index === 0 ? "eager" : "lazy"} decoding="async" onLoad={() => setLoadedPhoto(selectedImage.url)}
          onError={() => {
            setLoadedPhoto(undefined);
            setFailedImages(previous => [...previous, selectedImage.url]);
            setSelectedImageIndex(0);
          }} />
        {loadedPhoto === selectedImage.url && (selectedImage.sourceName || place.image?.sourceName) && (
          <figcaption>{english ? "Photo: " : "사진: "} {selectedImage.sourceName || place.image?.sourceName}</figcaption>
        )}
      </Figure>
      {galleryImages.length > 1 && (
        <GalleryThumbnails aria-label={english ? `${galleryImages.length} photos of ${place.title}` : `${place.title} 사진 ${galleryImages.length}장`}>
          {galleryImages.map((image, imageIndex) => (
            <button key={`${image.url}-${imageIndex}`} type="button" aria-label={english ? `View photo ${imageIndex + 1}` : `${imageIndex + 1}번째 사진 보기`}
              aria-pressed={imageIndex === selectedImageIndex} onClick={() => setSelectedImageIndex(imageIndex)}>
              <img src={image.url} alt="" loading="lazy" />
            </button>
          ))}
        </GalleryThumbnails>
      )}
    </Gallery>
  );
}
