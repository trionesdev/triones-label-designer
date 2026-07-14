import {TreeNode} from "./TreeNode";
import {define, observable} from "@formily/reactive";

export interface ILabelDesignerEngine {
  tree?: TreeNode
}

export class LabelDesignerEngine {
  tree: TreeNode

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
      children: [
      ]
    })
    this.makeObservable()
  }

  makeObservable(){
    define(this, {
      tree:observable.ref
    })
  }

}
