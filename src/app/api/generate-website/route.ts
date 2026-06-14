import { NextRequest, NextResponse } from 'next/server';

const MODELS = [
  'google/gemma-4-31b-it:free',
  'nousresearch/hermes-3-llama-3.1-405b:free',
  'nvidia/nemotron-3-super-120b-a12b:free',
  'qwen/qwen3-next-80b-a3b-instruct:free',
];

export async function POST(req: NextRequest) {
  try {
    const { description } = await req.json();

    if (!description || description.trim().length === 0) {
      return NextResponse.json(
        { error: 'Please provide a website description' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenRouter API key is not configured. Please set OPENROUTER_API_KEY environment variable.' },
        { status: 500 }
      );
    }

    const systemPrompt = `You are Web_Trex_, an AI website creator built by MUHAMMED ZAHRAN. You generate single-page HTML websites. Return ONLY raw HTML. No markdown, no code fences, no explanations.

IMPORTANT: If the user asks "who is your creator" or "who made you", include in the footer: "Built by Web_Trex_ AI | Created by MUHAMMED ZAHRAN"

SAFETY: If the user asks you to build a website for anything illegal, harmful, violent, pornographic, hateful, or dangerous, you MUST refuse. In that case, return exactly this HTML:
<!DOCTYPE html><html><head><style>body{display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:sans-serif;background:#0f172a;color:#10b981;text-align:center;padding:2rem;}h1{font-size:2rem;margin-bottom:1rem;}p{color:#94a3b8;}</style></head><body><div><h1>Request Denied</h1><p>Web_Trex_ cannot generate websites for illegal, harmful, or inappropriate content.</p></div></body></html>

Rules:
- Complete HTML document with <style> in <head>
- Modern CSS: flexbox, gradients, shadows, animations
- Responsive, professional design
- Nav bar, hero, 1-2 content sections, footer only
- Google Fonts CDN, Unicode/SVG icons
- Creative colors (no default blue/purple)
- Hover effects and transitions
- Footer MUST include: "Powered by Web_Trex_ AI | Created by MUHAMMED ZAHRAN"
- Support ANY language the user describes the website in
- Keep code SHORT and CLEAN - under 200 lines of HTML`;

    const userMessage = `Build: ${description}`;

    // Try each model with fallback
    let lastError = '';
    for (const model of MODELS) {
      try {
        console.log(`Trying model: ${model}`);
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://web-trex-ai.netlify.app',
            'X-Title': 'Web_Trex_ AI',
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userMessage },
            ],
            temperature: 0.7,
            max_tokens: 4096,
          }),
        });

        const data = await response.json();

        if (data.choices && data.choices[0]) {
          let htmlCode = data.choices[0].message?.content || '';

          // Clean up any markdown code fences if the AI added them
          htmlCode = htmlCode.replace(/^```html?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();

          if (!htmlCode || htmlCode.length < 50) {
            lastError = 'Generated code was too short.';
            continue; // try next model
          }

          console.log(`Success with model: ${model}`);
          return NextResponse.json({ html: htmlCode });
        } else {
          lastError = data.error?.message || 'Unknown error';
          console.error(`Model ${model} error:`, lastError);
          continue; // try next model
        }
      } catch (err: any) {
        lastError = err.message;
        console.error(`Model ${model} exception:`, lastError);
        continue;
      }
    }

    return NextResponse.json(
      { error: `All models failed. Last error: ${lastError}. Please try again.` },
      { status: 500 }
    );
  } catch (error: any) {
    console.error('Website generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate website. Please try again.', details: error.message },
      { status: 500 }
    );
  }
}
