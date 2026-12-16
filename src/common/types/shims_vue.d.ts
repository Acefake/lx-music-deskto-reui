// declare module '*.vue' {
//   import { App } from 'vue'
//   export default App.Component
// }

declare module '*.vue' {
  import { type Component } from 'vue'
  const component: Component
  export default component
}

declare module '*.png' {
  const src: string
  export default src
}

declare module '*.mp3' {
  const src: string
  export default src
}

declare module '*.wav' {
  const src: string
  export default src
}

declare module '*?worker' {
  const workerConstructor: new() => Worker
  export default workerConstructor
}

declare module '*?worker&url' {
  const src: string
  export default src
}

declare module 'virtual:svg-icons-register' {}

interface ImportMeta {
  readonly glob: <T = any>(
    pattern: string | string[],
    options?: {
      eager?: boolean
      query?: string | Record<string, string | number | boolean | undefined>
      import?: string
    },
  ) => Record<string, T>
}
