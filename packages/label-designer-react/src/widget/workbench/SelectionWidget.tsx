import React, {FC, useEffect, useRef} from "react";
import {Layer} from "react-konva";
import Konva from "konva";
import {observer} from "@formily/reactive-react";
import {LineTransformer, PlaneTransformer} from "@trionesdev/label-designer-core";
import {useLabelDesigner} from "../../hooks";
import {TreeNode} from "../../model/TreeNode";

const createTransformer = (node: TreeNode, shape: Konva.Node) => {
  switch (node.transformerType) {
    case 'plane':
      return new PlaneTransformer({
        draggable: true,
        ...node.transformerSchema,
        nodes: [shape],
        onResize: (_, {x, y, width, height}) => node.update({x, y, w: width, h: height}),
      })
    case 'line':
      return new LineTransformer({...node.transformerSchema, nodes: [shape]})
  }
}

/** 为选中节点显示变换器，并把变换结果写回模型 */
export const SelectionWidget: FC = observer(() => {
  const engine = useLabelDesigner()!
  const {operation} = engine
  const {selectionNode} = operation
  const layerRef = useRef<Konva.Layer>(null)

  useEffect(() => {
    if (!selectionNode) return
    let cleanup: (() => void) | undefined

    const attach = () => {
      const shape = engine.contentLayer?.findOne(`#${selectionNode.id}`)
      if (!shape) return false
      const transformer = createTransformer(selectionNode, shape)
      if (!transformer) return true

      // 直线由变换器直接修改图形，这里读回端点
      const syncLine = () => {
        const line = (shape as Konva.Group).findOne<Konva.Line>('Line')
        if (!line) return
        const [, , endX, endY] = line.points()
        selectionNode.update({x: shape.x(), y: shape.y(), endX, endY})
      }
      const isLine = selectionNode.transformerType === 'line'
      if (isLine) shape.on('transform.selection', syncLine)
      shape.on('transformend.selection', () => operation.commit())

      // 内容图层每次重绘后重新贴合，平移、缩放、属性修改等都会经过这里
      const contentLayer = shape.getLayer()
      contentLayer?.on('draw.selection', () => transformer.forceUpdate())

      layerRef.current?.add(transformer)
      cleanup = () => {
        shape.off('.selection')
        contentLayer?.off('.selection')
        transformer.destroy()
      }
      return true
    }

    // 新增节点的图形可能在下一帧才渲染完成
    const frame = attach() ? undefined : requestAnimationFrame(attach)
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      cleanup?.()
      const container = layerRef.current?.getStage()?.container()
      if (container) container.style.cursor = 'default'
    }
  }, [engine, operation, selectionNode])

  return <Layer ref={layerRef}/>
})
