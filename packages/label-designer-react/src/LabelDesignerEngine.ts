import {TreeNode} from "./TreeNode";

export interface ILabelDesignerEngine {
  tree?: TreeNode
}

export class LabelDesignerEngine {
  tree: TreeNode

  constructor(args: ILabelDesignerEngine) {
    this.tree = args.tree || new TreeNode({
      componentName: 'label-canvas',
      schema: {
        width: 1000,
        height: 600,
        children: []
      }
    })
  }
}
