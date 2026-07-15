import Konva from "konva";

export type RectAnchorName =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type RectTransformerBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type RectTransformerConfig = Konva.ContainerConfig & {
  nodes?: Konva.Node[];
  rotateEnabled?: boolean;
  anchorsEnabled?: boolean;
  /**
   * 为 true 时：
   * 1. 包围盒计算忽略描边（skipStroke）
   * 2. 对目标节点及其子 Shape 关闭 strokeScaleEnabled，缩放时线宽不变
   */
  ignoreStroke?: boolean;
  /**
   * 外部开关：为 false 时即使已附着节点也不显示（如悬浮预览 / 切换类型）。
   * 与 Konva.Node#visible 不同，forceUpdate 会尊重此开关。
   */
  displayEnabled?: boolean;
  enabledAnchors?: RectAnchorName[];
  borderEnabled?: boolean;
  borderStroke?: string;
  borderStrokeWidth?: number;
  borderDash?: number[];
  anchorSize?: number;
  anchorStroke?: string;
  anchorStrokeWidth?: number;
  anchorFill?: string;
  padding?: number;
  keepRatio?: boolean;
  boundBoxFunc?: (oldBox: RectTransformerBox, newBox: RectTransformerBox) => RectTransformerBox;
};

const ALL_ANCHORS: RectAnchorName[] = [
  "top-left",
  "top-center",
  "top-right",
  "middle-left",
  "middle-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const ANCHOR_CURSORS: Record<RectAnchorName, string> = {
  "top-left": "nwse-resize",
  "top-center": "ns-resize",
  "top-right": "nesw-resize",
  "middle-left": "ew-resize",
  "middle-right": "ew-resize",
  "bottom-left": "nesw-resize",
  "bottom-center": "ns-resize",
  "bottom-right": "nwse-resize",
};

const MIN_SIZE = 5;
const EVENT_NS = "transformer";
const DRAG_NS = "transformerDrag";
const SELF_DRAG_NS = "transformerSelfDrag";

const getNodesClientRect = (
  nodes: Konva.Node[],
  ignoreStroke = false,
): RectTransformerBox | null => {
  if (!nodes.length) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  nodes.forEach((node) => {
    const rect = node.getClientRect({
      skipShadow: true,
      skipStroke: ignoreStroke,
    });
    minX = Math.min(minX, rect.x);
    minY = Math.min(minY, rect.y);
    maxX = Math.max(maxX, rect.x + rect.width);
    maxY = Math.max(maxY, rect.y + rect.height);
  });

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) return null;

  return {
    x: minX,
    y: minY,
    width: Math.max(0, maxX - minX),
    height: Math.max(0, maxY - minY),
  };
};

const collectStrokeShapes = (node: Konva.Node): Konva.Shape[] => {
  const shapes: Konva.Shape[] = [];
  const visit = (n: Konva.Node) => {
    if (typeof (n as Konva.Shape).strokeScaleEnabled === "function") {
      shapes.push(n as Konva.Shape);
    }
    if (n.hasChildren?.()) {
      (n as Konva.Container).getChildren().forEach(visit);
    }
  };
  visit(node);
  return shapes;
};

const applyStrokeScaleEnabled = (nodes: Konva.Node[], enabled: boolean) => {
  nodes.forEach((node) => {
    collectStrokeShapes(node).forEach((shape) => {
      shape.strokeScaleEnabled(enabled);
    });
  });
};

const getAnchorPosition = (box: RectTransformerBox, name: RectAnchorName) => {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const right = box.x + box.width;
  const bottom = box.y + box.height;

  switch (name) {
    case "top-left":
      return {x: box.x, y: box.y};
    case "top-center":
      return {x: cx, y: box.y};
    case "top-right":
      return {x: right, y: box.y};
    case "middle-left":
      return {x: box.x, y: cy};
    case "middle-right":
      return {x: right, y: cy};
    case "bottom-left":
      return {x: box.x, y: bottom};
    case "bottom-center":
      return {x: cx, y: bottom};
    case "bottom-right":
      return {x: right, y: bottom};
  }
};

