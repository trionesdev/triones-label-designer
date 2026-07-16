import {LabelDesignerEngine} from "./LabelDesignerEngine";
import {define, observable} from "@formily/reactive";
import {TreeNode} from "./TreeNode";

export interface IOperation {
  engine: LabelDesignerEngine
}

export class Operation {
  engine: LabelDesignerEngine
  tree: TreeNode;

  selectionNode?: TreeNode

  constructor(args: IOperation) {
    this.engine = args.engine
    this.tree = new TreeNode({
      componentName: 'Label',
      schema: {
        'component-name': 'Label',
        'component-props': {
          width: 1000,
          height: 600
        }
      },
      children: [],
      operation: this
    })
    this.makeObservable()
  }

  makeObservable() {
    define(this, {
      tree: observable.ref,
      selectionNode: observable.ref,
    })
  }

  selectNode(node: TreeNode) {
    this.selectionNode = node
  }

  clearSelectionNode() {
    this.selectionNode = undefined
  }
}
