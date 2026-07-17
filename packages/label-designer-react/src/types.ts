import React from "react";
import {ILdSchema} from "./LdSchema";
import {TreeNode} from "./model/TreeNode";
import {ISchema} from "@formily/react";
import {LineTransformerConfig, PlaneTransformerConfig} from "@trionesdev/label-designer-core/src";

export interface IResource {
  name: string;
  title?: string;
  icon?: string;
  schema?: ILdSchema,
  designerProps?: {
    propsSchema?: ISchema
    defaultProps?: any
  },
  transformer?: {
    type?: 'line' | 'plane',
    propsSchema?: PlaneTransformerConfig | LineTransformerConfig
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
