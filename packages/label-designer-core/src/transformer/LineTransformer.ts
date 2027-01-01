import Konva from "konva";

export type LineOrientation = "horizontal" | "vertical";

export type LineEndpoints = {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
};

export type LineAnchorName = "start" | "end";

export type LineTransformerConfig = Konva.ContainerConfig & {
  nodes?: Konva.Node[];
  /** 强制方向；不传则可自由拖拽两端点 */
  orientation?: LineOrientation;
  anchorsEnabled?: boolean;
  /**
   * 外部开关：为 false 时即使已附着节点也不显示（如悬浮预览 / 切换类型）。
   * 与 Konva.Node#visible 不同，forceUpdate 会尊重此开关。
   */
  displayEnabled?: boolean;
  borderStroke?: string;
  borderStrokeWidth?: number;
  anchorSize?: number;
  anchorStroke?: string;
  anchorStrokeWidth?: number;
  anchorFill?: string;
  minLength?: number;
};

const EVENT_NS = "transformerLine";

const findLineShape = (node: Konva.Node): Konva.Line | null => {
  if (node.getClassName() === "Line") {
    return node as Konva.Line;
  }
  if (node instanceof Konva.Group || node.getClassName() === "Group") {
    return (node as Konva.Group).findOne("Line") as Konva.Line | null;
  }
  return null;
};

/** 读取线段端点的舞台绝对坐标 */
const getLineEndpoints = (node: Konva.Node): LineEndpoints | null => {
  const line = findLineShape(node);
  if (!line) return null;

  const points = line.points();
  if (points.length < 4) return null;

  const transform = line.getAbsoluteTransform();
  const start = transform.point({x: points[0], y: points[1]});
  const end = transform.point({x: points[2], y: points[3]});

  return {
    startX: start.x,
    startY: start.y,
    endX: end.x,
    endY: end.y,
  };
};

/** 将舞台绝对端点写回节点（Group 位置 + Line 相对 points） */
const applyEndpointsToNode = (node: Konva.Node, endpoints: LineEndpoints) => {
  const line = findLineShape(node);
  if (!line) return;

  const parent = node.getParent();
  if (!parent) return;

  const inverse = parent.getAbsoluteTransform().copy().invert();
  const localStart = inverse.point({x: endpoints.startX, y: endpoints.startY});
  const localEnd = inverse.point({x: endpoints.endX, y: endpoints.endY});

  // 节点自身是 Group 时，把起点放在 Group 原点，Line 用相对终点
  if (node.getClassName() === "Group") {
    node.position({x: localStart.x, y: localStart.y});
    line.points([0, 0, localEnd.x - localStart.x, localEnd.y - localStart.y]);
  } else {
    // 节点本身就是 Line
    line.points([localStart.x, localStart.y, localEnd.x, localEnd.y]);
  }

  node.fire("transform");
};

const constrainEndpoints = (
  orientation: LineOrientation | undefined,
  anchor: LineAnchorName,
  pointer: {x: number; y: number},
  base: LineEndpoints,
  minLength: number,
): LineEndpoints => {
  let {startX, startY, endX, endY} = base;

  if (!orientation) {
    // 自由拖拽：端点可任意移动，仅保证最小长度
    if (anchor === "start") {
      startX = pointer.x;
      startY = pointer.y;
    } else {
      endX = pointer.x;
      endY = pointer.y;
    }

    const dx = endX - startX;
    const dy = endY - startY;
    const len = Math.hypot(dx, dy);
    if (len < minLength) {
      const angle = len === 0 ? 0 : Math.atan2(dy, dx);
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      if (anchor === "start") {
        startX = endX - ux * minLength;
        startY = endY - uy * minLength;
      } else {
        endX = startX + ux * minLength;
        endY = startY + uy * minLength;
      }
    }

    return {startX, startY, endX, endY};
  }

  if (orientation === "horizontal") {
    const y = (startY + endY) / 2;
    if (anchor === "start") {
      startX = pointer.x;
      startY = y;
      endY = y;
      if (Math.abs(endX - startX) < minLength) {
        startX = endX + (startX <= endX ? -minLength : minLength);
      }
    } else {
      endX = pointer.x;
      endY = y;
      startY = y;
      if (Math.abs(endX - startX) < minLength) {
        endX = startX + (endX >= startX ? minLength : -minLength);
      }
    }
  } else {
    const x = (startX + endX) / 2;
    if (anchor === "start") {
      startY = pointer.y;
      startX = x;
      endX = x;
      if (Math.abs(endY - startY) < minLength) {
        startY = endY + (startY <= endY ? -minLength : minLength);
      }
    } else {
      endY = pointer.y;
      endX = x;
      startX = x;
      if (Math.abs(endY - startY) < minLength) {
        endY = startY + (endY >= startY ? minLength : -minLength);
      }
    }
  }

  return {startX, startY, endX, endY};
};

/**
 * 可实例化的线段 Transformer，API 对齐 {@link Transformer}：
 *
 * ```ts
 * const tr = new LineTransformer({ nodes: [line], orientation: "horizontal" });
 * layer.add(tr);
 * ```
 */
export class LineTransformer extends Konva.Group {
  private _attachedNodes: Konva.Node[] = [];
  private _endpoints: LineEndpoints | null = null;
  private _border: Konva.Line | null = null;
  private _anchors: Map<LineAnchorName, Konva.Rect> = new Map();
  private _transforming: {
    anchor: LineAnchorName;
    startEndpoints: LineEndpoints;
    orientation: LineOrientation | undefined;
  } | null = null;

