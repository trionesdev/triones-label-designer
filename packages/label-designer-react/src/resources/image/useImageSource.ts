import {useEffect, useState} from "react";

/**
 * 加载图片。优先以 CORS 方式加载，这样画布才能导出；
 * 图片服务器不支持 CORS 时退回普通加载，仍可显示，但导出 / 打印会报错。
 */
export function useImageSource(src?: string): HTMLImageElement | undefined {
  const [image, setImage] = useState<HTMLImageElement>()

  useEffect(() => {
    setImage(undefined)
    if (!src) return

    let cancelled = false
    const load = (crossOrigin: boolean) => {
      const img = new window.Image()
      if (crossOrigin) img.crossOrigin = 'anonymous'
      img.onload = () => {
        if (!cancelled) setImage(img)
      }
      img.onerror = () => {
        if (!cancelled && crossOrigin) load(false)
      }
      img.src = src
    }
    load(true)

    return () => {
      cancelled = true
    }
  }, [src])

  return image
}
