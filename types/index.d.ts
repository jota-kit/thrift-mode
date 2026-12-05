export type Route = 'haiku' | 'sonnet' | 'keep'

export type Decision = { at: number; desc: string; route: Route; why: string }

declare module 'claude-code' {
  interface PluginState {
    'thrift-mode': { isOn: boolean; log: Shaped<Decision[]> }
  }
}
