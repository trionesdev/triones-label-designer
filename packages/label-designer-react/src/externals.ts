import {IResource} from "./types";
import {TreeNode} from "./TreeNode";
import {assign, concat, reduce} from "lodash-es";

export namespace DesignerCore {
  /**
   * 创建资源对象
   * @param resources
   */
  export const createResource = (resources: IResource[]): IResource[] => {
    return reduce(
      resources,
      (result: any, source: any) => {
        return concat(result, source);
      },
      [],
    ).map((item: any) =>
      assign(item, {
        node: new TreeNode({
          isSourceNode: true,
          componentName: item.componentName,
          schema: item.schema,
        }),
      }),
    );
  };
}
