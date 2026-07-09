import './App.css'
import {
  LabelDesigner,
  StudioPanel,
  ResourcesPanel,
  WorkbenchPanel,
  ViewportWidget
} from "@trionesdev/label-designer-react";

function App() {


  return (
    <>
      <LabelDesigner>
        <StudioPanel>
          <ResourcesPanel></ResourcesPanel>
          <WorkbenchPanel>
            <ViewportWidget></ViewportWidget>
          </WorkbenchPanel>
        </StudioPanel>
      </LabelDesigner>
    </>
  )
}

export default App