const resizeBoxByAnchor = (
  startBox: RectTransformerBox,
  anchor: RectAnchorName,
  pointer: {x: number; y: number},
  keepRatio: boolean,
): RectTransformerBox => {
  const right = startBox.x + startBox.width;
  const bottom = startBox.y + startBox.height;
  let x = startBox.x;
  let y = startBox.y;
  let width = startBox.width;
  let height = startBox.height;

  switch (anchor) {
    case "top-left":
      x = pointer.x;
      y = pointer.y;
      width = right - pointer.x;
      height = bottom - pointer.y;
      break;
    case "top-center":
      y = pointer.y;
      height = bottom - pointer.y;
      break;
    case "top-right":
      y = pointer.y;
      width = pointer.x - startBox.x;
      height = bottom - pointer.y;
      break;
    case "middle-left":
      x = pointer.x;
      width = right - pointer.x;
      break;
    case "middle-right":
      width = pointer.x - startBox.x;
      break;
    case "bottom-left":
      x = pointer.x;
      width = right - pointer.x;
      height = pointer.y - startBox.y;
      break;
    case "bottom-center":
      height = pointer.y - startBox.y;
      break;
    case "bottom-right":
      width = pointer.x - startBox.x;
      height = pointer.y - startBox.y;
      break;
  }

  if (width < MIN_SIZE) {
    if (anchor.includes("left")) {
      x = right - MIN_SIZE;
    }
    width = MIN_SIZE;
  }
  if (height < MIN_SIZE) {
    if (anchor.includes("top")) {
      y = bottom - MIN_SIZE;
    }
    height = MIN_SIZE;
  }

  if (keepRatio && startBox.width > 0 && startBox.height > 0) {
    const ratio = startBox.width / startBox.height;
    const isCorner =
      !anchor.startsWith("middle") && !anchor.endsWith("center");
    if (isCorner) {
      if (Math.abs(width - startBox.width) >= Math.abs(height - startBox.height)) {
        height = width / ratio;
        if (anchor.includes("top")) {
          y = bottom - height;
        }
      } else {
        width = height * ratio;
        if (anchor.includes("left")) {
          x = right - width;
        }
      }
    }
  }

  return {x, y, width, height};
};

/**
 * 将节点可视包围盒从 oldBox 调整到 newBox。
 * 与 Konva.Transformer 一致：通过 scaleX/scaleY + 位置偏移实现，并触发 transform 事件。
 */
const applyBoxToNodes = (
  nodes: Konva.Node[],
  oldBox: RectTransformerBox,
  newBox: RectTransformerBox,
  ignoreStroke = false,
) => {
  if (!nodes.length || oldBox.width === 0 || oldBox.height === 0) return;

  const scaleX = newBox.width / oldBox.width;
  const scaleY = newBox.height / oldBox.height;

  nodes.forEach((node) => {
    const clientRect = node.getClientRect({
      skipShadow: true,
      skipStroke: ignoreStroke,
    });
    const parent = node.getParent();
    if (!parent) return;

    const inverse = parent.getAbsoluteTransform().copy().invert();
    const localTopLeft = inverse.point({x: newBox.x, y: newBox.y});
    const originTopLeft = inverse.point({x: clientRect.x, y: clientRect.y});

    if (ignoreStroke) {
      applyStrokeScaleEnabled([node], false);
    }

    node.scaleX(node.scaleX() * scaleX);
    node.scaleY(node.scaleY() * scaleY);
    node.x(node.x() + (localTopLeft.x - originTopLeft.x));
    node.y(node.y() + (localTopLeft.y - originTopLeft.y));
    node.fire("transform");
  });
};

/**
 * 可实例化的 Transformer，API 对齐 Konva.Transformer：
 *
 * ```ts
 * const tr = new Transformer({ nodes: [rect], ignoreStroke: true });
 * layer.add(tr);
 * ```
 *
 * draggable 为 true 时，包围盒内部区域可拖拽，拖拽会同步移动附着节点
 * （并在节点上触发 dragmove / dragend）。注意此时包围盒会拦截其下节点的点击事件。
 */
