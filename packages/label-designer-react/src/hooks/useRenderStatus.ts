import {useLayoutEffect} from "react";
import {useLabelDesigner} from "./useLabelDesigner";
import {useTree} from "./useTree";

/** 组件有异步内容时调用：loading 为 true 期间，独立渲染会等待其完成 */
export const useRenderLoading = (loading: boolean) => {
  const status = useLabelDesigner()?.renderStatus
  useLayoutEffect(() => loading ? status?.beginLoading() : undefined, [status, loading])
}

/** 组件内容无法正确显示时调用：批量打印会因此中止并给出该信息 */
export const useRenderProblem = (message: string) => {
  const status = useLabelDesigner()?.renderStatus
  const title = useTree()?.title
  useLayoutEffect(
    () => status?.addProblem(title ? `${title}：${message}` : message),
    [status, title, message],
  )
}
