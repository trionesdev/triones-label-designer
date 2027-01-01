import {LdFC} from "../../types";
import {Shape} from "react-konva";
import React, {useMemo} from "react";
import QRCode from "qrcode";
import {DesignerCore} from "../../externals";
import {BoxNode, boxFields, InvalidContent, rotationField, selectField, textAreaField} from "../common";

type QrcodeProps = {
  x?: number
  y?: number
  w?: number
  h?: number
  rotation?: number
  value?: string
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H'
}

export const QrCode: LdFC<QrcodeProps> = ({
                                            x, y,
                                            w = 20,
                                            h = 20,
                                            rotation,
                                            value = 'https://example.com',
                                            errorCorrectionLevel = 'M',
                                          }) => {
  const modules = useMemo(() => {
    try {
      return QRCode.create(value, {errorCorrectionLevel}).modules
    } catch {
      // 内容为空或超出容量
      return undefined
    }
  }, [value, errorCorrectionLevel])

  return (
    <BoxNode x={x} y={y} w={w} h={h} rotation={rotation}>
      {(width, height) => {
        if (!modules) {
          return <InvalidContent w={width} h={height} message={value ? '内容过长' : '请输入二维码内容'}/>
        }
        // 始终保持正方形并在外框内居中，否则无法识别
        const size = Math.min(width, height)
        const cell = size / modules.size
        return <Shape
          x={(width - size) / 2}
          y={(height - size) / 2}
          width={size}
          height={size}
          fill="black"
          // 同一路径一次填充，避免相邻模块之间出现抗锯齿缝隙
          sceneFunc={(context, shape) => {
            context.beginPath()
            for (let row = 0; row < modules.size; row++) {
              for (let col = 0; col < modules.size; col++) {
                if (modules.get(row, col)) {
                  context.rect(col * cell, row * cell, cell, cell)
                }
              }
            }
            context.fillStrokeShape(shape)
          }}
        />
      }}
    </BoxNode>
  )
}
QrCode.Resource = DesignerCore.createResource([
  {
    name: 'QrCode',
    title: '二维码',
    icon: 'QrCodeIcon',
    rotatable: true,
    schema: {
      "component-name": "QrCode",
      "component-props": {
        w: 20,
        h: 20,
        value: 'https://example.com',
      }
    },
    designerProps: {
      valueSchema: {
        type: 'object',
        properties: {
          value: textAreaField('二维码内容'),
        },
      },
      propsSchema: {
        type: 'object',
        properties: {
          errorCorrectionLevel: selectField('容错级别', [
            {label: 'L (7%)', value: 'L'},
            {label: 'M (15%)', value: 'M'},
            {label: 'Q (25%)', value: 'Q'},
            {label: 'H (30%)', value: 'H'},
          ]),
          ...boxFields,
          rotation: rotationField,
        },
      },
      defaultProps: {errorCorrectionLevel: 'M', rotation: 0},
    },
    transformer: {
      type: 'plane',
      propsSchema: {
        keepRatio: true,
        enabledAnchors: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
      },
    },
  }
])
