import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// twMerge 是**承重**的，别当「可以省掉的 8.5 KB gzip」删（2026-10-09 审计过一轮）：
// 几个调用点正是靠它裁决类冲突——Skeleton 的 `rounded-[3px]/rounded-full` 对基类
// `rounded-md`、Card 的 `gap-0` 对基类 `gap-6`、Badge 的 `font-normal` 对基类
// `font-semibold`。而生成样式表里的顺序**不站在覆盖方**（实测：
// rounded-[3px] < rounded-full < rounded-md、gap-0 < gap-6、font-normal < font-semibold），
// 删掉它这几处覆盖会静默失效。真要省这份字节，得先把这些调用点的冲突消掉，光删依赖不行。
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 悬浮层标题栏右上角圆键的同一副样式（详情 / 缺失节点 / 读取失败 / 加载骨架都认它）：
 * 透明底 + 细描边，悬停才浮出浅底。放在这里避免 App 与 NodeDetail 两处各写一份、改一漏一。
 */
export const DETAIL_HEAD_BUTTON =
  "tap tap-8 rounded-full border-border/80 bg-transparent text-muted-foreground shadow-none hover:bg-accent hover:text-foreground dark:bg-transparent"
