import React from "react";
import {LdFC} from "../../types";
import {Line as KonvaLine} from "react-konva";
import {DesignerCore} from "../../externals";
import {mmField, NodeGroup, positionFields, switchField} from "../common";

type LineProps = {
  /** 起点坐标（mm） */
  x?: number
  y?: number
  /** 终点相对起点的偏移（mm） */
  endX?: number
  endY?: number
  strokeWidth?: number
  /** 是否为虚线 */
  dashed?: boolean
}

export const Line: LdFC<LineProps> = ({x, y, endX = 30, endY = 0, strokeWidth = 0.3, dashed = false}) => {
  return (
    <NodeGroup x={x} y={y}>
      <KonvaLine
        points={[0, 0, endX, endY]}
        stroke="black"
        strokeWidth={strokeWidth}
        dash={[1.5, 1]}
        dashEnabled={dashed}
        hitStrokeWidth={Math.max(2, strokeWidth)}
      />
    </NodeGroup>
  )
}

Line.Resource = DesignerCore.createResource([
  {
    name: 'Line',
    title: '直线',
    icon: "LineIcon",
    schema: {
      'component-name': 'Line',
      'component-props': {
        endX: 30,
        endY: 0
      }
    },
    designerProps: {
      propsSchema: {
        type: 'object',
        properties: {
          ...positionFields,
          endX: mmField('水平跨度'),
          endY: mmField('垂直跨度'),
          strokeWidth: mmField('线宽', {min: 0.1, step: 0.1}),
          dashed: switchField('虚线'),
        },
      },
      defaultProps: {strokeWidth: 0.3, dashed: false},
    },
    transformer: {
      type: 'line',
      propsSchema: {},
    },
  }
])
