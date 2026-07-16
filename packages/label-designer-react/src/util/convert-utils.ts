import {ITreeNode} from "../model/TreeNode";
import {ILdSchema} from "../LdSchema";

export const transformSchemaToTreeNode = (value: ILdSchema): ITreeNode => {
  return {
    id: value?.id,
    componentName: value["component-name"],
    schema: value,
    children: value.children?.map(transformSchemaToTreeNode),
  }
}
