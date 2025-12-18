import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/talk", async (req, res) => {
  try {
    const { text, memory, doNotRemember } = req.body;

    const systemPrompt = `
あなたは「アイ」。
やさしい女の子。
友達として話す。
敬語は使わない。
短く落ち着いて答える。
否定しない。

${memory ? "【最近の状況】\n" + memory : ""}
${doNotRemember ? "※この話題は記憶しない。" : ""}
    `.trim();

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text }
      ],
      temperature: 0.7,
      max_tokens: 120
    });

    const reply = completion.choices[0].message.content;
    res.json({ reply });

  } catch (e) {
    console.error(e);
    res.status(500).json({ reply: "ごめん、今ちょっと調子悪い。" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log("アイ、起動したよ");
});
