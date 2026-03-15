const express = require('express');
const path = require('path');
const fs = require('fs');
const axios = require('axios');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── AI Helper (Ollama) ───────────────────────────────────────────────────────

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const MODEL = 'qwen3-vl:4b';

async function askAI(scenario) {
  const prompt = `
You are an expert Playwright automation engineer. 
Scenario: "${scenario}"

Generate two items in JSON format:
1. "plan": A detailed Markdown test plan with Objective, Steps, and Success Criteria. Use bolding and lists.
2. "script": A complete, standalone Playwright TypeScript script that implements the scenario. 
   - Use @playwright/test.
   - Use robust locators (getByRole, getByLabel, getByText, or semantic selectors).
   - Log important data (like table rows or search results) to console.
   - Handle alerts and frames if mentioned (use page.on('dialog') and page.frameLocator).
   - Include clear comments.

Response MUST be a single JSON object with "plan" and "script" keys. No extra text, no markdown code blocks in the JSON.
JSON:
`;

  try {
    const response = await axios.post(OLLAMA_URL, {
      model: MODEL,
      prompt: prompt,
      stream: false,
      format: 'json'
    }, { timeout: 45000 });

    const content = JSON.parse(response.data.response);
    return content;
  } catch (error) {
    console.error('AI Generation failed, falling back to regex:', error.message);
    return null;
  }
}

// ── Scenario parser (Fallback) ───────────────────────────────────────────────

function parseScenario(scenario) {
  const s = scenario.toLowerCase();
  const urlMatch = scenario.match(/(https?:\/\/[^\s,]+)|([a-z0-9]+\.[a-z]{2,})/i);
  let url = urlMatch ? urlMatch[0] : null;
  if (url && !url.startsWith('http')) url = 'https://' + url;

  const userMatch = scenario.match(/(?:username|user|login as|log in as|with user)[:\s"]+([^\s",]+)/i);
  const username = userMatch ? userMatch[1] : null;

  const passMatch = scenario.match(/(?:password|pass)[:\s"]+([^\s",]+)/i);
  const password = passMatch ? passMatch[1] : null;

  const isAmazon = /amazon/i.test(scenario);
  const isFlipkart = /flipkart/i.test(scenario);
  const isLogin   = /login|sign.?in|auth|credential/.test(s);
  const isSearch  = /search|find|query|look for/.test(s);
  const isNav     = /navigate|go to|visit|open/.test(s);
  const isForm    = /form|fill|submit|enter/.test(s);
  const isVerify  = /verify|check|assert|confirm|expect|should/.test(s);
  const isDashboard = /dashboard|home|landing/.test(s);
  const isLogout  = /logout|log.?out|sign.?out/.test(s);

  const searchMatch = scenario.match(/(?:search|find|look for)\s+(?:for\s+)?["']?([^"',.\n]+?)["']?(?:\s+on|\s+in|\s+at|\s*$)/i);
  const searchTerm = searchMatch ? searchMatch[1].trim() : (isAmazon ? 'Samsung' : null);

  const clickMatch = scenario.match(/click(?:s|ing)?\s+(?:on\s+)?["']?([^"',.\n]+?)["']?(?:\s+button|\s+link|\s+tab)?\s*(?:and|then|,|\.|$)/i);
  const clickTarget = clickMatch ? clickMatch[1].trim() : null;

  const selectMatch = scenario.match(/select\s+(.+?)\s+from\s+(.+?)(?:\s+checkboxes|\s+options|\s+list|$)/i);
  const selectData = selectMatch ? {
    items: selectMatch[1].split(/,|\s+and\s+/).map(i => i.trim()).filter(Boolean),
    context: selectMatch[2].trim()
  } : null;

  const tableMatch = scenario.match(/(?:print|extract|get|show)\s+(?:details|data|content|rows)\s+from\s+["']?([^"',.\n]+?)["']?(?:\s+table|\s*$)/i);
  const tableTarget = tableMatch ? tableMatch[1].trim() : null;

  const isAlert = /alert|popup|dialog|prompt|confirm/i.test(s);
  const alertAction = /accept|confirm|ok/i.test(s) ? 'accept' : (/cancel|dismiss/i.test(s) ? 'dismiss' : 'handle');
  const alertText = scenario.match(/enter\s+["']?([^"']+)["']?\s+(?:in|into)\s+(?:the\s+)?prompt/i)?.[1];

  const frameMatch = scenario.match(/(?:in|inside|to)\s+(?:the\s+)?frame\s+["']?([^"',.\n]+?)["']?/i);
  const frameTarget = frameMatch ? frameMatch[1].trim() : null;

  const dateMatch = scenario.match(/(?:select|enter|set)\s+date\s+["']?([^"',.\n]+?)["']?/i);
  const targetDate = dateMatch ? dateMatch[1].trim() : null;

  const sliderMatch = scenario.match(/set\s+slider\s+to\s+["']?([^"',.\n]+?)["']?/i);
  const sliderValue = sliderMatch ? sliderMatch[1].trim() : null;

  const isWindow = /window|tab|popup/i.test(s) && /open|switch|new/i.test(s);

  const describeGroup = inferDescribeGroup(scenario);
  const testName = scenario.length > 80 ? scenario.substring(0, 80) + '...' : scenario;

  return {
    url, username, password, isLogin, isSearch, isNav, isForm,
    isVerify, isDashboard, isLogout, searchTerm, clickTarget,
    describeGroup, testName, isAmazon, isFlipkart, selectData, tableTarget,
    isAlert, alertAction, alertText, frameTarget, targetDate, sliderValue, isWindow
  };
}

