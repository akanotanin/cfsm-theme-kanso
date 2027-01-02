/**
 * 平台适配开关：同一份源码两个构建目标。
 *   · 默认（`__CFSM__ === false`）：Monitor 主题（原 kanso，行为逐字不变）
 *   · `vite build --mode cfsm`：CF-Server-Monitor 主题
 *
 * 共享组件只从这里拿"会因平台而异"的那几样东西（API、实时节点、路由、旗子地址、
 * 后台入口、站点信息、深浅色跟随来源）。所有 Monitor 分支都直接包着原有实现，
 * 没有改动行为。
 */
import { api as monitorApi, useNodes as useMonitorNodes, type Node } from "@/lib/api"

import { cfsmApi } from "@/cfsm/api"
import { useCfsmNodes } from "@/cfsm/nodes"
import { nodeIdOf, uuidOfNodeId } from "@/cfsm/ids"
import { hashDetailUrl, hashListUrl, readHashQuery, readNodeKey, replaceHashQuery } from "@/cfsm/route"
import { adminUrl as cfsmAdminUrl, flagSrc as cfsmFlagSrc, useCfsmConfig } from "@/cfsm/site"

export type NodesHook = {
  nodes: Node[] | null
  error: string | null
  closed: boolean
  stalled: boolean
  retry: () => void
  paused?: boolean
  resume?: () => void
  dismiss?: () => void
}

/** 构建期常量：本仓库默认构建（Monitor）为 false；`--mode cfsm` 为 true。 */
export const IS_CFSM: boolean = __CFSM__

/* ------------------------------------------------------------------ 数据 */

export const api = __CFSM__ ? cfsmApi : monitorApi

function useMonitorNodesCompat(_openId?: number | null): NodesHook {
  const r = useMonitorNodes()
  return { nodes: r.nodes, error: r.error, closed: r.closed, stalled: false, retry: r.reload }
}
export const useNodes: (openId?: number | null) => NodesHook = __CFSM__ ? useCfsmNodes : useMonitorNodesCompat

/* ------------------------------------------------------------------ 站点身份 */

function useMonitorSiteInfo(): { version: string; authorization: boolean } | null {
  return null
}
function useCfsmSiteInfo(): { version: string; authorization: boolean } | null {
  const cfg = useCfsmConfig()
  return cfg ? { version: cfg.version, authorization: cfg.authorization } : null
}
/** 站点级信息：CFSM 版给页脚「Powered by」带 version；Monitor 版没有。 */
export const useSiteInfo = __CFSM__ ? useCfsmSiteInfo : useMonitorSiteInfo

/** 站点明暗（CFSM 的 `preferred_theme`）：Monitor 版没有这一层，恒为「随系统」。 */
function useMonitorSiteTheme(): "system" | "dark" | "light" {
  return "system"
}
function useCfsmSiteTheme(): "system" | "dark" | "light" {
  const cfg = useCfsmConfig()
  const pref = cfg?.preferred_theme
  return pref === "dark" || pref === "light" ? pref : "system"
}
export const useSiteTheme: () => "system" | "dark" | "light" = __CFSM__ ? useCfsmSiteTheme : useMonitorSiteTheme

export const ADMIN_URL: string = __CFSM__ ? cfsmAdminUrl() : "/admin/"
export const REPO_URL: string = __CFSM__
  ? "https://github.com/akanotanin/cfsm-theme-kanso"
  : "https://github.com/akanotanin/monitor-theme-kanso"
export const SITE_KIND: string = __CFSM__ ? "CFSM" : "MONITOR"
export const SITE_KIND_LABEL: string = __CFSM__ ? "CF-Server-Monitor 主题" : "Monitor 探针主题"
export const SITE_ICON_FALLBACK: string = __CFSM__ ? "./assets/favicon.svg" : "/favicon.svg"

export function flagSrc(code: string): string {
  return __CFSM__ ? cfsmFlagSrc(code) : `/flags/${code}.svg?v=4`
}

/* ------------------------------------------------------------------ 路由 */

/** 当前地址里的详情节点数字 id（Monitor 的 `/node/<id>` / CFSM 的 `#/server/<uuid>`）。 */
export function readRouteId(): number | null {
  if (__CFSM__) {
    const key = readNodeKey()
    return key ? nodeIdOf(key) : null
  }
  const match = location.pathname.match(/^\/node\/(\d+)/)
  return match ? Number(match[1]) : null
}

/** 地址里的查询串（`?tab=latency`）：Monitor 在 `location.search`，CFSM 在 hash 里。 */
export function readRouteQuery(): URLSearchParams {
  return __CFSM__ ? readHashQuery() : new URLSearchParams(location.search)
}

/** 切页签时把 `?tab=latency` 写回地址（replace，不新增历史条目）。 */
export function replaceRouteTab(tab: "latency" | null): void {
  if (__CFSM__) {
    replaceHashQuery((p) => {
      if (tab === "latency") p.set("tab", "latency")
      else p.delete("tab")
    })
    return
  }
  const url = new URL(location.href)
  if (tab === "latency") url.searchParams.set("tab", "latency")
  else url.searchParams.delete("tab")
  // ★原样带回 history.state（App 写的 `{ detailFromList: true }`）。
  history.replaceState(history.state, "", url)
}

export function listUrl(): string {
  return __CFSM__ ? hashListUrl() : "/"
}

export function detailUrl(id: number, tab: "latency" | null = null): string {
  if (__CFSM__) return hashDetailUrl(uuidOfNodeId(id) ?? String(id), tab)
  return `/node/${id}${tab ? `?tab=${tab}` : ""}`
}

/** 后退/前进（以及 CFSM 下的手改 hash）都要重新同步路由。 */
export function onRouteChange(cb: () => void): () => void {
  addEventListener("popstate", cb)
  if (__CFSM__) addEventListener("hashchange", cb)
  return () => {
    removeEventListener("popstate", cb)
    if (__CFSM__) removeEventListener("hashchange", cb)
  }
}
