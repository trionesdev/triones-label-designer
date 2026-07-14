import {LdFC} from "../../types";
import {Group, Rect as KonvaRect, Transformer} from "react-konva";
import React, {useEffect, useMemo, useRef, useState} from "react";
import Konva from "konva";
import {encodeBarcodeBars, getBarcodeModuleCount} from "./encodeBarcodeBars";
import {DesignerCore} from "../../externals";
import createResource = DesignerCore.createResource;

export const BarcodeSchema = {
  type: 'barcode',
  title: '条形码',
  properties: {
    value: {
      type: 'string',
      title: '条形码内容',
      default: '1234567890'
    },
    format: {
      type: 'string',
      title: '编码格式',
      default: 'CODE128'
    },
  }
}

type BarcodeProps = {
  width?: number
  height?: number
  value?: string
  format?: string
}

export const Barcode: LdFC<BarcodeProps> = ({
                                              width = 200,
                                              height = 80,
                                              value = '1234567890',
                                              format = 'CODE128',
                                            }) => {
  const groupRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [box, setBox] = useState<{ width: number, height: number }>({
    width,
    height,
  })

  const handleTransform = () => {
    const group = groupRef.current
    if (!group) return

    const scaleX = group.scaleX()
    const scaleY = group.scaleY()

    setBox(prev => ({
      width: Math.max(20, prev.width * scaleX),
      height: Math.max(20, prev.height * scaleY),
    }))

    group.scaleX(1)
    group.scaleY(1)
    transformerRef.current?.forceUpdate()
  }

  const bars = useMemo(() => {
    try {
      const segments = encodeBarcodeBars(value, format)
      const moduleCount = getBarcodeModuleCount(segments)
      if (moduleCount === 0) return []

      const moduleWidth = box.width / moduleCount

      return segments.map((segment, index) => (
        <KonvaRect
          key={index}
          x={segment.x * moduleWidth}
          y={0}
          width={segment.width * moduleWidth}
          height={box.height}
          fill="black"
        />
      ))
    } catch {
      return []
    }
  }, [value, format, box.width, box.height])

  useEffect(() => {
    if (transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current])
      transformerRef.current.getLayer()?.batchDraw()
    }
  }, [box, bars])

  return (
    <>
      <Group ref={groupRef} draggable onTransform={handleTransform}>
        {bars}
      </Group>
      <Transformer
        ref={transformerRef}
        rotateEnabled={false}
        enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
      />
    </>
  )
}
Barcode.Resource = createResource([
  {
    name: 'Barcode',
    title: '条形码',
    icon: 'BarcodeIcon'
  }
])