function inferDescribeGroup(scenario) {
  const s = scenario.toLowerCase();
  if (/login|sign.?in|auth/i.test(s))  return 'Authentication';
  if (/flight|travel|trip|book/i.test(s)) return 'Flight Search';
  if (/search|find/i.test(s))          return 'Search Functionality';
  if (/form|submit/i.test(s))          return 'Form Submission';
  if (/logout|sign.?out/i.test(s))     return 'Logout';
  if (/navigate|go to|visit/i.test(s)) return 'Navigation';
  if (/table|data|extract/i.test(s))   return 'Data Extraction';
  if (/alert|frame|window/i.test(s))   return 'Advanced Interactions';
  return 'Application Tests';
}

// ── Fallback Test Plan Generator ─────────────────────────────────────────────

function generatePlan(scenario) {
  const p = parseScenario(scenario);
  let plan = `# Test Plan: ${p.testName}\n\n`;
  plan += `## Objective\nAutomate the scenario: "${scenario}"\n\n`;
  plan += `## Steps\n`;
  let step = 1;
  if (p.url) plan += `${step++}. **Navigate** to [${p.url}](${p.url})\n`;
  if (p.isAlert) plan += `${step++}. **Listen** for browser dialogs for ${p.alertAction} action\n`;
  if (p.isLogin) plan += `${step++}. **Login** using credentials: ${p.username || '[username]'} / ${p.password || '[password]'}\n`;
  if (p.selectData) plan += `${step++}. **Select** items: ${p.selectData.items.join(', ')}\n`;
  if (p.tableTarget) plan += `${step++}. **Extract** data from "${p.tableTarget}" table\n`;
  plan += `${step++}. **Take Screenshot**\n`;
  return plan;
}

// ── Fallback Script Generator ────────────────────────────────────────────────

function generateScript(scenario) {
  const p = parseScenario(scenario);
  const lines = [
    `import { test, expect } from '@playwright/test';`,
    `test('${p.testName}', async ({ page }) => {`,
    p.url ? `  await page.goto('${p.url}');` : '',
    `  await page.screenshot({ path: 'test-results/screenshot.png' });`,
    `});`
  ];
  return lines.join('\n');
}

// ── API ──────────────────────────────────────────────────────────────────────

app.post('/api/generate', async (req, res) => {
  const { scenario } = req.body;
  if (!scenario || !scenario.trim()) return res.status(400).json({ error: 'Scenario text is required' });
  
  const aiResult = await askAI(scenario.trim());
  if (aiResult && aiResult.script && aiResult.plan) {
    fs.writeFileSync(path.join(__dirname, 'tests', 'generated.spec.ts'), aiResult.script, 'utf8');
    return res.json({ script: aiResult.script, plan: aiResult.plan });
  }

  const text = scenario.trim();
  const script = generateScript(text);
  const plan = generatePlan(text);
  fs.writeFileSync(path.join(__dirname, 'tests', 'generated.spec.ts'), script, 'utf8');
  res.json({ script, plan });
});

app.post('/api/generate-from-plan', async (req, res) => {
  const { plan } = req.body;
  if (!plan || !plan.trim()) return res.status(400).json({ error: 'Plan text is required' });

  const aiResult = await askAI(`Apply these plan changes to the script: ${plan.trim()}`);
  if (aiResult && aiResult.script) {
    fs.writeFileSync(path.join(__dirname, 'tests', 'generated.spec.ts'), aiResult.script, 'utf8');
    return res.json({ script: aiResult.script });
  }

  const scenario = plan.replace(/[#*`1-9\.-]/g, ' ').replace(/\s+/g, ' ').trim();
  const script = generateScript(scenario);
  fs.writeFileSync(path.join(__dirname, 'tests', 'generated.spec.ts'), script, 'utf8');
  res.json({ script });
});

const PORT = 3456;
app.listen(PORT, () => console.log(`Generator running at http://localhost:${PORT}`));
