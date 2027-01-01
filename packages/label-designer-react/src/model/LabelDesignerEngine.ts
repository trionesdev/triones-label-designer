import {TreeNode} from "./TreeNode";
import React from "react";
import Konva from "konva";
import {Barcode, Circle, Image, LucideText, Minus, QrCode, RectangleHorizontal} from "lucide-react"
import {Operation} from "./Operation";
import {Viewport} from "./Viewport";
import {printImage} from "./printImage";
import {IResource, LdFC} from "../types";
import {MM_PER_INCH} from "../util/unit-utils";

export type DesignerIcon = React.ComponentType<{ size?: number | string }>

export interface IExportImageOptions {
  /** 输出分辨率，默认 300 */
  dpi?: number
}

export class LabelDesignerEngine {
  icons: Record<string, DesignerIcon> = {
    "TextIcon": LucideText,
    "RectIcon": RectangleHorizontal,
    "CircleIcon": Circle,
    'QrCodeIcon': QrCode,
    "BarcodeIcon": Barcode,
    'ImageIcon': Image,
    "LineIcon": Minus
  }
  resources: Map<string, IResource> = new Map<string, IResource>();
  treeNodes: Map<string, TreeNode> = new Map<string, TreeNode>();

  operation: Operation
  viewport = new Viewport()
  /** 标签内容所在图层，由 ViewportWidget 挂载时设置 */
  contentLayer: Konva.Layer | null = null

  constructor() {
    this.operation = new Operation({engine: this})
  }

  /** 缩放画布以完整显示标签 */
  fitViewport() {
    const {w, h} = this.operation.tree.props
    this.viewport.fit(w, h)
  }

  /** 按标签实际尺寸导出 PNG（data URL），超出标签范围的内容会被裁掉 */
  toDataURL({dpi = 300}: IExportImageOptions = {}): string {
    if (!this.contentLayer) {
      throw new Error('画布尚未就绪')
    }
    const {w, h} = this.operation.tree.props
    const scale = dpi / MM_PER_INCH
    const stage = new Konva.Stage({
      container: document.createElement('div'),
      width: Math.round(w * scale),
      height: Math.round(h * scale),
    })
    try {
      stage.add(this.contentLayer.clone({x: 0, y: 0, scaleX: scale, scaleY: scale}))
      // 不用 stage.toDataURL：含跨域图片时它会吞掉异常并返回空字符串
      return stage.toCanvas({pixelRatio: 1}).toDataURL()
    } finally {
      stage.destroy()
    }
  }

  /** 调起浏览器打印，纸张尺寸为标签尺寸 */
  async print({dpi = 600}: IExportImageOptions = {}) {
    const {w, h} = this.operation.tree.props
    await printImage(this.toDataURL({dpi}), w, h)
  }

  registerIcons(icons: Record<string, DesignerIcon>) {
    this.icons = {...this.icons, ...icons}
  }

  getIcon(name?: string): DesignerIcon | undefined {
    if (!name) return
    return this.icons[name]
  }

  registerDesignerResources(components: Record<string, LdFC<any>>) {
    Object.entries(components).forEach(([name, component]) => {
      component.Resource?.forEach(item => {
        this.resources.set(item.name, item)
      })
    })
  }

  getDesignerResource(componentName: string) {
    return this.resources.get(componentName)
  }

  getDesignerResourceByNode(node: TreeNode) {
    return this.resources.get(node.componentName)
  }

  deleteTreeNode(id: string) {
    this.treeNodes.delete(id)
  }

  setTreeNode(id: string, node: TreeNode) {
    this.treeNodes.set(id, node)
  }
}
