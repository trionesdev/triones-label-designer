import {useState} from "react";
import type {ILdSchema} from "@trionesdev/label-designer-react";
import {LabelPreview, printLabels} from "@trionesdev/label-designer-react";
import {DemoDialog} from "./DemoDialog.tsx";

// 实际项目中由业务提供，每个对象对应一张标签
const DATA_LIST = [
  {assetName: '笔记本电脑', assetNo: 'ZC20260001', user: {name: '张三'}},
  {assetName: '显示器', assetNo: 'ZC20260002', user: {name: '李四'}},
  // 没有编号和使用人，显示模板中的默认内容
  {assetName: '打印机'},
]

/** 用示例数据预览并批量打印，不依赖设计器画布 */
export const BatchPrintDialog = ({template}: { template: ILdSchema }) => {
  const [printing, setPrinting] = useState(false)

  const handlePrint = async () => {
    setPrinting(true)
    try {
      await printLabels({template, dataList: DATA_LIST})
    } catch (e) {
      window.alert((e as Error).message)
    } finally {
      setPrinting(false)
    }
  }

  return <DemoDialog
    title="批量打印"
    trigger="批量打印"
    actions={<button type="button" disabled={printing} onClick={handlePrint}>打印全部</button>}
  >
    <div className="label-list">
      {DATA_LIST.map((data) => <LabelPreview key={data.assetName} template={template} data={data} width={400}/>)}
    </div>
  </DemoDialog>
}
