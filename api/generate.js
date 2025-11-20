// api/generate.js
import OpenAI from 'openai';

export default async function handler(req, res) {
  // 1. 检查请求方法
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // 2. 获取密钥 (从 Vercel 环境变量读取)
  const apiKey = process.env.OPENAI_API_KEY; 
  const baseURL = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"; // 方便切换 DeepSeek

  if (!apiKey) {
    return res.status(500).json({ error: 'OpenAI API Key not configured' });
  }

  const openai = new OpenAI({
    apiKey: apiKey,
    baseURL: baseURL,
  });

  const { seed, type } = req.body;

  // 3. 定义提示词 Prompt
  // 根据用户点击的按钮不同，生成不同的词
  let systemPrompt = "You are an SEO expert for e-commerce.";
  let userPrompt = "";

  if (type === 'adj') {
    userPrompt = `List 15 high-converting adjectives or buying-intent words for the product category "${seed}". 
    Examples: Best, Cheap, Top-rated, Durable. 
    Output ONLY the words, separated by commas. No numbering.`;
  } else if (type === 'product') {
    userPrompt = `List 15 synonyms, related keywords, or niche variations for the product "${seed}". 
    Output ONLY the words, separated by commas. No numbering.`;
  }

  try {
    // 4. 调用 AI
    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      model: "gemini-2.5-pro-nothinking", // 或者 deepseek-chat
      temperature: 0.7,
    });

    const content = completion.choices[0].message.content;
    return res.status(200).json({ result: content });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error generating keywords' });
  }

}
