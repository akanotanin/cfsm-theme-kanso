/**
 * CF-Server-Monitor 主题的路由约定：hash 路由，首页 `/#/`、详情页 `/#/server/<id>`。
 * 详情页的页签跟在 hash 里的查询串后面：`#/server/<uuid>?tab=latency`。
 * （CFSM 主题由 Worker 反代或静态托管，没有服务端路由可依赖，只能用 hash。）
 */

export type ListFilterState = { group: string | null; continent: string | null; region: string | null; q: string }

function hashParts(): { path: string; params: URLSearchParams } {
  const raw = location.hash.startsWith("#") ? location.hash.slice(1) : location.hash
  const cut = raw.indexOf("?")
  const pathPart = cut >= 0 ? raw.slice(0, cut) : raw
  const queryPart = cut >= 0 ? raw.slice(cut + 1) : ""
  const path = pathPart.startsWith("/") ? pathPart : `/${pathPart}`
  return { path, params: new URLSearchParams(queryPart) }
}

/** 当前 hash 里的路径（`/` 或 `/server/<uuid>`）。 */
export function readHashPath(): string {
  return hashParts().path
}

/** 详情页路由里的服务器 id（UUID）；首页 / 其它路径返回 null。 */
export function readNodeKey(): string | null {
  const m = /^\/server\/([^/]+)\/?$/.exec(readHashPath())
  if (!m) return null
  try {
    return decodeURIComponent(m[1])
  } catch {
    return m[1]
  }
}

/** hash 里的查询串（页签）。 */
export function readHashQuery(): URLSearchParams {
  return hashParts().params
}

/** 当前页签是不是「网络延迟」。 */
export function readTabParam(): "latency" | null {
  return readHashQuery().get("tab") === "latency" ? "latency" : null
}

/** 就地改 hash 里的查询串（replaceState，不新增历史条目）；路径默认沿用当前。 */
export function replaceHashQuery(mutate: (params: URLSearchParams) => void, path?: string): void {
  const cur = hashParts()
  const params = new URLSearchParams(cur.params)
  mutate(params)
  const qs = params.toString()
  const next = `#${path ?? cur.path}${qs ? `?${qs}` : ""}`
  // ★原样带回 history.state：App 打开悬浮层时写了 `{ detailFromList: true }`；传 `{}` 会抹掉它，
  //   关闭便走 replace 而不是 history.back()，历史里多留一条死记录。
  history.replaceState(history.state, "", next)
}

export function hashListUrl(): string {
  return "#/"
}

export function hashDetailUrl(key: string, tab: "latency" | null): string {
  const p = new URLSearchParams()
  if (tab) p.set("tab", tab)
  const qs = p.toString()
  return `#/server/${encodeURIComponent(key)}${qs ? `?${qs}` : ""}`
}
