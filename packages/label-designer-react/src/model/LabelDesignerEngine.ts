import {TreeNode} from "./TreeNode";
import {define} from "@formily/reactive";
import React from "react";
import {Barcode, Circle, Image, LucideText, Minus, QrCode, RectangleHorizontal} from "lucide-react"
import {Operation} from "./Operation";
import {IResource, LdFC} from "../types";

export type DesignerIcon = React.ComponentType<{ size?: number | string }>

export interface ILabelDesignerEngine {
  tree?: TreeNode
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

  constructor(args: ILabelDesignerEngine) {
    this.operation = new Operation({engine: this})
    this.makeObservable()
  }

  makeObservable() {
    define(this, {})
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
