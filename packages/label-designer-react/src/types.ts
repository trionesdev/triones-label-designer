import React from "react";
import {ILdSchema} from "./LdSchema";
import {TreeNode} from "./model/TreeNode";
import {ISchema} from "@formily/react";
import {LineTransformerConfig, PlaneTransformerConfig} from "@trionesdev/label-designer-core";

/** 可供组件绑定的业务字段 */
export interface ILabelField {
  label: string
  /** 字段名，支持 user.name 形式的路径 */
  value: string
}

export interface IResource {
  name: string;
  title?: string;
  icon?: string;
  schema?: ILdSchema,
  designerProps?: {
    /** 内容（值）表单，内容需保存在 value 属性中才能绑定字段。用于文本、条码等由值决定显示的组件；不设置则面板只显示属性 */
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
