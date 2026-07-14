import {LdFC} from "../../types";
import {Group, Image as KonvaImage, Transformer} from "react-konva";
import React, {useEffect, useRef, useState} from "react";
import Konva from "konva";
import {DEFAULT_IMAGE_SRC} from "./defaultImageSrc";
import {useImageSource} from "./useImageSource";
import {DesignerCore} from "../../externals";
import createResource = DesignerCore.createResource;

export const ImageSchema = {
  type: 'image',
  title: '图片',
  properties: {
    src: {
      type: 'string',
      title: '图片地址',
      default: DEFAULT_IMAGE_SRC
    },
  }
}

type ImageProps = { x?: number, y?: number, w?: number, h?: number, src?: string }

export const Image: LdFC<ImageProps> = ({
                                          x = 0,
                                          y = 0,
                                          w = 200,
                                          h = 150,
                                          src = DEFAULT_IMAGE_SRC,
                                        }) => {
  const groupRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [box, setBox] = useState<{ width: number, height: number }>({
    width: w,
    height: h,
  })
  const image = useImageSource(src)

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

  useEffect(() => {
    if (transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current])
      transformerRef.current.getLayer()?.batchDraw()
    }
  }, [box, image])

  return (
    <>
      <Group ref={groupRef} draggable x={x} y={y} onTransform={handleTransform}>
        {image && (
          <KonvaImage
            image={image as Konva.ImageConfig['image']}
            width={box.width}
            height={box.height}
          />
        )}
      </Group>
      <Transformer
        ref={transformerRef}
        rotateEnabled={false}
      />
    </>
  )
}
Image.Resource = createResource([
  {
    name: 'Image',
    title: '图片',
    icon: 'ImageIcon',
    schema: {
      "component-name": "Image",
      "component-props": {
        src: DEFAULT_IMAGE_SRC,
        w: 200,
        h: 150
      }
    },
  }
])
