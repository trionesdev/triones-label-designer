import Konva from "konva";

export type PlaneAnchorName =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type PlaneTransformerBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PlaneTransformerConfig = Konva.ContainerConfig & {
  nodes?: Konva.Node[];
  rotateEnabled?: boolean;
  anchorsEnabled?: boolean;
  /**
   * 为 true 时：拉伸后将 scale 烘焙进节点宽高并复位 scale，
   * 使描边宽度不随拉伸放大/缩小（且与 Transformer 边框贴合，无空隙）。
   * 不使用 strokeScaleEnabled。
   */
  ignoreStroke?: boolean;
  /**
   * 外部开关：为 false 时即使已附着节点也不显示（如悬浮预览 / 切换类型）。
   * 与 Konva.Node#visible 不同，forceUpdate 会尊重此开关。
   */
  displayEnabled?: boolean;
  enabledAnchors?: PlaneAnchorName[];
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
  boundBoxFunc?: (oldBox: PlaneTransformerBox, newBox: PlaneTransformerBox) => PlaneTransformerBox;
  /**
   * 受控拉伸：传入后不再直接修改节点，而是把目标包围盒（节点父级坐标系）交给外部，
   * 由外部更新数据并重新渲染。仅支持附着单个节点。
   */
  onResize?: (node: Konva.Node, box: PlaneTransformerBox) => void;
};

