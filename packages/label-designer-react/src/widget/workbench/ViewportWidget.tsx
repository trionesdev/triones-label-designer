import React, {FC, PropsWithChildren, useCallback, useEffect, useMemo, useRef, useState} from "react";
import styled from "@emotion/styled";
import {Layer, Stage} from "react-konva";
import Konva from "konva";
import {observer} from "@formily/reactive-react";
import {Rule} from "./Rule";
import {TreeNodeWidget} from "../TreeNodeWidget";
import {useLabelDesigner, useOperation} from "../../hooks";
import {useDragDropMonitor, useDroppable} from "@dnd-kit/react";
import {LineTransformer, PlaneTransformer} from "@trionesdev/label-designer-core";

const Widget = styled.div`
  flex: 1;
  overflow: hidden;
  height: 100%;
`

const findTreeNodeShape = (target: Konva.Node, stage: Konva.Stage, treeNodeIds: Set<string>) => {
  let current: Konva.Node | null = target
  while (current && current !== stage) {
    const id = current.id()
    if (id && treeNodeIds.has(id)) {
      return current
    }
    current = current.getParent()
  }
  return null
}

export const ViewportWidget: FC<PropsWithChildren> = observer(({children}) => {
  const widgetRef = useRef<HTMLDivElement>(null)
  const componentsLayerRef = useRef<Konva.Layer>(null)
  const transformerLayerRef = useRef<Konva.Layer>(null)
  const engine = useLabelDesigner()
  const operation = useOperation()
  const {tree, selectionNode} = operation!
  const [offset, setOffset] = useState({x: -200, y: -200})
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)

  useDroppable({
    id: 'viewport',
    element: widgetRef,
  });
  const [size, setSize] = useState({width: 0, height: 0})

  useDragDropMonitor({
    onDragEnd(event) {
      if (event.canceled) return
      if (event.operation.target?.id !== 'viewport') return

      const position = event.operation.position.current
      const nativeEvent = event.nativeEvent as PointerEvent | MouseEvent | undefined
      const rect = widgetRef.current?.getBoundingClientRect()

      const clientX = nativeEvent && 'clientX' in nativeEvent ? nativeEvent.clientX : position.x
      const clientY = nativeEvent && 'clientY' in nativeEvent ? nativeEvent.clientY : position.y

      const x = rect ? clientX - rect.left : clientX
      const y = rect ? clientY - rect.top : clientY

      console.log('drop coordinates', {
        x,
        y,
        client: {x: clientX, y: clientY},
        position,
      })
      console.log('source', event)
      console.log('source', event.operation.source?.data?.source?.node)
      const node = event.operation.source?.data?.source?.node
      tree.addChild(node, {x: x + offset.x, y: y + offset.y, operation})
      console.log("tree", tree)
    },
  })


  const treeNodeIds = useMemo(
    () => new Set(engine?.treeNodes.keys() ?? []),
    [engine?.treeNodes, tree.children],
  )


  useEffect(() => {
    console.log('viewport selectionNode', selectionNode)
    transformerLayerRef.current?.removeChildren()
    if (selectionNode) {
      const selectionComp = componentsLayerRef.current?.findOne(`#${selectionNode.id}`) ?? null
      if (selectionComp) {
        let tr = null
        switch (selectionNode.transformerType) {
          case 'plane':
            tr = new PlaneTransformer({
              id: selectionNode.id,
              keepRatio: true,
              ignoreStroke: true,
              draggable: true,
              nodes: [selectionComp!],
            });
            break;
          case 'line':
            tr = new LineTransformer({
              id: selectionNode.id,
              ignoreStroke: true,
              draggable: true,
              nodes: [selectionComp!],
            });
            break;
          default:
        }

        console.log('tr', tr)
        if (tr) {
          transformerLayerRef.current?.add(tr);
        }
      }
    }

  }, [selectionNode])

  useEffect(() => {
    const el = widgetRef.current
    if (!el) return

    const updateSize = () => {
      setSize({width: el.clientWidth, height: el.clientHeight})
    }

    updateSize()
    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(el)
    return () => resizeObserver.disconnect()
  }, [])

  const handleStageMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage()
    if (!stage) return

    if (e.target === stage) {
      setHoveredNodeId(null)
      return
    }

    const shape = findTreeNodeShape(e.target, stage, treeNodeIds)
    setHoveredNodeId(shape?.id() || null)
  }, [treeNodeIds])

  const handleStageMouseLeave = useCallback(() => {
    setHoveredNodeId(null)
  }, [])

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {
      operation?.clearSelectionNode()
    }
  }

  return <Widget ref={widgetRef}>
    {size.width > 0 && size.height > 0 && (
      <Stage
        width={size.width}
        height={size.height}
        onMouseDown={handleStageMouseDown}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        onDragMove={(e) => {
          // console.log('layer drag move', e)
          // console.log('layer drag move', e.target.x())
          // setOffset({x: offset.x - e.target.x(), y: offset.y - e.target.y()})
        }}
      >
        <Layer ref={componentsLayerRef} offsetX={offset.x} offsetY={offset.y}>
          <TreeNodeWidget treeNode={tree}/>
        </Layer>
        <Layer ref={transformerLayerRef}>
        </Layer>
        <Rule width={size.width} height={size.height} offsetX={offset.x} offsetY={offset.y}/>
      </Stage>
    )}
  </Widget>
})
