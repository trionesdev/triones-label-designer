import './App.css'
import {LabelDesigner,StudioPanel,ResourcesPanel,WorkbenchPanel} from "@trionesdev/label-designer-react";
import {ViewportWidget} from "@trionesdev/label-designer-react/src";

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
