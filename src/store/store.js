/**
 * 封装操作localstorage本地存储的方法
 * https://juejin.cn/post/7257039072362283067
 */
export const storage = {
  /**
   * 存储数据
   * @param {string} key 
   * @param {any} value 
   */
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
  },
  /**
   * 取出数据
   * @param {string} key 
   * @returns any
   */
  get(key) {
    const value = localStorage.getItem(key)
    if (value && value !== 'undefined' && value !== 'null') {
      return JSON.parse(value)
    }
    return key
  },
  /**
   * 删除数据
   * @param {string} key 
   */
  remove(key) {
    localStorage.removeItem(key)
  }
}
