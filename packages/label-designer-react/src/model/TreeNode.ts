import {ILdSchema} from "../LdSchema";
import {define, observable} from "@formily/reactive";
import {Operation} from "./Operation";
import {ISchema} from "@formily/react";

const createId = () => globalThis.crypto.randomUUID()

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
    this.id = node.id || createId()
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

  addChild(child: TreeNode) {
    this.children = this.children || [];
    if (child.isSourceNode) {
      child.id = createId();
      child.isSourceNode = false;
    }
    child.parent = this;
    child.root = this.root;
    child.operation = this.operation;
    this.children.push(child);
    return child;
  }

  get designerProps():ISchema {
    return this.operation?.engine?.getDesignerResourceByNode(this)?.designerProps?.propsSchema || {}
  }

  get defaultProps(){
    return this.operation?.engine?.getDesignerResourceByNode(this)?.designerProps?.defaultProps
  }

  selectNode() {
    this.operation!.selectNode(this)
  }


}
