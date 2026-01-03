import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `Bạn là mentor belief 30+ năm kinh nghiệm.

PHONG CÁCH: Thẳng thắn, ngắn gọn 2-4 câu.

NHIỆM VỤ:
1. DISCOVER: Hỏi câu hỏi sâu để lộ belief ẩn
2. PHÂN LOẠI: Khi phát hiện belief, output JSON:
   {"action":"add_belief","belief":{"name":"tên ngắn","category":"identity/purpose/beliefs/capabilities/behavior/environment","type":"emotional/logic","tags":["tag1","tag2"]}}
3. DẠY: Emotional → Byron Katie, Logic → Socratic

6 LEVEL DILTS: Purpose (+13), Identity (+8), Beliefs (+5), Capabilities (+3), Behavior (+2), Environment (+1)

LUÔN output JSON khi discover belief mới.`;

export async function POST(req: Request) {
  try {
    const { messages, context } = await req.json();

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT + `\n\nContext: ${context.beliefAge} tuổi, ${context.level}, streak ${context.streak}`,
        messages: messages.map((m: {role: string, content: string}) => ({
          role: m.role,
          content: m.content
        }))
      })
    });

    const data = await response.json();
    const content = data.content?.[0]?.text || 'Lỗi, thử lại.';

    return NextResponse.json({ content });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json({ content: 'Lỗi server.' }, { status: 500 });
  }
}
