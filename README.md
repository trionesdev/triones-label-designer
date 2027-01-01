# Triones Label Designer

基于 React 与 Konva 的标签打印设计器：拖拽排版，编辑属性，按物理尺寸导出或打印。

[在线体验](https://trionesdev.github.io/triones-label-designer/)

## 功能

- **组件**：文本、矩形、圆形、直线、条形码、二维码、图片，并支持自定义组件
- **编辑**：拖拽、对齐辅助线与吸附、缩放、90° 旋转、对齐、层级、复制粘贴、撤销重做、快捷键
- **画布**：毫米标尺、平移、缩放、适应画布
- **属性面板**：基于 Formily Schema，与画布双向同步，表单组件由使用方提供
- **输出**：JSON 数据、PNG 图片、浏览器打印（纸张为标签尺寸）
- **业务数据**：组件绑定字段，用数据填充模板，无需打开设计器即可预览和批量打印

## 包结构

| 目录 | 说明 |
| --- | --- |
| [packages/label-designer-react](packages/label-designer-react/README.md) | `@trionesdev/label-designer-react`，设计器 React 组件，业务项目使用这个包 |
| [packages/label-designer-core](packages/label-designer-core/README.md) | `@trionesdev/label-designer-core`，与框架无关的 Konva 变换器 |
| [examples/label-designer-react-demo](examples/label-designer-react-demo) | 基于 Ant Design 表单组件的示例 |

用法、数据格式、快捷键和自定义组件见 [React 包文档](packages/label-designer-react/README.md)。

## 本地开发

需要 pnpm 11（^11.0.9）。

```bash
pnpm install
pnpm run build
pnpm --filter label-designer-react-demo dev
```

示例引用的是各包的构建产物（`dist`），因此首次运行前必须先构建。修改源码后需重新构建对应的包；如果示例仍报模块解析失败，重启示例的开发服务即可。

| 命令 | 说明 |
| --- | --- |
| `pnpm run build` | 按依赖顺序构建所有包和示例 |
| `pnpm run check:types` | 检查 React 包的类型，需先构建 core |
| `pnpm --filter label-designer-react-demo lint` | 检查示例代码 |

推送到 `main` 后，[GitHub Actions](.github/workflows/gh-pages.yml) 会自动构建示例并发布到在线体验页面。

## 发布

版本由 Lerna 管理：

| 命令 | 说明 |
| --- | --- |
| `pnpm run version:beta` | 生成 beta 预发布版本 |
| `pnpm run release` | 更新版本并发布到 npm |

## License

MIT
