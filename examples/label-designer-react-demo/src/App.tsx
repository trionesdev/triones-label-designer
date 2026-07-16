import './App.css'
import type {ILdSchema} from "@trionesdev/label-designer-react";
import {
  LabelDesigner,
  StudioPanel,
  ResourcesPanel,
  ResourceGroup,
  WorkbenchPanel,
  ViewportWidget,
  Label,
  Text,
  Rect,
  Circle,
  QrCode,
  Barcode, Image, Line
} from "@trionesdev/label-designer-react";
import {useEffect, useState} from "react";
import {AntdSettingsPanel} from "./AntdSettingsPanel.tsx";


function App() {

  const [data, setData] = useState<ILdSchema>()

  useEffect(() => {
    setData({
      'component-name': 'Label',
      'component-props': {
        width: 1000,
        height: 600,
      },
      children: [
        {
          'component-name': 'Text',
          'component-props': {
            text: 'sss'
          }
        },
        {
          'id': 'test1111',
          'component-name': 'Rect',
          'component-props': {
            width: 100,
            height: 100
          }
        }
      ]
    })
  }, []);

  return (
    <>
      <LabelDesigner value={data}>
        <StudioPanel>
          <ResourcesPanel>
            <ResourceGroup title={`组件`} columns={2} sources={[Text, Rect, Circle, QrCode, Barcode, Image, Line]}/>
          </ResourcesPanel>
          <WorkbenchPanel components={{Label, Text, Rect, Circle, QrCode, Barcode, Image, Line}}>
            <ViewportWidget/>
          </WorkbenchPanel>
          <AntdSettingsPanel/>
        </StudioPanel>
      </LabelDesigner>
    </>
  )
}

export default App
