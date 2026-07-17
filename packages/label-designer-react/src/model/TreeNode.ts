import {ILdSchema} from "../LdSchema";
import {define, observable} from "@formily/reactive";
import {Operation} from "./Operation";
import {ISchema} from "@formily/react";
import {v4 as uuidv4} from "uuid"
import {cloneDeep} from "lodash-es";


export interface ITreeNode {
  isSourceNode?: boolean
  id?: string
  componentName: string
  x?: number
  y?: number
  schema: ILdSchema
  children?: ITreeNode[]
  operation?: Operation
}

export class TreeNode {
  isSourceNode?: boolean
  id?: string
  parent?: TreeNode;
  root?: TreeNode;
  componentName!: string
  x?: number
  y?: number
  schema!: ILdSchema
  children?: TreeNode[]
  operation?: Operation

  constructor(node: ITreeNode, parent?: TreeNode) {
    if (node instanceof TreeNode) {
      return node;
    }
    this.isSourceNode = node.isSourceNode;
    this.id = node.id || uuidv4()
    this.componentName = node.componentName
    this.x = node.x || 0;
    this.y = node.y || 0;
    this.schema = node.schema
    this.operation = node.operation || parent?.operation

    if (parent) {
      this.root = parent?.root;
      this.parent = parent;
    } else {
      this.root = this;
      this.parent = undefined;
    }
    if (!this.isSourceNode) {
      this.operation?.engine.setTreeNode(this.id, this);
    }


    if (node) {
      this.from(node);
    }
    this.makeObservable()
  }

  makeObservable() {
    define(this, {
      schema: observable,
      children: observable.shallow,
    })
  }

  from(node: ITreeNode) {
    if (!node) return;

    if (node.id && node.id !== this.id) {
      this.operation?.engine?.deleteTreeNode(this.id!);
      this.operation?.engine?.setTreeNode(node.id, this);
      this.id = node.id;
    }
    if (node.componentName) {
      this.componentName = node.componentName;
    }
    this.schema = node.schema ?? {};

    if (node.children) {
      this.children =
        node.children?.map?.((node) => {
          node.operation = this.operation!;
          return new TreeNode(node, this);
        }) || [];
    }
  }

  addChild(child: TreeNode, config?: { x: number, y: number, operation?: Operation }) {
    const childNode = cloneDeep(child)
    this.children = this.children || [];
    if (childNode.isSourceNode) {
      childNode.id = uuidv4();
      childNode.isSourceNode = false;
    }
    childNode.x = config?.x || this.x;
    childNode.y = config?.y || this.y;
    childNode.operation = config?.operation || this.operation;
    childNode.parent = this;
    childNode.root = this.root;
    this.children.push(childNode);
    return childNode;
  }

  get designerProps(): ISchema {
    return this.operation?.engine?.getDesignerResourceByNode(this)?.designerProps?.propsSchema || {}
  }

  get defaultProps() {
    return this.operation?.engine?.getDesignerResourceByNode(this)?.designerProps?.defaultProps
  }

  get transformerType() {
    return this.operation?.engine?.getDesignerResourceByNode(this)?.transformer?.type
  }

  get transformerSchema() {
    return this.operation?.engine?.getDesignerResourceByNode(this)?.transformer?.propsSchema
  }

  selectNode() {
    this.operation!.selectNode(this)
  }


}
