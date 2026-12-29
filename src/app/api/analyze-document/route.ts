import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured in environment variables.' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    let fileBuffer: Buffer;
    let mimeType = 'application/pdf';

    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      }
      mimeType = file.type || 'application/pdf';
      const arrayBuffer = await file.arrayBuffer();
      fileBuffer = Buffer.from(arrayBuffer);
    } else {
      const body = await request.json();
      const { fileUrl, fileBase64, mimeType: customMime } = body;

      if (customMime) mimeType = customMime;

      if (fileBase64) {
        fileBuffer = Buffer.from(fileBase64, 'base64');
      } else if (fileUrl) {
        const fileRes = await fetch(fileUrl);
        if (!fileRes.ok) {
          return NextResponse.json({ error: 'Failed to fetch file from URL' }, { status: 400 });
        }
        const arrayBuffer = await fileRes.arrayBuffer();
        fileBuffer = Buffer.from(arrayBuffer);
      } else {
        return NextResponse.json(
          { error: 'No file provided (file, fileBase64, or fileUrl required)' },
          { status: 400 }
        );
      }
    }

    const base64Data = fileBuffer.toString('base64');

    const prompt = `Analyze this service/inspection document (PDF/image) and extract the following information into a valid JSON object with these exact keys:
- "tytulPrzegladu" (string): Title or type of review/inspection (tytuĹ‚ przeglÄ…du)
- "nazwaFirmySerwisowej" (string): Name of the service company that performed the inspection (nazwa firmy serwisowej)
- "dataPrzegladu" (string): Date when the review was performed (data przeglÄ…du, YYYY-MM-DD format if possible)
- "dataNastepnegoPrzegladu" (string): Date of the next review or expiry date (data nastÄ™pnego przeglÄ…du/waĹĽnoĹ›ci, YYYY-MM-DD format if possible)
- "kategoriaUrzadzenia" (string): Category of the equipment being inspected (kategoria urzÄ…dzenia)

Return ONLY valid JSON without markdown code blocks or any other text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        },
        {
          text: prompt,
        },
      ],
    });

    const responseText = response.text || '';

    let jsonStr = responseText.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```json?\s*/, '').replace(/\s*```$/, '');
    }

    let parsedData;
    try {
      parsedData = JSON.parse(jsonStr);
    } catch (e) {
      parsedData = { rawText: responseText };
    }

    return NextResponse.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('Error analyzing document:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error during document analysis' },
      { status: 500 }
    );
  }
}
