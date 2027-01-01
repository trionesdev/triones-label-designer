import {useEffect, useState} from "react";

type LoadResult = { src?: string, image?: HTMLImageElement }

/**
 * 加载图片。优先以 CORS 方式加载，这样画布才能导出；
 * 图片服务器不支持 CORS 时退回普通加载，仍可显示，但导出 / 打印会报错。
 */
export function useImageSource(src: string): { image?: HTMLImageElement, loading: boolean } {
  const [result, setResult] = useState<LoadResult>({})

  useEffect(() => {
    let cancelled = false
    const load = (crossOrigin: boolean) => {
      const img = new window.Image()
      if (crossOrigin) img.crossOrigin = 'anonymous'
      img.onload = () => {
        if (!cancelled) setResult({src, image: img})
      }
      img.onerror = () => {
        if (cancelled) return
        if (crossOrigin) load(false)
        else setResult({src})
      }
      img.src = src
    }
    load(true)

    return () => {
      cancelled = true
    }
  }, [src])

  // 结果与当前地址不一致，说明还在加载
  const loading = result.src !== src
  return {image: loading ? undefined : result.image, loading}
}
