# @trionesdev/label-designer-react

标签打印设计器 React 组件：拖拽设计、属性编辑、撤销重做、导出图片与打印。

## 使用

```tsx
import {useState} from "react";
import {
  LabelDesigner, StudioPanel, ResourcesPanel, ResourceGroup, WorkbenchPanel,
  ToolbarWidget, ViewportWidget, SettingsPanel,
  Label, Text, Rect, Circle, Line, QrCode, Barcode, Image,
  type ILdSchema,
} from "@trionesdev/label-designer-react";
import {Form, FormItem, Input, NumberPicker, Select, Switch} from "@trionesdev/formily-antd";

const App = () => {
  const [value, setValue] = useState<ILdSchema>({
    'component-name': 'Label',
    'component-props': {w: 100, h: 60},
    children: [],
  })

  return <LabelDesigner value={value} onChange={setValue}>
    <StudioPanel>
      <ResourcesPanel>
        <ResourceGroup title="组件" columns={2} sources={[Text, Rect, Circle, QrCode, Barcode, Image, Line]}/>
      </ResourcesPanel>
      <WorkbenchPanel components={{Label, Text, Rect, Circle, QrCode, Barcode, Image, Line}}>
        <ToolbarWidget/>
        <ViewportWidget/>
      </WorkbenchPanel>
      <SettingsPanel
        components={{Form, FormItem, Input, NumberPicker, Select, Switch}}
        formProps={{layout: 'vertical'}}
      />
    </StudioPanel>
  </LabelDesigner>
}
```

内置组件的属性面板依赖 `FormItem`、`Input`（含 `Input.TextArea`）、`NumberPicker`、`Select`、`Switch`，需通过 `SettingsPanel` 的 `components` 提供。

## 数据与单位

- 坐标、宽高、线宽的单位均为 **mm**，字号单位为 **pt**。
- `x` / `y` 位于节点顶层，相对标签左上角；其余属性位于 `component-props`。
- `w` / `h` 是旋转后的外框尺寸，`rotation` 仅支持 0 / 90 / 180 / 270。
- 直线以 `x` / `y` 为起点，`endX` / `endY` 为终点相对起点的偏移。

## 导出与打印

`ToolbarWidget` 已内置导出和打印按钮。需要在组件外调用时，传入自己的引擎实例：

```tsx
const [engine] = useState(() => new LabelDesignerEngine())

<LabelDesigner engine={engine}>...</LabelDesigner>

engine.operation.getSchema()       // 当前数据
engine.toDataURL({dpi: 300})       // PNG data URL
await engine.print({dpi: 600})     // 浏览器打印，纸张为标签尺寸
```

图片所在服务器不支持 CORS 时，画布可以显示但无法导出或打印，建议使用本地图片（以 data URL 保存）。

## 快捷键

焦点在画布时可用：

| 按键 | 操作 |
| --- | --- |
| `Ctrl+Z` / `Ctrl+Y` | 撤销 / 重做 |
| `Ctrl+C` / `Ctrl+V` / `Ctrl+D` | 复制 / 粘贴 / 创建副本 |
| `Delete` | 删除 |
| 拖动元素 | 自动吸附标签和其他元素的边缘、中线并显示辅助线，按住 `Alt` 临时关闭 |
| 方向键 / `Shift`+方向键 | 移动 0.5 mm / 5 mm |
| `Shift`+拖动直线端点 | 吸附为水平或垂直 |
| 滚轮 / `Ctrl`+滚轮 | 平移 / 缩放画布 |

## 自定义组件

用 `BoxNode`（矩形外框）或 `NodeGroup`（任意形状）包裹图形，即可获得选中、拖拽、缩放能力：

```tsx
export const Star: LdFC<any> = ({x, y, w, h}) => (
  <BoxNode x={x} y={y} w={w} h={h}>
    {(width, height) => <Ellipse x={width / 2} y={height / 2} radiusX={width / 2} radiusY={height / 2} fill="black"/>}
  </BoxNode>
)
Star.Resource = DesignerCore.createResource([{
  name: 'Star',
  title: '自定义',
  schema: {'component-name': 'Star', 'component-props': {w: 20, h: 20}},
  designerProps: {
    // 可选：由值决定显示的组件在此定义“内容”区块，不设置则面板只显示“属性”
    valueSchema: {type: 'object', properties: {/* Formily Schema */}},
    propsSchema: {type: 'object', properties: {/* Formily Schema */}},
  },
  transformer: {type: 'plane'},
}])
```
