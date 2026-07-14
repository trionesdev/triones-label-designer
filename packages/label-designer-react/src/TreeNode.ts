import {ILdSchema} from "./LdSchema";
import {define, observable} from "@formily/reactive";

const createId = () => globalThis.crypto.randomUUID()

export interface ITreeNode {
  isSourceNode?: boolean
  id?: string
  componentName: string
  x?: number
  y?: number
  schema: ILdSchema
  children?: ITreeNode[]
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
    if (parent) {
      this.root = parent?.root;
      this.parent = parent;
    } else {
      this.root = this;
      this.parent = undefined;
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
      // TreeNodes.delete(this.id);
      // TreeNodes.set(node.id, this);
      this.id = node.id;
    }
    if (node.componentName) {
      this.componentName = node.componentName;
    }
    this.schema = node.schema ?? {};

    if (node.children) {
      this.children =
        node.children?.map?.((node) => {
          return new TreeNode(node, this);
        }) || [];
    }
  }

  addChild(child: TreeNode) {
    this.children = this.children || [];
    this.children.push(child);
    return child;
  }
}