const ALL_ANCHORS: PlaneAnchorName[] = [
  "top-left",
  "top-center",
  "top-right",
  "middle-left",
  "middle-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const ANCHOR_CURSORS: Record<PlaneAnchorName, string> = {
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
const SELF_DRAG_NS = "transformerSelfDrag";

const getNodesClientRect = (
  nodes: Konva.Node[],
  skipStroke = false,
): PlaneTransformerBox | null => {
  if (!nodes.length) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  nodes.forEach((node) => {
    const rect = node.getClientRect({
      skipShadow: true,
      skipStroke,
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

/**
 * 将节点上的 scale 烘焙进几何尺寸并复位 scaleX/scaleY = 1，
 * 从而描边宽度保持逻辑值不变（视觉上也不随 scale 放大）。
 */
const bakeNodeScale = (node: Konva.Node) => {
  const scaleX = node.scaleX();
  const scaleY = node.scaleY();
  if (scaleX === 1 && scaleY === 1) return;

  if (node.hasChildren?.()) {
    (node as Konva.Container).getChildren().forEach((child) => {
      child.x(child.x() * scaleX);
      child.y(child.y() * scaleY);
      child.scaleX(child.scaleX() * scaleX);
      child.scaleY(child.scaleY() * scaleY);
      bakeNodeScale(child);
    });
  } else {
    const className = node.getClassName();
    if (className === "Circle") {
      const circle = node as Konva.Circle;
      const avg = (Math.abs(scaleX) + Math.abs(scaleY)) / 2;
      circle.radius(Math.max(MIN_SIZE / 2, circle.radius() * avg));
    } else if (className === "Ellipse") {
      const ellipse = node as Konva.Ellipse;
      ellipse.radiusX(Math.max(MIN_SIZE / 2, ellipse.radiusX() * Math.abs(scaleX)));
      ellipse.radiusY(Math.max(MIN_SIZE / 2, ellipse.radiusY() * Math.abs(scaleY)));
    } else if (typeof (node as Konva.Rect).width === "function") {
      const shape = node as Konva.Rect;
      shape.width(Math.max(MIN_SIZE, shape.width() * scaleX));
      shape.height(Math.max(MIN_SIZE, shape.height() * scaleY));
    }
  }

  node.scaleX(1);
  node.scaleY(1);
};

const getAnchorPosition = (box: PlaneTransformerBox, name: PlaneAnchorName) => {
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
  startBox: PlaneTransformerBox,
  anchor: PlaneAnchorName,
  pointer: {x: number; y: number},
  keepRatio: boolean,
): PlaneTransformerBox => {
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
 * ignoreStroke 时：按内容区缩放后烘焙 scale，使描边不随拉伸放大且与边框贴合。
 */
const applyBoxToNodes = (
  nodes: Konva.Node[],
  oldBox: PlaneTransformerBox,
  newBox: PlaneTransformerBox,
  ignoreStroke = false,
) => {
  if (!nodes.length || oldBox.width === 0 || oldBox.height === 0) return;

  const scaleX = newBox.width / oldBox.width;
  const scaleY = newBox.height / oldBox.height;
  // ignoreStroke：按内容区（不含描边）计量，烘焙后描边仍为固定宽度
  const skipStroke = ignoreStroke;

  nodes.forEach((node) => {
    const clientRect = node.getClientRect({
      skipShadow: true,
      skipStroke,
    });
    const parent = node.getParent();
    if (!parent) return;

    const inverse = parent.getAbsoluteTransform().copy().invert();
    const localTopLeft = inverse.point({x: newBox.x, y: newBox.y});
    const originTopLeft = inverse.point({x: clientRect.x, y: clientRect.y});

    node.scaleX(node.scaleX() * scaleX);
    node.scaleY(node.scaleY() * scaleY);
    node.x(node.x() + (localTopLeft.x - originTopLeft.x));
    node.y(node.y() + (localTopLeft.y - originTopLeft.y));

    if (ignoreStroke) {
      bakeNodeScale(node);
    }

    node.fire("transform");
  });
};

/** 将「含描边」的目标盒转为内容区目标盒，供 ignoreStroke 缩放使用 */
const toContentBox = (
  visualBox: PlaneTransformerBox,
  strokeW: number,
  strokeH: number,
): PlaneTransformerBox => ({
  x: visualBox.x + strokeW / 2,
  y: visualBox.y + strokeH / 2,
  width: Math.max(MIN_SIZE, visualBox.width - strokeW),
  height: Math.max(MIN_SIZE, visualBox.height - strokeH),
});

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
export class PlaneTransformer extends Konva.Group {
  private _attachedNodes: Konva.Node[] = [];
  private _box: PlaneTransformerBox | null = null;
  private _back: Konva.Rect | null = null;
  private _border: Konva.Rect | null = null;
  private _anchors: Map<PlaneAnchorName, Konva.Rect> = new Map();
  private _transforming: {
    anchor: PlaneAnchorName;
    startBox: PlaneTransformerBox;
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
  private _enabledAnchors: PlaneAnchorName[] = ALL_ANCHORS;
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
    oldBox: PlaneTransformerBox,
    newBox: PlaneTransformerBox,
  ) => PlaneTransformerBox;
  private _onResize?: PlaneTransformerConfig["onResize"];
  private _stopTransform: (() => void) | null = null;

  constructor(config: PlaneTransformerConfig = {}) {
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
      onResize,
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
    this._onResize = onResize;

    this._buildUI();
    this._bindSelfDrag();

    if (nodes?.length) {
      this.nodes(nodes);
    } else {
      this.visible(false);
    }
  }

  // Konva 的 destroy 不会触发 "destroy" 事件，需覆写以解除监听
  destroy() {
    this._stopTransform?.();
    this._detachNodeListeners();
    return super.destroy();
  }

  nodes(): Konva.Node[];
  nodes(nodes: Konva.Node[]): this;
  nodes(nodes?: Konva.Node[]): Konva.Node[] | this {
    if (nodes === undefined) {
      return this._attachedNodes;
    }

    this._detachNodeListeners();
    this._attachedNodes = nodes;

    this._attachNodeListeners();
    this.forceUpdate();
    return this;
  }

  forceUpdate() {
    // 自身拖拽期间 Group 已带位移，重算会导致边框重复偏移；拖拽结束后会再次更新
    if (this._selfDragStart) return;
    this._box = getNodesClientRect(this._attachedNodes, false);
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

  enabledAnchors(): PlaneAnchorName[];
  enabledAnchors(anchors: PlaneAnchorName[]): this;
  enabledAnchors(anchors?: PlaneAnchorName[]): PlaneAnchorName[] | this {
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
    this._back.on("mouseenter", () => {
      if (!this.draggable() || this._transforming) return;
      this._setCursor("move");
    });
    this._back.on("mouseleave", () => {
      if (this._transforming || this._selfDragStart) return;
      this._setCursor("default");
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

  private _setCursor(cursor: string) {
    const container = this.getStage()?.container();
    if (container) container.style.cursor = cursor;
  }

  private _rebuildAnchors() {
    this._anchors.forEach((anchor) => anchor.destroy());
    this._anchors.clear();

    this._enabledAnchors.forEach((name) => {
      const cursor = ANCHOR_CURSORS[name];
      const anchor = new Konva.Rect({
        name,
        width: this._anchorSize,
        height: this._anchorSize,
        fill: this._anchorFill,
        stroke: this._anchorStroke,
        strokeWidth: this._anchorStrokeWidth,
        hitStrokeWidth: 12,
      });

      anchor.on("mouseenter", () => {
        if (this._transforming) return;
        this._setCursor(cursor);
      });
      anchor.on("mouseleave", () => {
        if (this._transforming) return;
        this._setCursor("default");
      });
      anchor.on("mousedown touchstart", (evt) => this._handleAnchorMouseDown(name, evt));

      this._anchors.set(name, anchor);
      this.add(anchor);
    });
  }

  private _paddedBox(): PlaneTransformerBox | null {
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
      this._setCursor("move");
      this._attachedNodes.forEach((node) => node.fire("dragstart"));
    });

    this.on(`dragmove.${SELF_DRAG_NS}`, (e) => {
      const start = this._selfDragStart;
      if (!start) return;

      const abs = this.getAbsolutePosition();
      const dx = abs.x - start.groupAbsolutePosition.x;
      const dy = abs.y - start.groupAbsolutePosition.y;

      this._attachedNodes.forEach((node, index) => {
        const origin = start.nodeAbsolutePositions[index];
        node.setAbsolutePosition({x: origin.x + dx, y: origin.y + dy});
        node.fire("dragmove", {evt: e.evt});
      });

      // 外部可能在 dragmove 中修正节点位置（如吸附），外框需跟随节点的实际位移
      const first = this._attachedNodes[0]?.getAbsolutePosition();
      const origin = start.nodeAbsolutePositions[0];
      if (first && origin) {
        this.setAbsolutePosition({
          x: start.groupAbsolutePosition.x + first.x - origin.x,
          y: start.groupAbsolutePosition.y + first.y - origin.y,
        });
      }
      this.getLayer()?.batchDraw();
    });

    this.on(`dragend.${SELF_DRAG_NS}`, () => {
      const start = this._selfDragStart;
      if (!start) return;
      this._selfDragStart = null;

      this.position(start.groupPosition);
      this._attachedNodes.forEach((node) => node.fire("dragend"));
      this._setCursor("default");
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
    anchor: PlaneAnchorName,
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent>,
  ) {
    e.cancelBubble = true;
    const stage = e.target.getStage();
    if (!this._box || !stage) return;

    this._transforming = {
      anchor,
      startBox: {...this._box},
    };

    this._setCursor(ANCHOR_CURSORS[anchor]);

    const onMove = (evt: MouseEvent | TouchEvent) => {
      const transforming = this._transforming;
      if (!transforming) return;

      stage.setPointersPositions(evt);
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

      if (this._onResize) {
        this._resizeControlled(nextBox);
        return;
      }

      const visualBox = getNodesClientRect(this._attachedNodes, false);
      if (!visualBox) return;

      let oldBox = visualBox;
      let targetBox = nextBox;

      if (this._ignoreStroke) {
        const contentBox = getNodesClientRect(this._attachedNodes, true);
        if (!contentBox) return;
        const strokeW = visualBox.width - contentBox.width;
        const strokeH = visualBox.height - contentBox.height;
        oldBox = contentBox;
        targetBox = toContentBox(nextBox, strokeW, strokeH);
      }

      applyBoxToNodes(
        this._attachedNodes,
        oldBox,
        targetBox,
        this._ignoreStroke,
      );
      // 以实际可视包围盒更新，保证边框贴合描边（无空隙）
      this._box = getNodesClientRect(this._attachedNodes, false) ?? nextBox;
      this._updateUI();
      this.getLayer()?.batchDraw();
    };

    const stop = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchend", onUp);
      window.removeEventListener("touchcancel", onUp);
      this._transforming = null;
      this._stopTransform = null;
    };

    const onUp = () => {
      stop();
      this._attachedNodes.forEach((node) => {
        node.fire("transformend");
      });
      this._setCursor("default");
      this.forceUpdate();
    };

    // 监听 window，指针移出画布后仍可继续 / 正常结束
    this._stopTransform = stop;
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);
    window.addEventListener("touchcancel", onUp);
  }

  private _resizeControlled(nextBox: PlaneTransformerBox) {
    const node = this._attachedNodes[0];
    const parent = node?.getParent();
    if (!node || !parent) return;

    const inverse = parent.getAbsoluteTransform().copy().invert();
    const topLeft = inverse.point({
      x: nextBox.x,
      y: nextBox.y,
    });
    const bottomRight = inverse.point({
      x: nextBox.x + nextBox.width,
      y: nextBox.y + nextBox.height,
    });

    this._onResize?.(node, {
      x: topLeft.x,
      y: topLeft.y,
      width: bottomRight.x - topLeft.x,
      height: bottomRight.y - topLeft.y,
    });
  }
}

export default PlaneTransformer;
