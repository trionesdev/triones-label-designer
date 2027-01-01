import React, {FC, PropsWithChildren, useCallback, useEffect, useRef} from "react";
import styled from "@emotion/styled";
import {Layer, Stage} from "react-konva";
import Konva from "konva";
import {observer} from "@formily/reactive-react";
import {Rule} from "./Rule";
import {SelectionWidget} from "./SelectionWidget";
import {GuideWidget} from "./GuideWidget";
import {TreeNodeWidget} from "../TreeNodeWidget";
import {useLabelDesigner} from "../../hooks";
import {useDragDropMonitor, useDroppable} from "@dnd-kit/react";
import {TreeNode} from "../../model/TreeNode";

const Widget = styled.div`
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;
  outline: none;

  /* 避免 Stage 的固定尺寸撑开容器，导致窗口缩小时无法跟随 */
  .konvajs-content {
    position: absolute !important;
  }
`

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}
/** 方向键移动步长（mm） */
const NUDGE = 0.5
const NUDGE_LARGE = 5

const isInsideTreeNode = (target: Konva.Node, treeNodes: Map<string, TreeNode>) => {
  let current: Konva.Node | null = target
  while (current) {
    if (treeNodes.has(current.id())) return true
    current = current.getParent()
  }
  return false
}

export const ViewportWidget: FC<PropsWithChildren> = observer(({children}) => {
  const widgetRef = useRef<HTMLDivElement>(null)
  const contentLayerRef = useRef<Konva.Layer>(null)
  const engine = useLabelDesigner()!
  const {operation, viewport} = engine
  const {width, height, scale, x, y} = viewport

  useDroppable({
    id: 'viewport',
    element: widgetRef,
  });

  useDragDropMonitor({
    onDragEnd(event) {
      if (event.canceled) return
      if (event.operation.target?.id !== 'viewport') return
      const node = event.operation.source?.data?.source?.node as TreeNode | undefined
      const rect = widgetRef.current?.getBoundingClientRect()
      if (!node || !rect) return

      const position = event.operation.position.current
      const nativeEvent = event.nativeEvent as PointerEvent | MouseEvent | undefined
      const clientX = nativeEvent && 'clientX' in nativeEvent ? nativeEvent.clientX : position.x
      const clientY = nativeEvent && 'clientY' in nativeEvent ? nativeEvent.clientY : position.y

      operation.addNode(node, viewport.toLabel({x: clientX - rect.left, y: clientY - rect.top}))
      widgetRef.current?.focus({preventScroll: true})
    },
  })

  useEffect(() => {
    const el = widgetRef.current
    if (!el) return

    const updateSize = () => {
      const isFirst = viewport.width === 0
      viewport.resize(el.clientWidth, el.clientHeight)
      if (isFirst) engine.fitViewport()
    }

    updateSize()
    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(el)
    return () => resizeObserver.disconnect()
  }, [engine, viewport])

  // React 的 onWheel 是 passive 监听，无法阻止浏览器缩放页面
  useEffect(() => {
    const el = widgetRef.current
    if (!el) return
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect()
        viewport.zoomTo(viewport.scale * Math.exp(-e.deltaY * 0.002), {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        })
      } else if (e.shiftKey && !e.deltaX) {
        viewport.pan(-e.deltaY, 0)
      } else {
        viewport.pan(-e.deltaX, -e.deltaY)
      }
    }
    el.addEventListener('wheel', handleWheel, {passive: false})
    return () => el.removeEventListener('wheel', handleWheel)
  }, [viewport])

  const setContentLayer = useCallback((layer: Konva.Layer | null) => {
    contentLayerRef.current = layer
    engine.contentLayer = layer
  }, [engine])

  const handleStagePointerDown = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    widgetRef.current?.focus({preventScroll: true})
    const onContent = e.target === e.target.getStage() || e.target.getLayer() === contentLayerRef.current
    if (onContent && !isInsideTreeNode(e.target, engine.treeNodes)) {
      operation.clearSelectionNode()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const key = e.key.toLowerCase()
    const arrow = ARROWS[e.key]
    let handled = true

    if (e.ctrlKey || e.metaKey) {
      if (key === 'z' && !e.shiftKey) operation.undo()
      else if (key === 'y' || key === 'z') operation.redo()
      else if (key === 'c') operation.copyNode()
      else if (key === 'v') operation.pasteNode()
      else if (key === 'd') operation.duplicateNode()
      else handled = false
    } else if (key === 'delete' || key === 'backspace') {
      operation.removeNode()
    } else if (key === 'escape') {
      operation.clearSelectionNode()
    } else if (arrow && operation.selectionNode) {
      const step = e.shiftKey ? NUDGE_LARGE : NUDGE
      operation.moveNodeBy(arrow[0] * step, arrow[1] * step)
    } else {
      handled = false
    }

    if (handled) e.preventDefault()
  }

  return <Widget ref={widgetRef} tabIndex={0} aria-label="标签画布" onKeyDown={handleKeyDown}>
    {width > 0 && height > 0 && (
      <Stage
        width={width}
        height={height}
        onMouseDown={handleStagePointerDown}
        onTouchStart={handleStagePointerDown}
      >
        <Layer ref={setContentLayer} x={x} y={y} scaleX={scale} scaleY={scale}>
          <ContentWidget/>
        </Layer>
        <SelectionWidget/>
        <GuideWidget/>
        <Rule width={width} height={height} scale={scale} x={x} y={y}/>
      </Stage>
    )}
    {children}
  </Widget>
})

const ContentWidget: FC = observer(() => {
  const engine = useLabelDesigner()!
  return <TreeNodeWidget treeNode={engine.operation.tree}/>
})
