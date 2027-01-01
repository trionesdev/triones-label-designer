import React, {FC, useMemo, useState} from "react";
import styled from "@emotion/styled";
import {Printer} from "lucide-react";
import {ILdSchema} from "../LdSchema";
import {IDesignerComponents} from "../types";
import {fillTemplate} from "../util/fill-utils";
import {PX_PER_MM} from "../util/unit-utils";
import {createRenderEngine, LabelStage, resolveComponents} from "./LabelStage";
import {LabelRenderError, printLabels} from "./printLabels";

const Container = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
`

const PrintButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background-color: #ffffff;
  color: #1f1f1f;
  font-size: 14px;
  cursor: pointer;

  &:hover:not(:disabled) {
    border-color: #4096ff;
    color: #1677ff;
  }

  &:focus-visible {
    outline: 2px solid #4096ff;
  }

  &:disabled {
    color: #bfbfbf;
    cursor: not-allowed;
  }
`

// 只有一张标签，提示中无需“第 1 张”
const alertError = (error: Error) => window.alert(
  error instanceof LabelRenderError ? error.problems.map(({message}) => message).join('\n') : error.message,
)

type LabelPreviewProps = {
  template: ILdSchema
  /** 用于填充绑定字段的业务数据；不传则显示模板中的默认内容 */
  data?: Record<string, any>
  /** 自定义组件，内置组件无需传入 */
  components?: IDesignerComponents
  /** 显示宽度（像素），高度按比例计算；默认为标称物理尺寸 */
  width?: number
  /** 是否显示打印按钮，默认显示 */
  printable?: boolean
  /** 打印失败时的处理，默认弹出提示 */
  onError?: (error: Error) => void
}

/** 只读预览，带打印按钮，可在业务页面中单独使用 */
export const LabelPreview: FC<LabelPreviewProps> = ({
                                                         template,
                                                         data,
                                                         components: custom,
                                                         width,
                                                         printable = true,
                                                         onError = alertError,
                                                       }) => {
  const [printing, setPrinting] = useState(false)
  const components = resolveComponents(custom)
  const schema = data ? fillTemplate(template, data) : template
  // 按内容比较：调用方每次渲染都传入新对象时，不重复创建
  const key = JSON.stringify(schema)
  const engine = useMemo(() => createRenderEngine(schema, components), [key])
  engine.registerDesignerResources(components)

  const {w, h} = engine.operation.tree.props
  const scale = width ? width / w : PX_PER_MM

  const handlePrint = async () => {
    setPrinting(true)
    try {
      await printLabels({template, dataList: [data ?? {}], components: custom})
    } catch (e) {
      onError(e as Error)
    } finally {
      setPrinting(false)
    }
  }

  const stage = <LabelStage
    engine={engine}
    components={components}
    width={w * scale}
    height={h * scale}
    scale={scale}
  />
  if (!printable) return stage

  return <Container>
    <PrintButton type="button" disabled={printing} onClick={handlePrint}>
      <Printer size={14} aria-hidden/>
      打印
    </PrintButton>
    {stage}
  </Container>
}
