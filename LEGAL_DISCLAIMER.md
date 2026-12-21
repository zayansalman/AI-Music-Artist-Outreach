# Legal Disclaimer & Acceptable Use

## 1. Nature of the Project

`music-ops` is a collection of Markdown prompts, Node.js scripts, and HTML templates. It is strictly a local execution tool. The maintainers do not host, deploy, or operate an AI system, nor do we provide API access to Large Language Models (LLMs).

Users download the code, run it on their own machines, and connect it to their own AI provider (Anthropic, OpenAI, or any other). The maintainers have no visibility into, control over, or responsibility for how the tool is used after download.

## 2. Data Privacy (GDPR)

The maintainers do not act as a Data Controller or Data Processor under GDPR or any other data protection regulation.

- All Personal Identifiable Information (PII) you input — bios, contact details, fee history, contracts — is processed locally on your machine.
- When you use an AI CLI tool (Claude Code, Codex, OpenCode), your data is sent directly to the AI provider you chose. Review their privacy policies.
- We do not collect analytics, telemetry, or usage data of any kind.
- API keys, credentials, and personal files are gitignored by default. Never commit them to a public fork.

## 3. AI Model Behavior

This tool interfaces with AI models via third-party CLI tools. The maintainers do not control these models and cannot guarantee their behavior.

- **Hallucinations:** AI models may fabricate plays, past shows, press quotes, credits or facts about a promoter or label. You must verify every generated pitch, bio and EPK before you send it.
- **Safety guardrails:** The default prompts instruct the AI never to send a pitch, demo or application and to stop before the final send. However, AI compliance is not guaranteed. If you use different models, modify the system prompts, or override the safety instructions, you accept full responsibility for the AI's actions.
- **Evaluation accuracy:** Opportunity scores and recommendations are AI-generated opinions, not professional, legal or financial advice. Have a lawyer read any contract. They should inform your judgment, not replace it.

## 4. Third-Party Platforms

music-ops reads public festival, label, grant and sync pages, and drafts messages for submission platforms and social networks.

- Users must comply with the Terms of Service of every platform they interact with.
- Do not use this tool to scrape platforms that prohibit automated access.
- Do not use this tool to spam promoters, labels or curators, or to mass-submit demos.
- Any consequences from ToS violations — including IP bans, account restrictions, or legal action from platforms — are solely the responsibility of the user.
- The maintainers actively reject contributions that facilitate ToS violations (see CONTRIBUTING.md).

## 5. Acceptable Use

music-ops is designed to help independent artists make better career decisions, not to automate away human judgment. Acceptable use includes:

- Scoring opportunities to prioritise your time
- Drafting pitches, bios and EPKs that you review and edit before sending
- Scanning public pages for open calls
- Tracking your submissions

Unacceptable use includes:

- Sending pitches or submissions without human review
- Scraping platforms that prohibit automated access
- Sending AI-generated content without verifying its accuracy
- Misrepresenting streams, followers, past shows or credits

## 6. EU AI Act

Because this tool runs locally, is free, and is open-source, the maintainers are not placing an AI system on the market or putting one into service under the EU AI Act. Users who deploy the tool in a commercial or organizational context should assess their own obligations under the AI Act.

## 7. Indemnification

By using music-ops, you agree to indemnify, defend, and hold harmless the authors, contributors, and any affiliated parties from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys' fees) arising from your use of this software, your violation of these terms, or your violation of any third-party terms of service.

## 8. Cost Responsibility

If you use paid AI providers (Anthropic API, OpenAI API, etc.), you are solely responsible for monitoring and managing your own token usage and associated costs. The maintainers are not responsible for unexpected charges.

## 9. MIT License

As stated in the [LICENSE](LICENSE) file:

> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## 10. Changes

This disclaimer may be updated as the project evolves. Users are encouraged to review it periodically.
