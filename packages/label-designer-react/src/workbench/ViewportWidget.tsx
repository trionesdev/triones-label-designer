import React, {FC, PropsWithChildren, useCallback, useEffect, useMemo, useRef, useState} from "react";
import styled from "@emotion/styled";
import {Layer, Stage} from "react-konva";
import Konva from "konva";
import {observer} from "@formily/reactive-react";
import {Rule} from "./Rule";
import {TreeNodeWidget} from "../TreeNodeWidget";
import {useLabelDesigner} from "../hooks";
import {useDragDropMonitor, useDroppable} from "@dnd-kit/react";
import {RectTransformer} from "@trionesdev/label-designer-core";
// import {
//   LineTransformer,
//   LineTransformerHandle,
//   RectTransformer,
//   RectTransformerHandle,
// } from "../transformer";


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
  const tree = useLabelDesigner()!.tree
  const selectedNode = useLabelDesigner()!.selectedNode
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
      node.x = x + offset.x
      node.y = y + offset.y
      tree.addChild(node)
      console.log("tree", tree)
    },
  })

  // const rectTransformerRef = useRef<RectTransformerHandle>(null)
  // const lineTransformerRef = useRef<LineTransformerHandle>(null)

  const treeNodeIds = useMemo(
    () => new Set(engine?.treeNodes.keys() ?? []),
    [engine?.treeNodes, tree.children],
  )

  const activeNodeMeta = useMemo(() => {
    if (selectedNode) {
      return selectedNode
    }
    if (hoveredNodeId) {
      return engine?.treeNodes.get(hoveredNodeId)
    }
    return undefined
  }, [selectedNode, hoveredNodeId, engine?.treeNodes])

  const isLine = activeNodeMeta?.componentName === 'Line'

  const selectComp = useMemo(() => {
    if (selectedNode) {
      return componentsLayerRef.current?.findOne(`#${selectedNode.id}`) ?? null
    }
    return null
  }, [selectedNode])

  const hoverComp = useMemo(() => {
    if (!hoveredNodeId || hoveredNodeId === selectedNode?.id) return null
    return componentsLayerRef.current?.findOne(`#${hoveredNodeId}`) ?? null
  }, [hoveredNodeId, selectedNode?.id])

  const activeComp = selectComp ?? hoverComp
  const showAnchors = selectComp != null

  const lineOrientation = useMemo(() => {
    const props = activeNodeMeta?.schema?.['component-props'] as
      | { orientation?: 'horizontal' | 'vertical' }
      | undefined
    return props?.orientation
  }, [activeNodeMeta])

  useEffect(() => {
    // const rectTr = rectTransformerRef.current
    // const lineTr = lineTransformerRef.current
    //
    // if (isLine) {
    //   rectTr?.nodes([])
    //   if (activeComp) {
    //     lineTr?.nodes([activeComp])
    //   } else {
    //     lineTr?.nodes([])
    //   }
    //   lineTr?.getLayer()?.batchDraw()
    // } else {
    //   lineTr?.nodes([])
    //   if (activeComp) {
    //     rectTr?.nodes([activeComp])
    //   } else {
    //     rectTr?.nodes([])
    //   }
    //   rectTr?.getLayer()?.batchDraw()
    // }
    if (activeComp) {
      const tr = new RectTransformer({
        keepRatio: true,
        ignoreStroke: true,
        nodes: [activeComp!],
      });
      transformerLayerRef.current?.add(tr);
    }

  }, [activeComp, isLine])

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
      engine?.setSelectedNode(undefined)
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
          console.log('layer drag move', e)
          console.log('layer drag move', e.target.x())
          // setOffset({x: offset.x - e.target.x(), y: offset.y - e.target.y()})
        }}
      >
        <Layer ref={componentsLayerRef} offsetX={offset.x} offsetY={offset.y}>
          <TreeNodeWidget treeNode={tree}/>
        </Layer>
        <Layer ref={transformerLayerRef}>
          {/*<RectTransformer*/}
          {/*  ref={rectTransformerRef}*/}
          {/*  rotateEnabled={false}*/}
          {/*  visible={!isLine && activeComp != null}*/}
          {/*  anchorsEnabled={showAnchors}*/}
          {/*  ignoreStroke={ true}*/}
          {/*/>*/}
          {/*<LineTransformer*/}
          {/*  ref={lineTransformerRef}*/}
          {/*  orientation={lineOrientation}*/}
          {/*  visible={isLine && activeComp != null}*/}
          {/*  anchorsEnabled={showAnchors}*/}
          {/*/>*/}
        </Layer>
        <Rule width={size.width} height={size.height} offsetX={offset.x} offsetY={offset.y}/>
      </Stage>
    )}
  </Widget>
})