export class RectTransformer extends Konva.Group {
  private _attachedNodes: Konva.Node[] = [];
  private _box: RectTransformerBox | null = null;
  private _back: Konva.Rect | null = null;
  private _border: Konva.Rect | null = null;
  private _anchors: Map<RectAnchorName, Konva.Rect> = new Map();
  private _transforming: {
    anchor: RectAnchorName;
    startBox: RectTransformerBox;
  } | null = null;
  private _selfDragStart: {
    groupPosition: {x: number; y: number};
    groupAbsolutePosition: {x: number; y: number};
    nodeAbsolutePositions: {x: number; y: number}[];
  } | null = null;

  private _rotateEnabled = false;
  private _anchorsEnabled = true;
  private _displayEnabled = true;
  private _ignoreStroke = false;
  private _enabledAnchors: RectAnchorName[] = ALL_ANCHORS;
  private _borderEnabled = true;
  private _borderStroke = "#0096ff";
  private _borderStrokeWidth = 1;
  private _borderDash: number[] | undefined;
  private _anchorSize = 8;
  private _anchorStroke = "#0096ff";
  private _anchorStrokeWidth = 1;
  private _anchorFill = "#ffffff";
  private _padding = 0;
  private _keepRatio = false;
  private _boundBoxFunc?: (
    oldBox: RectTransformerBox,
    newBox: RectTransformerBox,
  ) => RectTransformerBox;

  constructor(config: RectTransformerConfig = {}) {
    const {
      nodes,
      rotateEnabled = false,
      anchorsEnabled = true,
      displayEnabled = true,
      ignoreStroke = false,
      enabledAnchors = ALL_ANCHORS,
      borderEnabled = true,
      borderStroke = "#0096ff",
      borderStrokeWidth = 1,
      borderDash,
      anchorSize = 8,
      anchorStroke = "#0096ff",
      anchorStrokeWidth = 1,
      anchorFill = "#ffffff",
      padding = 0,
      keepRatio = false,
      boundBoxFunc,
      ...groupConfig
    } = config;

    super(groupConfig);

    this._rotateEnabled = rotateEnabled;
    this._anchorsEnabled = anchorsEnabled;
    this._displayEnabled = displayEnabled;
    this._ignoreStroke = ignoreStroke;
    this._enabledAnchors = enabledAnchors;
    this._borderEnabled = borderEnabled;
    this._borderStroke = borderStroke;
    this._borderStrokeWidth = borderStrokeWidth;
    this._borderDash = borderDash;
    this._anchorSize = anchorSize;
    this._anchorStroke = anchorStroke;
    this._anchorStrokeWidth = anchorStrokeWidth;
    this._anchorFill = anchorFill;
    this._padding = padding;
    this._keepRatio = keepRatio;
    this._boundBoxFunc = boundBoxFunc;

    this._buildUI();
    this._bindSelfDrag();

    if (nodes?.length) {
      this.nodes(nodes);
    } else {
      this.visible(false);
    }

    this.on("destroy", () => {
      this._detachNodeListeners();
      this.getStage()?.off(`.${DRAG_NS}`);
    });
  }

  nodes(): Konva.Node[];
  nodes(nodes: Konva.Node[]): this;
  nodes(nodes?: Konva.Node[]): Konva.Node[] | this {
    if (nodes === undefined) {
      return this._attachedNodes;
    }

    this._detachNodeListeners();
    this._attachedNodes = nodes;

    if (this._ignoreStroke && nodes.length) {
      applyStrokeScaleEnabled(nodes, false);
    }

    this._attachNodeListeners();
    this.forceUpdate();
    return this;
  }

  forceUpdate() {
    this._box = getNodesClientRect(this._attachedNodes, this._ignoreStroke);
    this._updateUI();
    this.getLayer()?.batchDraw();
  }

  ignoreStroke(): boolean;
  ignoreStroke(value: boolean): this;
  ignoreStroke(value?: boolean): boolean | this {
    if (value === undefined) {
      return this._ignoreStroke;
    }
    this._ignoreStroke = value;
    if (value && this._attachedNodes.length) {
      applyStrokeScaleEnabled(this._attachedNodes, false);
    } else if (!value && this._attachedNodes.length) {
      applyStrokeScaleEnabled(this._attachedNodes, true);
    }
    this.forceUpdate();
    return this;
  }

