import {useEffect, useState} from "react";

type ImageLike = {
  width?: number
  height?: number
}

export function useImageSource(src?: string): ImageLike | undefined {
  const [image, setImage] = useState<ImageLike>()

  useEffect(() => {
    if (!src) {
      setImage(undefined)
      return
    }

    let cancelled = false
    const ImageCtor = (globalThis as {
      Image?: new () => {
        src: string
        onload: (() => void) | null
        onerror: (() => void) | null
        width: number
        height: number
      }
    }).Image

    if (!ImageCtor) {
      setImage(undefined)
      return
    }

    const img = new ImageCtor()
    img.onload = () => {
      if (!cancelled) setImage(img)
    }
    img.onerror = () => {
      if (!cancelled) setImage(undefined)
    }
    img.src = src

    return () => {
      cancelled = true
    }
  }, [src])

  return image
}
