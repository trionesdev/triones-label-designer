import React, {useState} from "react";
import {LdFC} from "../../types";
import {Rect, Group, Line as KonvaLine} from "react-konva";
import Konva from "konva";

export const DashedLineSchema = {
  type: 'dashed-line',
  title: '虚线',
  properties: {
    dash: {
      type: 'array',
      title: '虚线样式',
      default: [6, 4]
    },
    strokeWidth: {
      type: 'number',
      title: '线宽',
      default: 1
    },
  }
}

type DashedLineProps = {
  id?: string
  startX?: number, startY?: number, endX?: number, endY?: number,
  dash?: number[]
  strokeWidth?: number
}

const ANCHOR_SIZE = 10
const ANCHOR_HALF = ANCHOR_SIZE / 2
const ANCHOR_HIT_SIZE = 12
const BG_PADDING = 0

const getAnchorCenter = (anchor: Konva.Node, group: Konva.Node) => ({
  x: group.x() + anchor.x() + ANCHOR_HALF,
  y: group.y() + anchor.y() + ANCHOR_HALF,
})

const setAnchorAtCenter = (anchor: Konva.Node, centerX: number, centerY: number) => {
  anchor.position({x: centerX - ANCHOR_HALF, y: centerY - ANCHOR_HALF})
}

export const Line: LdFC<DashedLineProps> = ({
                                              id,
                                              startX = 0,
                                              startY = 0,
                                              endX = 100,
                                              endY = 100,
                                              dash = [6, 4],
                                              strokeWidth = 1,
                                            }) => {
  const [points, setPoints] = useState([startX, startY, endX, endY])
  const [selected, setSelected] = useState(false)

  const [x1, y1, x2, y2] = points
  const relX = x2 - x1
  const relY = y2 - y1
  const bgX = Math.min(0, relX) - BG_PADDING
  const bgY = Math.min(0, relY) - BG_PADDING
  const bgWidth = Math.abs(relX) + BG_PADDING * 2
  const bgHeight = Math.abs(relY) + BG_PADDING * 2

  const handleGroupDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    const group = e.target
    const gx = group.x()
    const gy = group.y()
    console.log(group)
    setPoints([gx, gy, gx + relX, gy + relY])
  }

  const handleStartAnchorDragMove = (e: Konva.KonvaEventObject<DragEvent>) => {
    e.cancelBubble = true
    const anchor = e.target
    const group = anchor.getParent()
    if (!group) return

    const absEndX = points[2]
    const absEndY = points[3]
    const {x: newStartX, y: newStartY} = getAnchorCenter(anchor, group)

    setAnchorAtCenter(anchor, 0, 0)
    group.position({x: newStartX, y: newStartY})
    setPoints([newStartX, newStartY, absEndX, absEndY])
  }

  const handleEndAnchorDragMove = (e: Konva.KonvaEventObject<DragEvent>) => {
    e.cancelBubble = true
    const anchor = e.target
    const group = anchor.getParent()
    if (!group) return

    const startX = group.x()
    const startY = group.y()
    const {x: endX, y: endY} = getAnchorCenter(anchor, group)
    const relEndX = endX - startX
    const relEndY = endY - startY

    setAnchorAtCenter(anchor, relEndX, relEndY)
    setPoints([startX, startY, endX, endY])
  }

  const stopBubble = (e: Konva.KonvaEventObject<Event>) => {
    e.cancelBubble = true
  }

  const setStageCursor = (e: Konva.KonvaEventObject<MouseEvent>, cursor: string) => {
    const container = e.target.getStage()?.container() as { style: { cursor: string } } | undefined
    if (container) container.style.cursor = cursor
  }

  const handleAnchorMouseEnter = (e: Konva.KonvaEventObject<MouseEvent>) => {
    setStageCursor(e, 'crosshair')
  }

  const handleAnchorMouseLeave = (e: Konva.KonvaEventObject<MouseEvent>) => {
    setStageCursor(e, 'default')
  }

  return (
    <Group
      x={x1}
      y={y1}
      draggable
      onDragEnd={handleGroupDragEnd}
    >
      <KonvaLine
        points={[0, 0, relX, relY]}
        stroke="black"
        strokeWidth={strokeWidth}
        dash={dash}
        hitStrokeWidth={10}
        onClick={() => {
          setSelected(true)
        }}
      />
      {selected && <>
        <KonvaLine
          points={[0, 0, relX, relY]}
          stroke="#80D0FF"
          strokeWidth={2}
          hitStrokeWidth={10}
        />
        <Rect
          x={0 - ANCHOR_HALF}
          y={0 - ANCHOR_HALF}
          width={ANCHOR_SIZE}
          height={ANCHOR_SIZE}
          fill="white"
          stroke="#80D0FF"
          strokeWidth={2}
          hitStrokeWidth={ANCHOR_HIT_SIZE}
          draggable
          onMouseEnter={handleAnchorMouseEnter}
          onMouseLeave={handleAnchorMouseLeave}
          onMouseDown={stopBubble}
          onDragStart={stopBubble}
          onDragMove={handleStartAnchorDragMove}
          onDragEnd={stopBubble}
        />
        <Rect
          x={relX - ANCHOR_HALF}
          y={relY - ANCHOR_HALF}
          width={ANCHOR_SIZE}
          height={ANCHOR_SIZE}
          fill="white"
          stroke="#80D0FF"
          strokeWidth={2}
          hitStrokeWidth={ANCHOR_HIT_SIZE}
          draggable
          onMouseEnter={handleAnchorMouseEnter}
          onMouseLeave={handleAnchorMouseLeave}
          onMouseDown={stopBubble}
          onDragStart={stopBubble}
          onDragMove={handleEndAnchorDragMove}
          onDragEnd={stopBubble}
        />
      </>}
    </Group>
  )
}
