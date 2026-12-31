// src/app/week/KeepPosition.tsx
// List that keeps what is on screen in place when something above it is added or grows (earlier
// weeks, late calendar events, weather). Safari has no scroll anchoring, so it is done here for all
// browsers. A class because only getSnapshotBeforeUpdate can look at the page before it changes.
import { Component, createRef, type ReactNode } from "react"

type Snapshot = { el: Element; top: number } | null

/** Part of the screen covered by the sticky navbar */
const NAVBAR = 60

export class KeepPosition extends Component<{ className?: string; children: ReactNode }> {
  private list = createRef<HTMLDivElement>()

  /** First visible item; only children with an id count */
  getSnapshotBeforeUpdate(): Snapshot {
    for (const el of this.list.current?.children ?? []) {
      const { top, bottom } = el.getBoundingClientRect()
      if (el.id && bottom > NAVBAR) return { el, top }
    }
    return null
  }

  componentDidUpdate(_props: unknown, _state: unknown, before: Snapshot) {
    if (!before?.el.isConnected) return
    const moved = before.el.getBoundingClientRect().top - before.top
    if (moved) document.body.scrollTop += moved // <body> is the scroll container (globals.css)
  }

  render() {
    return <div ref={this.list} className={this.props.className}>{this.props.children}</div>
  }
}
