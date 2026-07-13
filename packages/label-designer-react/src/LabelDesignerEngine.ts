import {TreeNode} from "./TreeNode";

export interface ILabelDesignerEngine {
  tree?: TreeNode
}

export class LabelDesignerEngine {
  tree: TreeNode

  constructor(args: ILabelDesignerEngine) {
    this.tree = args.tree || new TreeNode({
      componentName: 'LabelCanvas',
      schema: {
        'component-name': 'LabelCanvas',
        'component-props': {
          width: 1000,
          height: 600
        }
      },
      children: [
        {
          componentName: 'Text',
          schema: {
            'component-name': 'Text',
            'component-props': {
              text: '文本内容'
            }
          }
        },
      ]
    })
  }
}
