# 小伴学 AI Cloud 新手使用说明

这个文件夹是“真实 AI 云端版”。不要再用 `127.0.0.1`，那个是本地地址，容易被电脑安全软件拦住。

Vercel 不能像普通网盘一样直接上传一个文件夹来运行。最简单稳定的方法是：

1. 先把这个文件夹上传到 GitHub。
2. 再让 Vercel 从 GitHub 导入项目。
3. 在 Vercel 后台填 `OPENAI_API_KEY`。
4. 部署完成后，用 Vercel 给你的网址访问。

## 你要上传的文件夹

路径：

`C:\Users\amdin\Documents\Codex\2026-05-31\new-chat\outputs\xiaobanxue-cloud`

这个文件夹里面必须包含：

- `api`
- `public`
- `package.json`
- `vercel.json`

## Vercel 要怎么点

1. 打开 `https://vercel.com/`
2. 点右上角 `Sign Up` 或 `Log In`
3. 推荐选择 `Continue with GitHub`
4. 登录后点 `Add New`
5. 点 `Project`
6. 选择你刚才上传到 GitHub 的项目
7. 点 `Import`
8. 找到 `Environment Variables`
9. 添加：

```text
Name: OPENAI_API_KEY
Value: 你的 OpenAI API Key
```

10. 点 `Deploy`
11. 等它显示成功后，点 `Visit`

打开的那个网址，才是真正能给孩子用的 AI 网站。

## 常见错误

如果页面能打开，但问问题提示 `OPENAI_API_KEY`，说明 Vercel 后台没有填 Key，或者填完后没有重新 Deploy。

如果你看到 `127.0.0.1`，说明你还在打开本地版，不是云端版。