  displayEnabled(): boolean;
  displayEnabled(value: boolean): this;
  displayEnabled(value?: boolean): boolean | this {
    if (value === undefined) {
      return this._displayEnabled;
    }
    this._displayEnabled = value;
    this._updateUI();
    return this;
  }

  anchorsEnabled(): boolean;
  anchorsEnabled(value: boolean): this;
  anchorsEnabled(value?: boolean): boolean | this {
    if (value === undefined) {
      return this._anchorsEnabled;
    }
    this._anchorsEnabled = value;
    this._updateUI();
    return this;
  }

  enabledAnchors(): RectAnchorName[];
  enabledAnchors(anchors: RectAnchorName[]): this;
  enabledAnchors(anchors?: RectAnchorName[]): RectAnchorName[] | this {
    if (anchors === undefined) {
      return this._enabledAnchors;
    }
    this._enabledAnchors = anchors;
    this._rebuildAnchors();
    this._updateUI();
    return this;
  }

  keepRatio(): boolean;
  keepRatio(value: boolean): this;
  keepRatio(value?: boolean): boolean | this {
    if (value === undefined) {
      return this._keepRatio;
    }
    this._keepRatio = value;
    return this;
  }

  private _buildUI() {
    // 透明命中区域：draggable 时提供整块可拖拽的 hit 区域（Group 自身无法被命中）
    this._back = new Konva.Rect({
      name: "back",
      fill: "transparent",
      listening: this.draggable(),
    });
    this._back.on("mouseenter", (evt) => {
      if (!this.draggable()) return;
      const container = evt.target.getStage()?.container();
      if (container) container.style.cursor = "move";
    });
    this._back.on("mouseleave", (evt) => {
      if (this._transforming || this._selfDragStart) return;
      const container = evt.target.getStage()?.container();
      if (container) container.style.cursor = "default";
    });
    this.add(this._back);

    this._border = new Konva.Rect({
      stroke: this._borderStroke,
      strokeWidth: this._borderStrokeWidth,
      dash: this._borderDash,
      listening: false,
      name: "border",
    });
    this.add(this._border);
    this._rebuildAnchors();
  }

  private _rebuildAnchors() {
    this._anchors.forEach((anchor) => anchor.destroy());
    this._anchors.clear();

    this._enabledAnchors.forEach((name) => {
      const anchor = new Konva.Rect({
        name,
        width: this._anchorSize,
        height: this._anchorSize,
        fill: this._anchorFill,
        stroke: this._anchorStroke,
        strokeWidth: this._anchorStrokeWidth,
        hitStrokeWidth: 12,
      });

      anchor.on("mouseenter", (evt) => {
        const container = evt.target.getStage()?.container();
        if (container) container.style.cursor = ANCHOR_CURSORS[name];
      });

      anchor.on("mouseleave", (evt) => {
        if (this._transforming) return;
        const container = evt.target.getStage()?.container();
        if (container) container.style.cursor = "default";
      });

      anchor.on("mousedown", (evt) => this._handleAnchorMouseDown(name, evt));

      this._anchors.set(name, anchor);
      this.add(anchor);
    });
  }

  private _paddedBox(): RectTransformerBox | null {
    if (!this._box) return null;
    return {
      x: this._box.x - this._padding,
      y: this._box.y - this._padding,
      width: this._box.width + this._padding * 2,
      height: this._box.height + this._padding * 2,
    };
  }

  private _updateUI() {
    const padded = this._paddedBox();
    const show =
      this._displayEnabled && this._attachedNodes.length > 0 && padded != null;

    this.visible(show);
    if (!show || !padded) return;

    if (this._back) {
      this._back.listening(this.draggable());
      this._back.setAttrs({
        x: padded.x,
        y: padded.y,
        width: padded.width,
        height: padded.height,
      });
    }

    if (this._border) {
      this._border.visible(this._borderEnabled);
      this._border.setAttrs({
        x: padded.x,
        y: padded.y,
        width: padded.width,
        height: padded.height,
        stroke: this._borderStroke,
        strokeWidth: this._borderStrokeWidth,
        dash: this._borderDash,
      });
    }

    this._anchors.forEach((anchor, name) => {
      const pos = getAnchorPosition(padded, name);
      anchor.visible(this._anchorsEnabled);
      anchor.setAttrs({
        x: pos.x - this._anchorSize / 2,
        y: pos.y - this._anchorSize / 2,
        width: this._anchorSize,
        height: this._anchorSize,
      });
    });
  }

