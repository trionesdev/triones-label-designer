import React, {FC, PropsWithChildren, useEffect} from "react";
import {Group, Rect as KonvaRect} from "react-konva";
import Konva from "konva";
import {useTree} from "../../hooks";

type NodeGroupProps = {
  x?: number
  y?: number
}

/**
 * 画布元素的公共外壳：负责选中与拖拽，并把位置写回 TreeNode。
 * 自定义组件使用它即可获得与内置组件一致的交互。
 */
export const NodeGroup: FC<PropsWithChildren<NodeGroupProps>> = ({x = 0, y = 0, children}) => {
  const node = useTree()

  const operation = node?.operation

  // 拖拽途中被移除时，不残留辅助线
  useEffect(() => () => operation?.clearGuides(), [operation])

  const handleDragMove = (e: Konva.KonvaEventObject<DragEvent>) => {
    if (!node || !operation) return
    operation.dragNodeTo(node, e.target.position(), !e.evt?.altKey)
    // 吸附 / 取整后的值可能与上次渲染相同，此时 React 不会更新，需手动对齐
    e.target.position({x: node.x, y: node.y})
  }

  const handleDragEnd = () => {
    operation?.clearGuides()
    operation?.commit()
  }

  const select = () => node?.selectNode()

  return (
    <Group
      id={node?.id}
      x={x}
      y={y}
      draggable={!!node}
      onMouseDown={select}
      onTouchStart={select}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
    >
      {children}
    </Group>
  )
}

type BoxNodeProps = NodeGroupProps & {
  /** 旋转后的外框宽高（mm） */
  w: number
  h: number
  /** 内容旋转角度，仅支持 0 / 90 / 180 / 270 */
  rotation?: number
  /** 参数为旋转前的内容宽高 */
  children: (w: number, h: number) => React.ReactNode
}

/** 具有矩形外框的元素：内容绘制在外框内，支持 90° 步进旋转 */
export const BoxNode: FC<BoxNodeProps> = ({x, y, w, h, rotation = 0, children}) => {
  const quarter = rotation % 180 !== 0
  const origin = {
    x: rotation === 90 || rotation === 180 ? w : 0,
    y: rotation === 180 || rotation === 270 ? h : 0,
  }
  return (
    <NodeGroup x={x} y={y}>
      {/* 透明底：让空心图形也能整块点选，并固定外框尺寸 */}
      <KonvaRect width={w} height={h} fill="transparent"/>
      <Group x={origin.x} y={origin.y} rotation={rotation}>
        {quarter ? children(h, w) : children(w, h)}
      </Group>
    </NodeGroup>
  )
}
