import React from "react";
import {createRoot} from "react-dom/client";
import {ILdSchema} from "../LdSchema";
import {IDesignerComponents} from "../types";
import {printImages} from "../model/printImages";
import {fillTemplate} from "../util/fill-utils";
import {createRenderEngine, LabelStage, resolveComponents} from "./LabelStage";

export type RenderLabelsOptions = {
  template: ILdSchema
  /** 业务数据，每个对象生成一张标签 */
  dataList: Record<string, any>[]
  /** 自定义组件，内置组件无需传入 */
  components?: IDesignerComponents
  /** 输出分辨率，默认 600 */
  dpi?: number
  /** 单张标签等待图片加载的最长时间（毫秒），默认 30000 */
  timeout?: number
}

export type LabelProblem = {
  /** 在 dataList 中的下标 */
  index: number
  message: string
}

/** 存在无法正确输出的标签，problems 列出全部问题 */
export class LabelRenderError extends Error {
  problems: LabelProblem[]

  constructor(problems: LabelProblem[]) {
    super(problems.map(({index, message}) => `第 ${index + 1} 张：${message}`).join('\n'))
    this.name = 'LabelRenderError'
    this.problems = problems
  }
}

const renderLabel = async (
  schema: ILdSchema,
  components: IDesignerComponents,
  dpi: number,
  timeout: number,
): Promise<{ image?: string, problems: string[] }> => {
  const engine = createRenderEngine(schema, components)
  const root = createRoot(document.createElement('div'))
  try {
    await new Promise<void>((resolve, reject) => {
      // 导出时按 dpi 重新绘制，这里的画布只用于生成图形，尺寸无关紧要
      root.render(<LabelStage
        engine={engine}
        components={components}
        width={1}
        height={1}
        scale={1}
        onReady={resolve}
        onError={reject}
      />)
    })
    await engine.renderStatus.whenLoaded(timeout)
    const problems = engine.renderStatus.getProblems()
    return problems.length > 0 ? {problems} : {image: engine.toDataURL({dpi}), problems}
  } catch (e) {
    return {problems: [e instanceof Error ? e.message : String(e)]}
  } finally {
    root.unmount()
  }
}

/**
 * 不打开设计器，用业务数据批量生成标签图片（PNG data URL），顺序与 dataList 一致。
 * 任意一张存在问题时抛出 {@link LabelRenderError}，不返回部分结果。
 */
export const renderLabels = async ({
                                     template,
                                     dataList,
                                     components: custom,
                                     dpi = 600,
                                     timeout = 30000,
                                   }: RenderLabelsOptions): Promise<string[]> => {
  const components = resolveComponents(custom)
  const images: string[] = []
  const problems: LabelProblem[] = []
  // 逐张渲染，避免大批量时同时占用过多画布内存
  for (let index = 0; index < dataList.length; index++) {
    const result = await renderLabel(fillTemplate(template, dataList[index]), components, dpi, timeout)
    if (result.image) images.push(result.image)
    result.problems.forEach((message) => problems.push({index, message}))
  }
  if (problems.length > 0) throw new LabelRenderError(problems)
  return images
}

/** 批量打印，每条数据一页，纸张为标签尺寸；全部标签检查通过后才会调起打印 */
export const printLabels = async (options: RenderLabelsOptions): Promise<void> => {
  const images = await renderLabels(options)
  const {w, h} = createRenderEngine(options.template, resolveComponents(options.components)).operation.tree.props
  await printImages(images, w, h)
}
