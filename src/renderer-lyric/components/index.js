const componentModules = import.meta.glob('./**/*.vue', { eager: true })

const vueFileRxp = /\.vue$/

const toPascalCase = str => str
  .split(/[^a-zA-Z0-9]+/)
  .filter(Boolean)
  .map(part => part.charAt(0).toUpperCase() + part.slice(1))
  .join('')

export default app => {
  Object.entries(componentModules).forEach(([fileName, componentConfig]) => {
    const filePath = fileName.replace(/^\.\//, '')

    if (!filePath.split('/').every((path, index, arr) => {
      const char = path.charAt(0)
      return vueFileRxp.test(path) || char.toUpperCase() !== char || arr[index + 1] == 'index.vue'
    })) return

    let componentName = toPascalCase(filePath.replace(/\.\w+$/, ''))

    if (componentName.endsWith('Index')) componentName = componentName.replace(/Index$/, '')

    app.component(componentName, componentConfig.default || componentConfig)
  })
}
