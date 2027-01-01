import {LdFC} from "../../types";
import {Shape} from "react-konva";
import React, {useMemo} from "react";
import {encodeBarcodeBars} from "./encodeBarcodeBars";
import {DesignerCore} from "../../externals";
import {
  BoxNode,
  boxFields,
  inputField,
  InvalidContent,
  MmText,
  numberField,
  rotationField,
  selectField,
  switchField
} from "../common";
import {MM_PER_PT} from "../../util/unit-utils";

type BarcodeProps = {
  x?: number
  y?: number
  w?: number
  h?: number
  rotation?: number
  value?: string
  format?: string
  /** 是否在条码下方显示文本 */
  displayValue?: boolean
  /** 文本字号，单位 pt */
  fontSize?: number
}

const FORMATS = [
  {label: 'CODE128', value: 'CODE128'},
  {label: 'CODE39', value: 'CODE39'},
  {label: 'EAN-13', value: 'EAN13'},
  {label: 'EAN-8', value: 'EAN8'},
  {label: 'UPC-A', value: 'UPC'},
  {label: 'ITF-14', value: 'ITF14'},
  {label: 'Codabar', value: 'codabar'},
]

export const Barcode: LdFC<BarcodeProps> = ({
                                              x, y,
                                              w = 50,
                                              h = 15,
                                              rotation,
                                              value = '1234567890',
                                              format = 'CODE128',
                                              displayValue = true,
                                              fontSize = 8,
                                            }) => {
  const barcode = useMemo(() => {
    try {
      return encodeBarcodeBars(value, format)
    } catch {
      return undefined
    }
  }, [value, format])

  return (
    <BoxNode x={x} y={y} w={w} h={h} rotation={rotation}>
      {(width, height) => {
        if (!barcode?.moduleCount) {
          return <InvalidContent w={width} h={height} message={value ? `内容不符合 ${format} 格式` : '请输入条码内容'}/>
        }
        const textHeight = displayValue ? Math.min(height, fontSize * MM_PER_PT * 1.3) : 0
        const barHeight = height - textHeight
        return <>
          <Shape
            width={width}
            height={barHeight}
            fill="black"
            // 所有竖条放进同一路径一次填充，避免逐个绘制
            sceneFunc={(context, shape) => {
              const module = width / barcode.moduleCount
              context.beginPath()
              barcode.bars.forEach((bar) => {
                context.rect(bar.x * module, 0, bar.width * module, barHeight)
              })
              context.fillStrokeShape(shape)
            }}
          />
          {textHeight > 0 && <MmText
            y={barHeight}
            text={barcode.text}
            fontSize={fontSize}
            fontFamily="Arial"
            w={width}
            h={textHeight}
            align="center"
            verticalAlign="bottom"
            wrap="none"
          />}
        </>
      }}
    </BoxNode>
  )
}
Barcode.Resource = DesignerCore.createResource([
  {
    name: 'Barcode',
    title: '条形码',
    icon: 'BarcodeIcon',
    rotatable: true,
    schema: {
      "component-name": "Barcode",
      "component-props": {
        w: 50,
        h: 15,
        value: '1234567890',
      }
    },
    designerProps: {
      valueSchema: {
        type: 'object',
        properties: {
          value: inputField('条形码内容'),
        },
      },
      propsSchema: {
        type: 'object',
        properties: {
          format: selectField('编码格式', FORMATS),
          displayValue: switchField('显示文本'),
          fontSize: numberField('文本字号 (pt)', {min: 1, step: 0.5}),
          ...boxFields,
          rotation: rotationField,
        },
      },
      defaultProps: {format: 'CODE128', displayValue: true, fontSize: 8, rotation: 0},
    },
    transformer: {
      type: 'plane',
      propsSchema: {},
    },
  }
])
