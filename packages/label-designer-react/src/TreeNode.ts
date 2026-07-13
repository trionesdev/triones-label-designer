import {randomUUID} from "crypto"
export interface ITreeNode{
  id?:string
  componentName:string
  schema:any
}

export class TreeNode {
  id?:string
  componentName:string
  schema:any

  constructor(node:ITreeNode) {
    this.id = node.id || randomUUID()
    this.componentName = node.componentName
    this.schema = node.schema
  }
}
