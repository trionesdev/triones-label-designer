import {LdFC} from "../../types";
import {Rect as KonvaRect} from "react-konva";
import React from "react";
import {DesignerCore} from "../../externals";
import {BoxNode, boxFields, mmField, switchField} from "../common";

type RectProps = {
  x?: number,
  y?: number,
  w?: number,
  h?: number
  /** 边框宽度（mm），0 表示无边框 */
  strokeWidth?: number
  /** 圆角（mm） */
  cornerRadius?: number
  /** 是否填充为黑色 */
  filled?: boolean
}

export const Rect: LdFC<RectProps> = ({
                                        x, y,
                                        w = 20, h = 20,
                                        strokeWidth = 0.3,
                                        cornerRadius = 0,
                                        filled = false
                                      }) => {
  // 描边向内绘制，使外框尺寸等于 w × h
  const stroke = Math.min(strokeWidth, w, h)
  return (
    <BoxNode x={x} y={y} w={w} h={h}>
      {(width, height) => <KonvaRect
        x={stroke / 2}
        y={stroke / 2}
        width={width - stroke}
        height={height - stroke}
        cornerRadius={cornerRadius}
        stroke="black"
        strokeWidth={stroke}
        strokeEnabled={stroke > 0}
        fill={filled ? 'black' : undefined}
      />}
    </BoxNode>
  )
}
Rect.Resource = DesignerCore.createResource([
  {
    name: 'Rect',
    title: '矩形',
    icon: 'RectIcon',
    schema: {
      'component-name': 'Rect',
      'component-props': {
        w: 20,
        h: 20
      }
    },
    designerProps: {
      propsSchema: {
        type: 'object',
        properties: {
          ...boxFields,
          strokeWidth: mmField('边框宽度', {min: 0, step: 0.1}),
          cornerRadius: mmField('圆角', {min: 0}),
          filled: switchField('填充黑色'),
        },
      },
      defaultProps: {strokeWidth: 0.3, cornerRadius: 0, filled: false},
    },
    transformer: {
      type: 'plane',
      propsSchema: {},
    },
  }
])
