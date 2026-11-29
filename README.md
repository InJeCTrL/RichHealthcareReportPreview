# Ruici体检报告预览

用于在Ruici报告查询页面预览当前账号下尚未公开的体检报告数据的油猴脚本。

## 安装

1. 浏览器安装并启用 Tampermonkey（油猴）。
2. 点击 **[安装脚本](https://raw.githubusercontent.com/InJeCTrL/RichHealthcareReportPreview/main/rich-report-preview.user.js)**，在油猴弹出的安装页面确认安装。
3. 登录 [Ruici报告查询](https://report-m.rich-healthcare.com/main)，刷新页面。
4. 点击标有 **“未公开 · 预览”** 的报告查看已有数据。

如果安装链接只显示源码，可在油猴中创建新脚本，将源码完整粘贴进去并保存。

## 功能

- 自动放开已归属当前账号、但尚未完成的体检报告入口。
- 未公开报告在列表中显示独立的黄色预览标记。
- 未公开报告详情页显示未审核预览提示，已发布报告不标注。
- 同时支持 XMLHttpRequest 和 fetch 请求。

## 工作原理与范围

脚本仅在 `https://report-m.rich-healthcare.com/*` 运行，本地修改接口响应中的报告列表 `wcbz` 和报告详情 `jcxx.status`，使前端允许展示服务端已返回的数据。

- 不修改服务端数据、检验数值或检查结论。
- 不绕过登录与报告绑定检查。
- 无法补齐服务端尚未返回的结果。
- 未审核数据可能不完整，不代表正式发布的体检报告。
- 网站更新可能导致脚本失效。

## 停用

在油猴中停用此脚本并刷新页面，即可恢复网站原有行为。
