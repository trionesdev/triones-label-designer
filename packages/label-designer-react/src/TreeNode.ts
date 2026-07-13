const createId = () => globalThis.crypto.randomUUID()

export interface ITreeNode{
  id?:string
  componentName:string
  schema:any
  children?:TreeNode[]
}

export class TreeNode {
  id?:string
  componentName!: string
  schema:any
  children?:TreeNode[]

  constructor(node:ITreeNode) {
    if (node instanceof TreeNode) {
      return node;
    }
    this.id = node.id || createId()
    this.componentName = node.componentName
    this.schema = node.schema

  }
}
