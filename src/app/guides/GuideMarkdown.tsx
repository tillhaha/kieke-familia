// src/app/guides/GuideMarkdown.tsx
// Renders a guide's markdown (GitHub-flavoured: tables, task lists, strikethrough).
// Used by the public page (server) and the editor preview (client). Raw HTML is not rendered.
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import styles from "./guides.module.css"

export function GuideMarkdown({ markdown }: { markdown: string }) {
  return (
    <div className={styles.prose}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ children }) => (
            <div className={styles.tableWrap}>
              <table>{children}</table>
            </div>
          ),
          a: ({ href, children }) => {
            const external = !!href && /^https?:\/\//.test(href)
            return (
              <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {children}
              </a>
            )
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  )
}
