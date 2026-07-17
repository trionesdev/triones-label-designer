import {LdFC} from "../../types";
import {Group, Image as KonvaImage} from "react-konva";
import React, {useRef, useState} from "react";
import Konva from "konva";
import {DEFAULT_IMAGE_SRC} from "./defaultImageSrc";
import {useImageSource} from "./useImageSource";
import {DesignerCore} from "../../externals";
import {useTree} from "../../hooks";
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
  const tree = useTree()
  const groupRef = useRef<Konva.Group>(null)
  const [box, setBox] = useState<{ width: number, height: number }>({
    width: w,
    height: h,
  })
  const image = useImageSource(src)

  const handleTransform = () => {

  }

  return (
    <>
      <Group id={tree?.id} ref={groupRef} draggable x={x} y={y} onClick={(e) => {
        tree?.selectNode()
      }} onTransform={handleTransform}>
        {image && (
          <KonvaImage
            image={image as Konva.ImageConfig['image']}
            width={box.width}
            height={box.height}
          />
        )}
      </Group>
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
    designerProps: {
      propsSchema: {},
    },
    transformer: {
      type: 'plane',
      propsSchema: {},
    },
  }
])
