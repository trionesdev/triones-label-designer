/** 跟踪内容的异步加载与无效状态，供导出 / 打印前检查 */
export class RenderStatus {
  private loading = new Set<symbol>()
  private problems = new Map<symbol, string>()
  private waiters: (() => void)[] = []

  /** 标记开始加载，返回结束函数 */
  beginLoading() {
    const key = Symbol()
    this.loading.add(key)
    return () => {
      this.loading.delete(key)
      if (this.loading.size === 0) this.waiters.splice(0).forEach((resolve) => resolve())
    }
  }

  /** 登记一个问题，返回撤销函数 */
  addProblem(message: string) {
    const key = Symbol()
    this.problems.set(key, message)
    return () => {
      this.problems.delete(key)
    }
  }

  getProblems() {
    return Array.from(this.problems.values())
  }

  /** 等待全部加载结束；超时则抛出异常 */
  whenLoaded(timeout: number): Promise<void> {
    if (this.loading.size === 0) return Promise.resolve()
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('图片加载超时')), timeout)
      this.waiters.push(() => {
        clearTimeout(timer)
        resolve()
      })
    })
  }
}
