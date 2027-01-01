import React from "react";
import {ILdSchema} from "./LdSchema";
import {TreeNode} from "./model/TreeNode";
import {ISchema} from "@formily/react";
import {LineTransformerConfig, PlaneTransformerConfig} from "@trionesdev/label-designer-core";

export interface IResource {
  name: string;
  title?: string;
  icon?: string;
  schema?: ILdSchema,
  designerProps?: {
    /** 内容（值）表单，用于文本、条码等由值决定显示的组件；不设置则面板只显示属性 */
    valueSchema?: ISchema
    /** 属性表单 */
    propsSchema?: ISchema
    defaultProps?: any
  },
  transformer?: {
    type?: 'line' | 'plane',
    /** 传给变换器的配置 */
    propsSchema?: PlaneTransformerConfig | LineTransformerConfig
  },
  /** 是否支持以 90° 为步进旋转（组件需处理 rotation 属性） */
  rotatable?: boolean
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
