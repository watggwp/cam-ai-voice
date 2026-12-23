import { GoogleGenerativeAI } from "@google/generative-ai";

export const runtime = "nodejs";

function parseDataUrl(dataUrl: string) {
  const m = /^data:(.+);base64,(.*)$/.exec(dataUrl);
  if (!m) return null;
  return { mimeType: m[1], base64: m[2] };
}

export async function POST(req: Request) {
  try {
    const { imageDataUrl, coords } = await req.json();

    if (!imageDataUrl?.startsWith("data:image/")) {
      return Response.json({ error: "invalid image" }, { status: 400 });
    }

    const parsed = parseDataUrl(imageDataUrl);
    if (!parsed) {
      return Response.json({ error: "cannot parse image" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY not found");
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // ✅ รุ่นที่ใช้ได้แน่นอน
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
      // model: "gemini-3-flash-preview",
    });

    const lat = coords?.lat ?? null;
    const lon = coords?.lon ?? null;

    const prompt = `
คุณคือไกด์ AI
ดูภาพจากกล้องแล้วบอกว่า:
- นี่คือสถานที่อะไร
- ใช้ทำอะไร
- ความเป็นมาของสถานที่นี้ ตั้งแต่อต้นกำเนิดจนถึงปัจจุบัน (เป็นคำพูดที่เข้าใจง่าย ไม่ต้องเป็นทางการมากและไม่ต้องยาวเกินไป)
- ถ้าไม่มั่นใจ ให้บอกว่าไม่มั่นใจ

ถ้าเป็นอาหารให้บอกว่าคืออะไร มีลักษณะอย่างไร และมาจากที่ไหน
บอกวัตถุดิบหลักและรสชาติคร่าวๆ

พิกัดโดยประมาณ: lat=${lat}, lon=${lon}

ตอบเป็น JSON เท่านั้น รูปแบบนี้:
{
  "place_name": string | null,
  "what_it_does": string,
  "confidence": number (0..1),
  "user_message": string
}
`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: parsed.mimeType,
          data: parsed.base64,
        },
      },
    ]);

    let text = result.response.text().trim();

    // ลบ ```json ``` ถ้ามี
    text = text.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();

    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = {
        place_name: null,
        what_it_does: "",
        confidence: 0.1,
        user_message: "ขอโทษครับ ผมยังไม่สามารถระบุสถานที่จากภาพนี้ได้",
        raw: text,
      };
    }

    return Response.json(json);
  } catch (e: any) {
    console.error("IDENTIFY ERROR:", e);
    return Response.json(
      {
        place_name: null,
        what_it_does: "",
        confidence: 0,
        user_message: "ขอโทษครับ ระบบขัดข้องชั่วคราว",
        error: e?.message || String(e),
      },
      { status: 200 }
    );
  }
}