  private _orientation: LineOrientation | undefined;
  private _anchorsEnabled = true;
  private _displayEnabled = true;
  private _borderStroke = "#0096ff";
  private _borderStrokeWidth = 2;
  private _anchorSize = 8;
  private _anchorStroke = "#0096ff";
  private _anchorStrokeWidth = 1;
  private _anchorFill = "#ffffff";
  private _minLength = 5;
  private _stopTransform: (() => void) | null = null;

  constructor(config: LineTransformerConfig = {}) {
    const {
      nodes,
      orientation,
      anchorsEnabled = true,
      displayEnabled = true,
      borderStroke = "#0096ff",
      borderStrokeWidth = 2,
      anchorSize = 8,
      anchorStroke = "#0096ff",
      anchorStrokeWidth = 1,
      anchorFill = "#ffffff",
      minLength = 5,
      ...groupConfig
    } = config;

    super(groupConfig);

    this._orientation = orientation;
    this._anchorsEnabled = anchorsEnabled;
    this._displayEnabled = displayEnabled;
    this._borderStroke = borderStroke;
    this._borderStrokeWidth = borderStrokeWidth;
    this._anchorSize = anchorSize;
    this._anchorStroke = anchorStroke;
    this._anchorStrokeWidth = anchorStrokeWidth;
    this._anchorFill = anchorFill;
    this._minLength = minLength;

    this._buildUI();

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
    const node = this._attachedNodes[0];
    this._endpoints = node ? getLineEndpoints(node) : null;
    this._updateUI();
    this.getLayer()?.batchDraw();
  }

  orientation(): LineOrientation | undefined;
  orientation(value: LineOrientation | undefined): this;
  orientation(
    value?: LineOrientation | undefined,
  ): LineOrientation | undefined | this {
    if (arguments.length === 0) {
      return this._orientation;
    }
    this._orientation = value;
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

  minLength(): number;
  minLength(value: number): this;
  minLength(value?: number): number | this {
    if (value === undefined) {
      return this._minLength;
    }
    this._minLength = value;
    return this;
  }

  private _buildUI() {
    this._border = new Konva.Line({
      stroke: this._borderStroke,
      strokeWidth: this._borderStrokeWidth,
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

    (["start", "end"] as LineAnchorName[]).forEach((name) => {
      const anchor = new Konva.Rect({
        name,
        width: this._anchorSize,
        height: this._anchorSize,
        fill: this._anchorFill,
        stroke: this._anchorStroke,
        strokeWidth: this._anchorStrokeWidth,
        hitStrokeWidth: 12,
      });

      anchor.on("mouseenter", () => this._setCursor("crosshair"));
      anchor.on("mouseleave", () => {
        if (!this._transforming) this._setCursor("default");
      });
      anchor.on("mousedown touchstart", (evt) =>
        this._handleAnchorMouseDown(name, evt),
      );

      this._anchors.set(name, anchor);
      this.add(anchor);
    });
  }

  private _updateUI() {
    const show =
      this._displayEnabled &&
      this._attachedNodes.length > 0 &&
      this._endpoints != null;

    this.visible(show);
    if (!show || !this._endpoints) return;

    const {startX, startY, endX, endY} = this._endpoints;

    if (this._border) {
      this._border.setAttrs({
        points: [startX, startY, endX, endY],
        stroke: this._borderStroke,
        strokeWidth: this._borderStrokeWidth,
      });
    }

    this._anchors.forEach((anchor, name) => {
      const pos =
        name === "start"
          ? {x: startX, y: startY}
          : {x: endX, y: endY};
      anchor.visible(this._anchorsEnabled);
      anchor.setAttrs({
        x: pos.x - this._anchorSize / 2,
        y: pos.y - this._anchorSize / 2,
        width: this._anchorSize,
        height: this._anchorSize,
      });
    });
  }

  private _attachNodeListeners() {
    const onNodeChange = () => {
      if (this._transforming) return;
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
    anchor: LineAnchorName,
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent>,
  ) {
    e.cancelBubble = true;
    const stage = e.target.getStage();
    if (!this._endpoints || !stage) return;

    this._transforming = {
      anchor,
      startEndpoints: {...this._endpoints},
      orientation: this._orientation,
    };

    const onMove = (evt: MouseEvent | TouchEvent) => {
      const transforming = this._transforming;
      if (!transforming) return;

      stage.setPointersPositions(evt);
      let pointer = stage.getPointerPosition();
      if (!pointer) return;

      // 按住 Shift 时吸附为水平 / 垂直
      if (evt.shiftKey && !transforming.orientation) {
        const {startX, startY, endX, endY} = transforming.startEndpoints;
        const fixed =
          transforming.anchor === "start"
            ? {x: endX, y: endY}
            : {x: startX, y: startY};
        pointer =
          Math.abs(pointer.x - fixed.x) >= Math.abs(pointer.y - fixed.y)
            ? {x: pointer.x, y: fixed.y}
            : {x: fixed.x, y: pointer.y};
      }

      const next = constrainEndpoints(
        transforming.orientation,
        transforming.anchor,
        pointer,
        transforming.startEndpoints,
        this._minLength,
      );

      const node = this._attachedNodes[0];
      if (!node) return;

      applyEndpointsToNode(node, next);
      this._endpoints = next;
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
}

export default LineTransformer;
