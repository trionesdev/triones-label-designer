import {omit, size} from "lodash-es";
import type {ITreeNode, TreeNode} from "../model/TreeNode";
import {ILdSchema} from "../LdSchema";

export const transformSchemaToTreeNode = (value: ILdSchema): ITreeNode => {
  return {
    id: value?.id,
    componentName: value["component-name"],
    x: value.x,
    y: value.y,
    schema: omit(value, 'children') as ILdSchema,
    children: value.children?.map(transformSchemaToTreeNode),
  }
}

export const transformTreeNodeToSchema = (node: TreeNode): ILdSchema => {
  const schema: ILdSchema = {
    ...omit(node.schema, ['children', 'x', 'y']) as ILdSchema,
    id: node.id,
    'component-name': node.componentName,
  }
  // 根节点（标签）固定在原点，不输出坐标
  if (node.parent) {
    schema.x = node.x
    schema.y = node.y
  }
  if (!node.parent || size(node.children) > 0) {
    schema.children = (node.children || []).map(transformTreeNodeToSchema)
  }
  return schema
}
