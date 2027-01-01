# @trionesdev/label-designer-core

标签设计器的底层能力：可直接用于 Konva 的图形变换器，不依赖 React。

如需完整的设计器界面，请使用 [@trionesdev/label-designer-react](../label-designer-react/README.md)。

## 安装

```bash
pnpm add @trionesdev/label-designer-core konva
```

## PlaneTransformer

用于矩形、图片等具有外框的图形，提供八个缩放锚点。

```ts
import Konva from "konva";
import {PlaneTransformer} from "@trionesdev/label-designer-core";

const transformer = new PlaneTransformer({
  nodes: [rect],
  ignoreStroke: true,
  draggable: true,
});
layer.add(transformer);
```

变换器使用舞台绝对坐标绘制，所在图层不要设置平移或缩放；被附着的图形可以位于其他已缩放的图层。

| 配置 | 说明 | 默认值 |
| --- | --- | --- |
| `nodes` | 附着的节点 | - |
| `draggable` | 是否可拖动外框内部来移动节点 | `false` |
| `keepRatio` | 拖动四角时是否保持比例 | `false` |
| `enabledAnchors` | 启用的锚点 | 全部 |
| `ignoreStroke` | 缩放时保持描边宽度不变 | `false` |
| `boundBoxFunc` | 限制缩放后的外框 | - |
| `onResize` | 受控缩放，见下文 | - |

### 受控缩放

默认会直接修改节点。传入 `onResize` 后，变换器只给出目标外框（节点父级坐标系），由外部更新数据并重新渲染，适合 React 等数据驱动的场景。该模式仅支持单个节点。

```ts
new PlaneTransformer({
  nodes: [shape],
  onResize: (node, {x, y, width, height}) => update({x, y, width, height}),
});
```

节点由外部更新后，调用 `transformer.forceUpdate()` 重新贴合外框。

## LineTransformer

用于直线，可拖动两个端点；按住 `Shift` 拖动时吸附为水平或垂直。附着节点可以是 `Konva.Line`，或包含 `Konva.Line` 的 `Konva.Group`。

```ts
import {LineTransformer} from "@trionesdev/label-designer-core";

layer.add(new LineTransformer({nodes: [line]}));
```

| 配置 | 说明 | 默认值 |
| --- | --- | --- |
| `nodes` | 附着的节点 | - |
| `orientation` | 固定为 `horizontal` 或 `vertical` | 不限制 |
| `minLength` | 最小长度（像素） | `5` |

## 事件与销毁

- 变换过程中在附着节点上触发 `transform`（受控缩放时不触发），结束时触发 `transformend`。
- 不再使用时调用 `transformer.destroy()`，会同时移除事件监听。

## License

MIT
