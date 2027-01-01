import {ILdSchema} from "../LdSchema";
import {batch, define, observable} from "@formily/reactive";
import type {Operation} from "./Operation";
import type {ISchema} from "@formily/react";
import {v4 as uuidv4} from "uuid"
import {cloneDeep, isUndefined, omitBy} from "lodash-es";
import {roundMm} from "../util/unit-utils";


export interface ITreeNode {
  isSourceNode?: boolean
  id?: string
  componentName: string
  /** 相对标签左上角的坐标，单位 mm */
  x?: number
  y?: number
  schema?: ILdSchema
  children?: ITreeNode[]
  operation?: Operation
}

/** 必须为有限数字的几何属性；清空输入框等产生的无效值会被忽略 */
const NUMERIC_PROPS = ['x', 'y', 'w', 'h', 'endX', 'endY']
/** 必须大于 0 的几何属性 */
const POSITIVE_PROPS = ['w', 'h']

const isQuarterTurn = (rotation?: number) => Math.abs((rotation || 0) % 180) === 90

export class TreeNode {
  isSourceNode?: boolean
  id: string
  parent?: TreeNode;
  root: TreeNode;
  componentName: string
  x: number
  y: number
  /** 视为不可变对象：修改时整体替换，历史快照可安全共享引用 */
  schema: ILdSchema
  children: TreeNode[]
  operation?: Operation

  constructor(node: ITreeNode, parent?: TreeNode) {
    this.isSourceNode = node.isSourceNode;
    this.id = node.id || uuidv4()
    this.componentName = node.componentName
    this.x = node.x || 0;
    this.y = node.y || 0;
    this.schema = cloneDeep(node.schema) ?? {'component-name': node.componentName, 'component-props': {}}
    this.operation = node.operation || parent?.operation
    this.parent = parent;
    this.root = parent?.root ?? this;
    this.children = (node.children || []).map((child) => new TreeNode(child, this))

    if (!this.isSourceNode) {
      this.operation?.engine.setTreeNode(this.id, this);
    }
    this.makeObservable()
  }

  makeObservable() {
    define(this, {
      x: observable.ref,
      y: observable.ref,
      schema: observable.ref,
      children: observable.shallow,
    })
  }

  /** 以 source 为模板创建一个新的子节点（使用新的 id） */
  addChild(source: Pick<TreeNode, 'componentName' | 'schema'>, config?: { x?: number, y?: number }) {
    const child = new TreeNode({
      componentName: source.componentName,
      schema: source.schema,
      x: roundMm(config?.x ?? 0),
      y: roundMm(config?.y ?? 0),
    }, this)
    this.children.push(child);
    return child;
  }

  remove() {
    const siblings = this.parent?.children
    const index = siblings?.indexOf(this) ?? -1
    if (index < 0) return
    siblings!.splice(index, 1)
    this.operation?.engine.deleteTreeNode(this.id)
  }

  /** 组件属性（已合并资源定义的默认值） */
  get props(): Record<string, any> {
    return {...this.defaultProps, ...this.schema['component-props']}
  }

  /** 供设置面板使用的表单值：组件属性 + 坐标 + 绑定字段 */
  get values(): Record<string, any> {
    return {...this.props, x: this.x, y: this.y, field: this.schema.field}
  }

  /** 更新组件属性、坐标或绑定字段 */
  update(patch: Record<string, any>) {
    const next: Record<string, any> = {}
    Object.entries(patch).forEach(([key, value]) => {
      if (NUMERIC_PROPS.includes(key)) {
        if (typeof value !== 'number' || !Number.isFinite(value)) return
        if (POSITIVE_PROPS.includes(key) && value <= 0) return
        next[key] = roundMm(value)
      } else {
        // 清空输入时恢复为组件默认值
        next[key] = value ?? undefined
      }
    })

    // w/h 表示旋转后的外框：横竖切换时交换宽高，并保持中心点不变
    const {w, h, rotation} = this.props
    if ('rotation' in next && isQuarterTurn(next.rotation) !== isQuarterTurn(rotation) && w && h) {
      Object.assign(next, {
        w: h,
        h: w,
        x: roundMm(this.x + (w - h) / 2),
        y: roundMm(this.y + (h - w) / 2),
      })
    }

    const {x, y, field, ...props} = next
    batch(() => {
      if (x !== undefined) this.x = x
      if (y !== undefined) this.y = y
      if ('field' in next) this.schema = omitBy({...this.schema, field}, isUndefined) as ILdSchema
      if (Object.keys(props).length > 0) {
        this.schema = {
          ...this.schema,
          // 去掉 undefined，保证与 JSON 序列化后的数据一致
          'component-props': omitBy({...this.schema['component-props'], ...props}, isUndefined),
        }
      }
    })
  }

  /** 外框（单位 mm，坐标相对标签） */
  get box() {
    const {w, h, endX, endY} = this.props
    if (endX !== undefined && endY !== undefined) {
      return {
        x: this.x + Math.min(0, endX),
        y: this.y + Math.min(0, endY),
        width: Math.abs(endX),
        height: Math.abs(endY),
      }
    }
    return {x: this.x, y: this.y, width: w || 0, height: h || 0}
  }

  private get resource() {
    return this.operation?.engine.getDesignerResourceByNode(this)
  }

  get designerProps(): ISchema {
    return this.resource?.designerProps?.propsSchema || {}
  }

  /** 内容（值）表单；没有值的组件返回 undefined */
  get valueSchema(): ISchema | undefined {
    return this.resource?.designerProps?.valueSchema
  }

  get defaultProps() {
    return this.resource?.designerProps?.defaultProps
  }

  get title(): string {
    return this.schema.title || this.resource?.title || this.componentName
  }

  get transformerType() {
    return this.resource?.transformer?.type
  }

  get transformerSchema() {
    return this.resource?.transformer?.propsSchema
  }

  get rotatable(): boolean {
    return !!this.resource?.rotatable
  }

  selectNode() {
    this.operation?.selectNode(this)
  }
}
