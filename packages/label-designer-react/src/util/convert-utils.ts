import {ITreeNode} from "../TreeNode";
import {ILdSchema} from "../LdSchema";

export const transformSchemaToTreeNode = (value: ILdSchema):ITreeNode => {
  const root: ITreeNode = {
    id: value?.id,
    componentName: value["component-name"],
    schema: value
  }
  return root
}
