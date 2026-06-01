const OPENAI_URL = "https://api.openai.com/v1/responses";
const DEFAULT_MODEL = "gpt-4o-mini";

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "只支持 POST 请求。" });
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "服务器还没有设置 OPENAI_API_KEY。" });
    return;
  }

  const question = String(req.body?.question || "").trim();
  if (!question) {
    res.status(400).json({ error: "问题不能为空。" });
    return;
  }

  try {
    const response = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
        input: [
          {
            role: "system",
            content:
              "你是小伴学 AI，一个耐心、温柔、适合小学生使用的中文学习助手。直接回答孩子的问题，但不要替孩子完成整份作业；遇到数学题要给步骤，遇到英语要给发音提示，回答简短清楚。",
          },
          {
            role: "user",
            content: question,
          },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || "OpenAI 接口请求失败。";
      res.status(response.status).json({ error: message });
      return;
    }

    const answer =
      data.output_text ||
      data.output?.flatMap((item) => item.content || [])
        .map((part) => part.text || "")
        .join("")
        .trim();

    res.status(200).json({ answer: answer || "我已经收到问题，但这次没有生成文字答案。" });
  } catch (error) {
    res.status(500).json({ error: error.message || "服务器调用 AI 失败。" });
  }
};
