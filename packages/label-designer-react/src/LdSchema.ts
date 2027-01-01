import {v4 as uuidv4} from "uuid"

export interface ILdSchema {
  title?: string
  'component-name': string
  'id'?: string
  /** 绑定的业务字段，填充时用该字段的值替换 component-props.value */
  field?: string
  x?: number
  y?: number
  'index'?: number,
  'component-props': any
  children?: ILdSchema[]
}

export class LdSchema {
  title?: string
  'component-name': string
  'id': string
  field?: string
  x?: number
  y?: number
  'index': number
  'component-props': any
  children?: LdSchema[]

  constructor(args: LdSchema) {
    this.title = args.title
    this.id = args.id || uuidv4()
    this.field = args.field
    this.x = args.x
    this.y = args.y
    this.index = args.index || 0
    this['component-name'] = args['component-name']
    this['component-props'] = args['component-props']
    this.children = args?.children?.map(item => new LdSchema(item))
  }
}
