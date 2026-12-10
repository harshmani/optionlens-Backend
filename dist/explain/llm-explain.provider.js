"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var LlmExplainProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LlmExplainProvider = void 0;
const common_1 = require("@nestjs/common");
const explain_prompt_1 = require("./explain.prompt");
let LlmExplainProvider = LlmExplainProvider_1 = class LlmExplainProvider {
    constructor() {
        this.logger = new common_1.Logger(LlmExplainProvider_1.name);
    }
    async explain(input) {
        const provider = (process.env.LLM_PROVIDER || 'openai').toLowerCase();
        const apiKey = process.env.LLM_API_KEY?.trim();
        if (!apiKey) {
            throw new common_1.ServiceUnavailableException('LLM_API_KEY is not configured. Switch LLM_PROVIDER=mock or provide an API key.');
        }
        const userPrompt = (0, explain_prompt_1.buildExplainUserPrompt)(input);
        if (provider === 'gemini') {
            return this.callGemini(apiKey, userPrompt);
        }
        return this.callOpenAiCompatible(apiKey, userPrompt);
    }
    async callOpenAiCompatible(apiKey, userPrompt) {
        const baseUrl = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
        const model = process.env.LLM_MODEL || 'gpt-4o-mini';
        const response = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                temperature: 0.2,
                messages: [
                    { role: 'system', content: explain_prompt_1.EXPLAIN_SYSTEM_PROMPT },
                    { role: 'user', content: userPrompt },
                ],
            }),
        });
        if (!response.ok) {
            const text = await response.text();
            this.logger.error(`OpenAI-compatible API error (${response.status}): ${text}`);
            throw new common_1.ServiceUnavailableException('The LLM explanation service returned an error.');
        }
        const data = (await response.json());
        const content = data.choices?.[0]?.message?.content?.trim();
        if (!content) {
            throw new common_1.ServiceUnavailableException('The LLM explanation service returned an empty response.');
        }
        return {
            explanation: content,
            provider: 'openai',
            model,
        };
    }
    async callGemini(apiKey, userPrompt) {
        const model = process.env.LLM_MODEL || 'gemini-2.0-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: explain_prompt_1.EXPLAIN_SYSTEM_PROMPT }] },
                contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
                generationConfig: { temperature: 0.2 },
            }),
        });
        if (!response.ok) {
            const text = await response.text();
            this.logger.error(`Gemini API error (${response.status}): ${text}`);
            throw new common_1.ServiceUnavailableException('The Gemini explanation service returned an error.');
        }
        const data = (await response.json());
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (!content) {
            throw new common_1.ServiceUnavailableException('Gemini returned an empty response.');
        }
        return {
            explanation: content,
            provider: 'gemini',
            model,
        };
    }
};
exports.LlmExplainProvider = LlmExplainProvider;
exports.LlmExplainProvider = LlmExplainProvider = LlmExplainProvider_1 = __decorate([
    (0, common_1.Injectable)()
], LlmExplainProvider);
//# sourceMappingURL=llm-explain.provider.js.map