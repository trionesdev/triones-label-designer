import './App.css'
import type {ILabelField, ILdSchema} from "@trionesdev/label-designer-react";
import {
  LabelDesigner,
  StudioPanel,
  ResourcesPanel,
  ResourceGroup,
  WorkbenchPanel,
  ToolbarWidget,
  ViewportWidget,
  Label,
  Text,
  Rect,
  Circle,
  QrCode,
  Barcode, Image, Line
} from "@trionesdev/label-designer-react";
import {useState} from "react";
import {AntdSettingsPanel} from "./AntdSettingsPanel.tsx";
import {SchemaDialog} from "./SchemaDialog.tsx";
import {BatchPrintDialog} from "./BatchPrintDialog.tsx";

const STORAGE_KEY = 'label-designer-demo'

// 实际项目中由业务提供
const FIELDS: ILabelField[] = [
  {label: '资产名称', value: 'assetName'},
  {label: '资产编号', value: 'assetNo'},
  {label: '使用人', value: 'user.name'},
  {label: '图片', value: 'photo'},
]

// 坐标与尺寸单位均为 mm
const DEFAULT_LABEL: ILdSchema = {
  'component-name': 'Label',
  'component-props': {w: 100, h: 60},
  children: [
    {
      'component-name': 'Text',
      x: 5,
      y: 5,
      'component-props': {value: '资产标签', w: 60, h: 8, fontSize: 16, fontWeight: 'bold'}
    },
    {
      'component-name': 'Line',
      x: 5,
      y: 15,
      'component-props': {endX: 90, endY: 0}
    },
    {
      'component-name': 'Barcode',
      field: 'assetNo',
      x: 5,
      y: 35,
      'component-props': {value: 'ZC20260001', w: 55, h: 18}
    },
    {
      'component-name': 'QrCode',
      x: 70,
      y: 28,
      'component-props': {value: 'https://example.com', w: 25, h: 25}
    }
  ]
}

const loadLabel = (): ILdSchema => {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved ? JSON.parse(saved) : DEFAULT_LABEL
}

function App() {

  const [data, setData] = useState<ILdSchema>(loadLabel)

  const handleChange = (value: ILdSchema) => {
    setData(value)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  }

  return (
    <LabelDesigner value={data} onChange={handleChange} fields={FIELDS}>
      <StudioPanel>
        <ResourcesPanel>
          <ResourceGroup title={`组件`} columns={2} sources={[Text, Rect, Circle, QrCode, Barcode, Image, Line]}/>
        </ResourcesPanel>
        <WorkbenchPanel components={{Label, Text, Rect, Circle, QrCode, Barcode, Image, Line}}>
          <ToolbarWidget>
            <BatchPrintDialog template={data}/>
            <SchemaDialog value={data}/>
            <button type="button" onClick={() => handleChange(DEFAULT_LABEL)}>重置示例</button>
          </ToolbarWidget>
          <ViewportWidget/>
        </WorkbenchPanel>
        <AntdSettingsPanel/>
      </StudioPanel>
    </LabelDesigner>
  )
}

export default App
