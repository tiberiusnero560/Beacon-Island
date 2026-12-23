export function createStore() {
  let value,
    version = 0
  return {
    read: () => ({ value: structuredClone(value), version }),
    write: (v, next) => {
      if (v !== version) return false
      value = JSON.parse(JSON.stringify(next))
      version++
      return true
    },
  }
}
