import {LdFC} from "../../types";
import {Image as KonvaImage} from "react-konva";
import React from "react";
import {DEFAULT_IMAGE_SRC} from "./defaultImageSrc";
import {useImageSource} from "./useImageSource";
import {DesignerCore} from "../../externals";
import {useRenderLoading} from "../../hooks";
import {BoxNode, boxFields, InvalidContent, rotationField} from "../common";

type ImageProps = {
  x?: number,
  y?: number,
  w?: number,
  h?: number,
  rotation?: number
  /** 图片地址或 data URL */
  value?: string
  /** @deprecated 使用 value，仅用于读取旧数据 */
  src?: string
}

export const Image: LdFC<ImageProps> = ({
                                          x, y,
                                          w = 20,
                                          h = 15,
                                          rotation,
                                          value,
                                          src,
                                        }) => {
  const {image, loading} = useImageSource(value || src || DEFAULT_IMAGE_SRC)
  useRenderLoading(loading)
  return (
    <BoxNode x={x} y={y} w={w} h={h} rotation={rotation}>
      {(width, height) => image
        ? <KonvaImage image={image} width={width} height={height}/>
        : !loading && <InvalidContent w={width} h={height} message="图片加载失败"/>}
    </BoxNode>
  )
}
Image.Resource = DesignerCore.createResource([
  {
    name: 'Image',
    title: '图片',
    icon: 'ImageIcon',
    rotatable: true,
    schema: {
      "component-name": "Image",
      "component-props": {
        w: 20,
        h: 15
      }
    },
    designerProps: {
      valueSchema: {
        type: 'object',
        properties: {
          value: {
            type: 'string',
            title: '图片',
            'x-decorator': 'FormItem',
            'x-component': 'ImageSourceInput',
          },
        },
      },
      propsSchema: {
        type: 'object',
        properties: {
          ...boxFields,
          rotation: rotationField,
        },
      },
      defaultProps: {rotation: 0},
    },
    transformer: {
      type: 'plane',
      propsSchema: {keepRatio: true},
    },
  }
])
