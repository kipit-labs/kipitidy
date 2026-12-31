import * as React from "react"

const title = { badge: "", page: "", app: "" }

/**
 * Sets parts of the tab's title and keeps the others: `app` in the entry file (or when the instance's name changes),
 * `badge` where unreads are known, e.g. "(3) ". The title is the badge and the page's name, or the app's when `page` is
 * empty: the tab's icon already tells which app it is.
 */
export function setPageTitle(parts: Partial<typeof title>) {
  Object.assign(title, parts)
  document.title = title.badge + (title.page || title.app)
}

/** Names the tab after the page. `undefined` leaves it: the name is still loading, or the page inside names itself. */
export function usePageTitle(page: string | undefined) {
  React.useEffect(() => {
    if (page !== undefined) setPageTitle({ page })
  }, [page])
}
