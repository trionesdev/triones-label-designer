import {get} from "lodash-es";
import type {ILdSchema} from "../LdSchema";

const isPrimitive = (value: unknown): value is string | number | boolean =>
  ['string', 'number', 'boolean'].includes(typeof value)

/**
 * 用业务数据填充模板，返回新的标签数据，不修改模板。
 * 绑定了 field 的组件取 data 中对应的值（支持 user.name 形式的路径），取不到时保留组件自身的内容。
 */
export const fillTemplate = (template: ILdSchema, data: Record<string, any>): ILdSchema => {
  const value = template.field ? get(data, template.field) : undefined
  return {
    ...template,
    ...(isPrimitive(value) && {
      'component-props': {...template['component-props'], value: String(value)},
    }),
    ...(template.children && {
      children: template.children.map((child) => fillTemplate(child, data)),
    }),
  }
}
