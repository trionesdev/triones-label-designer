import {TreeNode} from "./TreeNode";
import {define, observable} from "@formily/reactive";
import React from "react";
import {LucideText, RectangleHorizontal, Circle, QrCode, Barcode} from "lucide-react"

export interface ILabelDesignerEngine {
  tree?: TreeNode
}

export class LabelDesignerEngine {
  tree: TreeNode
  icons: Record<string, React.ComponentType> = {
    "TextIcon": LucideText,
    "RectIcon": RectangleHorizontal,
    "CircleIcon": Circle,
    'QrCodeIcon': QrCode,
    "BarcodeIcon": Barcode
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

  registerIcons(icons: Record<string, React.ComponentType>) {
    this.icons = {...this.icons, ...icons}
  }

  getIcon(name?: string): React.ComponentType | undefined {
    if (!name) return
    return this.icons[name]
  }

}
