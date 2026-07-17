import {LdFC} from "../../types";
import {Group, Rect as KonvaRect, Transformer} from "react-konva";
import React, {useEffect, useMemo, useRef, useState} from "react";
import Konva from "konva";
import QRCode from "qrcode";
import {DesignerCore} from "../../externals";
import createResource = DesignerCore.createResource;

export const QrcodeSchema = {
  type: 'qrcode',
  title: '二维码',
  properties: {
    value: {
      type: 'string',
      title: '二维码内容',
      default: 'https://example.com'
    },
  }
}

type QrcodeProps = {
  x?: number
  y?: number
  w?: number
  h?: number
  value?: string
}

export const QrCode: LdFC<QrcodeProps> = ({
                                            x = 0,
                                            y = 0,
                                            w = 100,
                                            h = 100,
                                            value = 'https://example.com',
                                          }) => {
  const groupRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [box, setBox] = useState<{ width: number, height: number }>({
    width: w,
    height: h,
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

  const modules = useMemo(() => {
    const qr = QRCode.create(value, {errorCorrectionLevel: 'M'})
    const count = qr.modules.size
    const cellWidth = box.width / count
    const cellHeight = box.height / count
    const rects: React.ReactNode[] = []

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.modules.get(row, col)) {
          rects.push(
            <KonvaRect
              key={`${row}-${col}`}
              x={col * cellWidth}
              y={row * cellHeight}
              width={cellWidth}
              height={cellHeight}
              fill="black"
            />
          )
        }
      }
    }

    return rects
  }, [value, box.width, box.height])

  useEffect(() => {
    if (transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current])
      transformerRef.current.getLayer()?.batchDraw()
    }
  }, [box, modules])

  return (
    <>
      <Group ref={groupRef} draggable x={x} y={y} onTransform={handleTransform}>
        {modules}
      </Group>
      <Transformer
        ref={transformerRef}
        rotateEnabled={false}
        enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
      />
    </>
  )
}
QrCode.Resource = createResource([
  {
    name: 'QrCode',
    title: '二维码',
    icon: 'QrCodeIcon',
    schema: {
      "component-name": "QrCode",
      "component-props": {
        w: 100,
        h: 100
      }
    },
    transformer: {
      type: 'plane',
      propsSchema: {},
    },
  }
])