  /**
   * Group 被拖拽时（需要 draggable: true），把位移同步到附着节点。
   * UI 子节点使用绝对坐标绘制，因此拖拽结束后将 Group 位置复位并重算。
   */
  private _bindSelfDrag() {
    this.on(`dragstart.${SELF_DRAG_NS}`, () => {
      this._selfDragStart = {
        groupPosition: this.position(),
        groupAbsolutePosition: this.getAbsolutePosition(),
        nodeAbsolutePositions: this._attachedNodes.map((node) =>
          node.getAbsolutePosition(),
        ),
      };
      this._attachedNodes.forEach((node) => node.fire("dragstart"));
    });

    this.on(`dragmove.${SELF_DRAG_NS}`, () => {
      const start = this._selfDragStart;
      if (!start) return;

      const abs = this.getAbsolutePosition();
      const dx = abs.x - start.groupAbsolutePosition.x;
      const dy = abs.y - start.groupAbsolutePosition.y;

      this._attachedNodes.forEach((node, index) => {
        const origin = start.nodeAbsolutePositions[index];
        node.setAbsolutePosition({x: origin.x + dx, y: origin.y + dy});
        node.fire("dragmove");
      });
      this.getLayer()?.batchDraw();
    });

    this.on(`dragend.${SELF_DRAG_NS}`, () => {
      const start = this._selfDragStart;
      if (!start) return;
      this._selfDragStart = null;

      this.position(start.groupPosition);
      this._attachedNodes.forEach((node) => node.fire("dragend"));
      this.forceUpdate();
    });

    this.on(`draggableChange.${SELF_DRAG_NS}`, () => {
      this._back?.listening(this.draggable());
    });
  }

  private _attachNodeListeners() {
    const onNodeChange = () => {
      if (this._transforming || this._selfDragStart) return;
      this.forceUpdate();
    };

    this._attachedNodes.forEach((node) => {
      node.on(`dragmove.${EVENT_NS}`, onNodeChange);
      node.on(`dragend.${EVENT_NS}`, onNodeChange);
      node.on(`transform.${EVENT_NS}`, onNodeChange);
      node.on(`transformend.${EVENT_NS}`, onNodeChange);
    });
  }

  private _detachNodeListeners() {
    this._attachedNodes.forEach((node) => {
      node.off(`.${EVENT_NS}`);
    });
  }

  private _handleAnchorMouseDown(
    anchor: RectAnchorName,
    e: Konva.KonvaEventObject<MouseEvent>,
  ) {
    e.cancelBubble = true;
    if (!this._box) return;

    this._transforming = {
      anchor,
      startBox: {...this._box},
    };

    const stage = e.target.getStage();
    if (!stage) return;

    const onMove = () => {
      const transforming = this._transforming;
      if (!transforming) return;

      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      let nextBox = resizeBoxByAnchor(
        transforming.startBox,
        transforming.anchor,
        pointer,
        this._keepRatio,
      );

      if (this._boundBoxFunc) {
        nextBox = this._boundBoxFunc(transforming.startBox, nextBox);
      }

      const currentBox = getNodesClientRect(
        this._attachedNodes,
        this._ignoreStroke,
      );
      if (!currentBox) return;

      applyBoxToNodes(
        this._attachedNodes,
        currentBox,
        nextBox,
        this._ignoreStroke,
      );
      this._box = nextBox;
      this._updateUI();
      this.getLayer()?.batchDraw();
    };

    const onUp = () => {
      stage.off(`.${DRAG_NS}`);
      this._attachedNodes.forEach((node) => {
        node.fire("transformend");
      });
      this._transforming = null;
      this.forceUpdate();

      const container = stage.container();
      if (container) container.style.cursor = "default";
    };

    stage.on(`mousemove.${DRAG_NS}`, onMove);
    stage.on(`mouseup.${DRAG_NS}`, onUp);
  }
}

export default RectTransformer;
