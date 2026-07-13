import './App.css'
import type { ILdSchema } from "@trionesdev/label-designer-react";
import {
  LabelDesigner,
  StudioPanel,
  ResourcesPanel,
  WorkbenchPanel,
  ViewportWidget,
  LabelCanvas,
  Text,
  Rect
} from "@trionesdev/label-designer-react";
import {useEffect, useState} from "react";


function App() {

  const [data, setData] = useState<ILdSchema>()

  useEffect(() => {
      setData( {
        'component-name': 'LabelCanvas',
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
          <ResourcesPanel></ResourcesPanel>
          <WorkbenchPanel components={{LabelCanvas,Text,Rect}}>
            <ViewportWidget></ViewportWidget>
          </WorkbenchPanel>
        </StudioPanel>
      </LabelDesigner>
    </>
  )
}

export default App
