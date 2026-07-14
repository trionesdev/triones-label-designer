import {v4 as uuidv4} from "uuid"

export interface ILdSchema {
  title?: string
  'component-name': string
  'id'?: string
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
  x?: number
  y?: number
  'index': number
  'component-props': any
  children?: LdSchema[]

  constructor(args: LdSchema) {
    this.title = args.title
    this.id = args.id || uuidv4()
    this.x = args.x
    this.y = args.y
    this.index = args.index || 0
    this['component-name'] = args['component-name']
    this['component-props'] = args['component-props']
    this.children = args?.children?.map(item => new LdSchema(item))
  }
}
