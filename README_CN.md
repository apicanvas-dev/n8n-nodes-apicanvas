# n8n-nodes-apicanvas（API画布 n8n 社区节点与自动化工作流模板）

**中文说明** | [English](./README.md)

面向短视频矩阵与 AI 内容工厂的 **n8n 社区节点代码＋2 套零安装直接导入的自动化工作流 JSON 模板**，统一接入 **[API画布（apihuabu.cc）](https://apihuabu.cc/)** 云端 600+ 文生视频、图生视频、2K/4K 超分、商业生图与 AI 音乐音效线路，支持 `requestKey` 幂等防重扣与 **失败/拒单 0 秒自动退币**。

## 零安装极速使用
1. 访问 **[https://apihuabu.cc/](https://apihuabu.cc/)** 注册（支持 Google 一键登录或邮箱注册）并创建 `sk-hb-...` API 密钥。
2. 在 n8n 环境变量中配置 `API_CANVAS_KEY`。
3. 直接导入 `workflows/` 目录下的任意 JSON 文件即可跑通自动生视频与并行配乐流水线。
