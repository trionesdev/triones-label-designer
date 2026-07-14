import React from "react";
import {LdSchema} from "./LdSchema";
import {TreeNode} from "./TreeNode";

export interface IResource {
  name: string;
  title?: string;
  icon?: string;
  schema?: LdSchema,
  designerProps?: {
    propsSchema?: any
    defaultProps?: any
  },
  node?: TreeNode

  [key: string]: any
}

export type DesignerComponent = IResource & { node?: TreeNode };

export type LdFC<P = {}> = React.FC<P> & {
  Resource?: IResource[];
};

export interface IDesignerComponents {
  [key: string]: LdFC<any>;
}
