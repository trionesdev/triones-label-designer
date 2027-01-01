import React, {Component, FC, PropsWithChildren, useCallback, useLayoutEffect} from "react";
import {Layer, Stage} from "react-konva";
import Konva from "konva";
import {LabelDesignerContext} from "../context/LabelDesignerContext";
import {WorkbenchContext} from "../context/WorkbenchContext";
import {LabelDesignerEngine} from "../model/LabelDesignerEngine";
import {TreeNodeWidget} from "../widget/TreeNodeWidget";
import {IDesignerComponents} from "../types";
import {ILdSchema} from "../LdSchema";
import {Barcode, Circle, Image, Label, Line, QrCode, Rect, Text} from "../resources";

/** 独立渲染时默认可用的组件；传入的 components 会与其合并 */
const BUILT_IN: IDesignerComponents = {Label, Text, Rect, Circle, Line, QrCode, Barcode, Image}

export const resolveComponents = (components?: IDesignerComponents): IDesignerComponents =>
  ({...BUILT_IN, ...components})

export const createRenderEngine = (schema: ILdSchema, components: IDesignerComponents) => {
  const engine = new LabelDesignerEngine()
  engine.registerDesignerResources(components)
  engine.operation.load(schema)
  return engine
}

/** 捕获组件渲染异常，避免独立渲染一直等待 */
class RenderBoundary extends Component<PropsWithChildren<{ onError: (error: Error) => void }>> {
  state = {failed: false}

  static getDerivedStateFromError() {
    return {failed: true}
  }

  componentDidCatch(error: Error) {
    this.props.onError(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

const Ready: FC<{ onReady: () => void }> = ({onReady}) => {
  useLayoutEffect(onReady, [])
  return null
}

type LabelStageProps = {
  engine: LabelDesignerEngine
  components: IDesignerComponents
  width: number
  height: number
  /** 每毫米像素数 */
  scale: number
  /** 内容首次渲染完成（图片可能仍在加载） */
  onReady?: () => void
  onError?: (error: Error) => void
}

/** 只读的标签画布，不含选中、拖拽等交互 */
export const LabelStage: FC<LabelStageProps> = ({engine, components, width, height, scale, onReady, onError}) => {
  const setLayer = useCallback((layer: Konva.Layer | null) => {
    engine.contentLayer = layer
  }, [engine])
  const content = <>
    <TreeNodeWidget treeNode={engine.operation.tree}/>
    {onReady && <Ready onReady={onReady}/>}
  </>

  return <LabelDesignerContext.Provider value={engine}>
    <WorkbenchContext.Provider value={{components}}>
      <Stage width={width} height={height} listening={false}>
        <Layer ref={setLayer} scaleX={scale} scaleY={scale}>
          {onError ? <RenderBoundary onError={onError}>{content}</RenderBoundary> : content}
        </Layer>
      </Stage>
    </WorkbenchContext.Provider>
  </LabelDesignerContext.Provider>
}
