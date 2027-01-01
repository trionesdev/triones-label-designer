import type {LabelDesignerEngine} from "./LabelDesignerEngine";
import {batch, define, observable} from "@formily/reactive";
import {debounce, isEqual} from "lodash-es";
import {ITreeNode, TreeNode} from "./TreeNode";
import {ILdSchema} from "../LdSchema";
import {Guide, snapBox} from "../util/snap-utils";
import {transformSchemaToTreeNode, transformTreeNodeToSchema} from "../util/convert-utils";

export interface IOperation {
  engine: LabelDesignerEngine
}

export type AlignType = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'
export type LayerMove = 'up' | 'down' | 'top' | 'bottom'

const MAX_HISTORY = 100
/** 吸附距离（屏幕像素） */
const SNAP_DISTANCE = 6
/** 粘贴 / 复制时的偏移（mm） */
const DUPLICATE_OFFSET = 2

const DEFAULT_LABEL: ITreeNode = {
  componentName: 'Label',
  schema: {
    'component-name': 'Label',
    'component-props': {w: 100, h: 60},
  },
}

export class Operation {
  engine: LabelDesignerEngine
  tree: TreeNode;
  selectionNode?: TreeNode
  /** 当前显示的对齐辅助线 */
  guides: Guide[] = []
  /** 用户编辑（含撤销 / 重做）后触发；通过 load 载入数据时不触发 */
  onChange?: (schema: ILdSchema) => void

  private past: ILdSchema[] = []
  private future: ILdSchema[] = []
  private committed: ILdSchema
  private clipboard?: { componentName: string, schema: ILdSchema, x: number, y: number }

  constructor(args: IOperation) {
    this.engine = args.engine
    this.tree = new TreeNode({...DEFAULT_LABEL, operation: this})
    this.committed = this.getSchema()
    this.makeObservable()
  }

  makeObservable() {
    define<any>(this, {
      tree: observable.ref,
      selectionNode: observable.ref,
      guides: observable.ref,
      past: observable.ref,
      future: observable.ref,
      clipboard: observable.ref,
    })
  }

  // ---------- 数据 ----------

  getSchema(): ILdSchema {
    return transformTreeNodeToSchema(this.tree)
  }

  /** 载入数据并清空历史 */
  load(schema: ILdSchema) {
    this.commitLater.cancel()
    batch(() => {
      this.restore(schema)
      this.selectionNode = undefined
      this.past = []
      this.future = []
    })
    this.committed = this.getSchema()
  }

  /** 该数据是否就是当前已提交的内容（用于受控模式下避免重复载入） */
  isCurrent(schema: ILdSchema) {
    return isEqual(schema, this.committed)
  }

  private restore(schema: ILdSchema) {
    this.engine.treeNodes.clear()
    this.tree = new TreeNode({...transformSchemaToTreeNode(schema), operation: this})
  }

  // ---------- 历史 ----------

  get canUndo() {
    return this.past.length > 0
  }

  get canRedo() {
    return this.future.length > 0
  }

  /** 将当前状态记为一步历史；没有变化时忽略 */
  commit() {
    this.commitLater.cancel()
    const current = this.getSchema()
    if (isEqual(current, this.committed)) return
    batch(() => {
      this.past = [...this.past, this.committed].slice(-MAX_HISTORY)
      this.future = []
    })
    this.committed = current
    this.onChange?.(current)
  }

  /** 连续输入（表单、方向键）合并为一步历史 */
  commitLater = debounce(() => this.commit(), 400)

  undo() {
    this.commit()
    if (!this.canUndo) return
    const target = this.past[this.past.length - 1]
    this.travel(target, this.past.slice(0, -1), [this.committed, ...this.future])
  }

  redo() {
    this.commit()
    if (!this.canRedo) return
    const [target, ...rest] = this.future
    this.travel(target, [...this.past, this.committed], rest)
  }

  private travel(target: ILdSchema, past: ILdSchema[], future: ILdSchema[]) {
    const selectedId = this.selectionNode?.id
    batch(() => {
      this.restore(target)
      this.selectionNode = selectedId ? this.engine.treeNodes.get(selectedId) : undefined
      this.past = past
      this.future = future
    })
    this.committed = target
    this.onChange?.(target)
  }

