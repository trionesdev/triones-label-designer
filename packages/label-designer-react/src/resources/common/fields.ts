import type {ISchema} from "@formily/react";

/** 设置面板常用字段；组件名需由宿主通过 SettingsPanel 的 components 提供 */
const field = (title: string, component: string, props?: Record<string, any>, extra?: ISchema): ISchema => ({
  title,
  'x-decorator': 'FormItem',
  'x-component': component,
  'x-component-props': props,
  ...extra,
})

export const numberField = (title: string, props?: Record<string, any>): ISchema =>
  field(title, 'NumberPicker', {style: {width: '100%'}, ...props}, {type: 'number'})

export const mmField = (title: string, props?: Record<string, any>): ISchema =>
  numberField(`${title} (mm)`, {step: 0.5, ...props})

export const inputField = (title: string): ISchema => field(title, 'Input', undefined, {type: 'string'})

export const textAreaField = (title: string): ISchema =>
  field(title, 'Input.TextArea', {autoSize: {minRows: 2, maxRows: 6}}, {type: 'string'})

export const switchField = (title: string): ISchema => field(title, 'Switch', undefined, {type: 'boolean'})

export const selectField = (title: string, options: { label: string, value: any }[]): ISchema =>
  field(title, 'Select', undefined, {enum: options})

export const positionFields = {
  x: mmField('X'),
  y: mmField('Y'),
}

export const boxFields = {
  ...positionFields,
  w: mmField('宽度', {min: 0.5}),
  h: mmField('高度', {min: 0.5}),
}

export const rotationField = selectField('旋转', [0, 90, 180, 270].map((value) => ({label: `${value}°`, value})))
