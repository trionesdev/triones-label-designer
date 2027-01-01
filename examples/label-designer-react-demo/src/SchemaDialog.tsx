import type {ILdSchema} from "@trionesdev/label-designer-react";
import {DemoDialog} from "./DemoDialog.tsx";

/** 展示当前标签数据 */
export const SchemaDialog = ({value}: { value: ILdSchema }) => (
  <DemoDialog title="标签内容" trigger="查看内容">
    <pre tabIndex={0}>{JSON.stringify(value, null, 2)}</pre>
  </DemoDialog>
)
