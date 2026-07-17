import React, {useRef, useState} from "react";
import {LdFC} from "../../types";
import {Group, Line as KonvaLine} from "react-konva";
import Konva from "konva";
import {DesignerCore} from "../../externals";
import createResource = DesignerCore.createResource;
import {useTree} from "../../hooks";

type LineProps = {
  startX?: number
  startY?: number
  endX?: number
  endY?: number
  /** 强制水平 / 垂直；不传则可自由拖拽 */
  orientation?: "horizontal" | "vertical"
  dash?: number[]
  strokeWidth?: number
}

export const Line: LdFC<LineProps> = ({
  startX = 0,
  startY = 0,
  endX = 100,
  endY = 100,
  orientation,
  dash = [6, 4],
  strokeWidth = 1,
}) => {
  const tree = useTree()
  const groupRef = useRef<Konva.Group>(null)
  const lineRef = useRef<Konva.Line>(null)

  const initialEndX = orientation === "vertical" ? startX : endX
  const initialEndY = orientation === "horizontal" ? startY : endY

  const [points, setPoints] = useState([startX, startY, initialEndX, initialEndY])

  const [x1, y1, x2, y2] = points
  const relX = x2 - x1
  const relY = y2 - y1

  const syncPointsFromNode = () => {
    const group = groupRef.current
    const line = lineRef.current
    if (!group || !line) return

    const pts = line.points()
    if (pts.length < 4) return

    const gx = group.x()
    const gy = group.y()
    setPoints([gx + pts[0], gy + pts[1], gx + pts[2], gy + pts[3]])
  }

  const handleGroupDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    const group = e.target
    const gx = group.x()
    const gy = group.y()
    setPoints([gx, gy, gx + relX, gy + relY])
  }

  return (
    <Group
      id={tree?.id}
      ref={groupRef}
      x={x1}
      y={y1}
      draggable
      onClick={() => {
        tree?.selectNode()
      }}
      onDragEnd={handleGroupDragEnd}
      onTransform={syncPointsFromNode}
      onTransformEnd={syncPointsFromNode}
    >
      <KonvaLine
        ref={lineRef}
        points={[0, 0, relX, relY]}
        stroke="black"
        strokeWidth={strokeWidth}
        dash={dash}
        hitStrokeWidth={10}
      />
    </Group>
  )
}

Line.Resource = createResource([
  {
    name: 'Line',
    title: '直线',
    icon: "LineIcon",
    schema: {
      'component-name': 'Line',
      'component-props': {
        startX: 0,
        startY: 0,
        endX: 100,
        endY: 100
      }
    },
    transformer: {
      type: 'line',
      propsSchema: {},
    },
  }
])
