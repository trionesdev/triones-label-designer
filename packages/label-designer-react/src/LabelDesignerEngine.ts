import {TreeNode} from "./TreeNode";
import {define, observable} from "@formily/reactive";
import React from "react";
import {LucideText, RectangleHorizontal, Circle, QrCode, Barcode,Image} from "lucide-react"

export type DesignerIcon = React.ComponentType<{ size?: number | string }>

export interface ILabelDesignerEngine {
  tree?: TreeNode
}

export class LabelDesignerEngine {
  tree: TreeNode
  icons: Record<string, DesignerIcon> = {
    "TextIcon": LucideText,
    "RectIcon": RectangleHorizontal,
    "CircleIcon": Circle,
    'QrCodeIcon': QrCode,
    "BarcodeIcon": Barcode,
    'ImageIcon': Image,
  }

  constructor(args: ILabelDesignerEngine) {
    this.tree = args.tree || new TreeNode({
      componentName: 'Label',
      schema: {
        'component-name': 'Label',
        'component-props': {
          width: 1000,
          height: 600
        }
      },
      children: []
    })
    this.makeObservable()
  }

  makeObservable() {
    define(this, {
      tree: observable.ref
    })
  }

  registerIcons(icons: Record<string, DesignerIcon>) {
    this.icons = {...this.icons, ...icons}
  }

  getIcon(name?: string): DesignerIcon | undefined {
    if (!name) return
    return this.icons[name]
  }

}
