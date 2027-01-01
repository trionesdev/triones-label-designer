import {LdFC} from "../../types";
import React from "react";
import {Ellipse} from "react-konva";
import {DesignerCore} from "../../externals";
import {BoxNode, boxFields, mmField, switchField} from "../common";

type CircleProps = {
  x?: number;
  y?: number;
  /** 外框宽高（mm），不相等时为椭圆 */
  w?: number;
  h?: number;
  strokeWidth?: number
  filled?: boolean
}

export const Circle: LdFC<CircleProps> = ({x, y, w = 20, h = 20, strokeWidth = 0.3, filled = false}) => {
  const stroke = Math.min(strokeWidth, w, h)
  return (
    <BoxNode x={x} y={y} w={w} h={h}>
      {(width, height) => <Ellipse
        x={width / 2}
        y={height / 2}
        radiusX={(width - stroke) / 2}
        radiusY={(height - stroke) / 2}
        stroke="black"
        strokeWidth={stroke}
        strokeEnabled={stroke > 0}
        fill={filled ? 'black' : undefined}
      />}
    </BoxNode>
  )
}
Circle.Resource = DesignerCore.createResource([
  {
    name: 'Circle',
    title: '圆形',
    icon: 'CircleIcon',
    schema: {
      'component-name': 'Circle',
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
          filled: switchField('填充黑色'),
        },
      },
      defaultProps: {strokeWidth: 0.3, filled: false},
    },
    transformer: {
      type: 'plane',
      // 拖拽四角时保持比例，拖拽边中点可拉成椭圆
      propsSchema: {keepRatio: true},
    },
  }
])