  // ---------- 选择 ----------

  selectNode(node: TreeNode) {
    this.selectionNode = node === this.tree ? undefined : node
  }

  clearSelectionNode() {
    this.selectionNode = undefined
  }

  // ---------- 编辑（默认作用于选中节点） ----------

  /** 执行一次独立的编辑；先提交尚未落盘的连续输入，避免两者合并为一步历史 */
  private edit(action: () => void) {
    this.commitLater.flush()
    batch(action)
    this.commit()
  }

  addNode(source: Pick<TreeNode, 'componentName' | 'schema'>, position?: { x: number, y: number }) {
    this.edit(() => {
      this.selectionNode = this.tree.addChild(source, position)
    })
    return this.selectionNode
  }

  removeNode(node = this.selectionNode) {
    if (!node?.parent) return
    this.edit(() => {
      if (this.selectionNode === node) this.selectionNode = undefined
      node.remove()
    })
  }

  duplicateNode(node = this.selectionNode) {
    if (!node?.parent) return
    this.addNode(node, {x: node.x + DUPLICATE_OFFSET, y: node.y + DUPLICATE_OFFSET})
  }

  copyNode(node = this.selectionNode) {
    if (!node?.parent) return
    this.clipboard = {componentName: node.componentName, schema: node.schema, x: node.x, y: node.y}
  }

  pasteNode() {
    if (!this.clipboard) return
    const x = this.clipboard.x + DUPLICATE_OFFSET
    const y = this.clipboard.y + DUPLICATE_OFFSET
    // 连续粘贴时依次错开
    this.clipboard = {...this.clipboard, x, y}
    this.addNode(this.clipboard, {x, y})
  }

  /** 拖拽到指定位置；snap 为 true 时吸附标签及其他元素的边缘和中线，并显示辅助线 */
  dragNodeTo(node: TreeNode, position: { x: number, y: number }, snap = true) {
    const {box} = node
    const moved = {...box, x: box.x + position.x - node.x, y: box.y + position.y - node.y}
    const targets = [
      {x: 0, y: 0, width: this.tree.props.w, height: this.tree.props.h},
      ...this.tree.children.filter((item) => item !== node).map((item) => item.box),
    ]
    const {dx, dy, guides} = snap
      ? snapBox(moved, targets, SNAP_DISTANCE / this.engine.viewport.scale)
      : {dx: 0, dy: 0, guides: []}
    batch(() => {
      node.update({x: position.x + dx, y: position.y + dy})
      this.guides = guides
    })
  }

  clearGuides() {
    if (this.guides.length > 0) this.guides = []
  }

  moveNodeBy(dx: number, dy: number, node = this.selectionNode) {
    if (!node?.parent) return
    node.update({x: node.x + dx, y: node.y + dy})
    this.commitLater()
  }

  rotateNode(node = this.selectionNode) {
    if (!node?.parent || !node.rotatable) return
    this.edit(() => node.update({rotation: ((node.props.rotation || 0) + 90) % 360}))
  }

  /** 相对标签对齐 */
  alignNode(type: AlignType, node = this.selectionNode) {
    if (!node?.parent) return
    const {w, h} = this.tree.props
    const box = node.box
    const target = {
      left: {x: 0},
      center: {x: (w - box.width) / 2},
      right: {x: w - box.width},
      top: {y: 0},
      middle: {y: (h - box.height) / 2},
      bottom: {y: h - box.height},
    }[type] as { x?: number, y?: number }
    // box 原点与节点原点可能不同（如反向绘制的直线），按位移换算
    this.edit(() => node.update({
      ...(target.x !== undefined && {x: node.x + target.x - box.x}),
      ...(target.y !== undefined && {y: node.y + target.y - box.y}),
    }))
  }

  /** 调整层级：数组越靠后显示越靠上 */
  moveLayer(type: LayerMove, node = this.selectionNode) {
    const siblings = node?.parent?.children
    if (!node || !siblings) return
    const from = siblings.indexOf(node)
    const last = siblings.length - 1
    const to = {up: Math.min(last, from + 1), down: Math.max(0, from - 1), top: last, bottom: 0}[type]
    if (from === to) return
    this.edit(() => {
      siblings.splice(from, 1)
      siblings.splice(to, 0, node)
    })
  }
}
