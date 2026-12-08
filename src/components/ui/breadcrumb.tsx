import { IconChevronRight } from "@tabler/icons-react"
import { Fragment } from "react"

/** Breadcrumb from the library: 14px text, muted links, a 14px chevron between them. */
export function Breadcrumb({ items }: { items: { label: string; onClick?: () => void }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="text-muted-foreground flex items-center gap-2 text-sm">
        {items.map((item, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <li aria-hidden="true" className="flex">
                <IconChevronRight className="size-3.5" />
              </li>
            )}
            <li className="min-w-0">
              {item.onClick ? (
                <button type="button" onClick={item.onClick} className="focus-ring hover:text-foreground rounded-xs transition-colors">
                  {item.label}
                </button>
              ) : (
                <span aria-current="page" className="text-foreground block truncate">
                  {item.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  )
}
