# Portfolio security review

Baseline commit `ef6b7e3`. This defensive review covers the public Vercel site, contact form, statistics endpoint, browser policies and repository checks. It maps controls to the [OWASP Top 10 (2025)](https://owasp.org/Top10/2025/) and [HTTP Headers Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html). It does not certify compliance. No load test, phishing campaign or account access test was performed.

## Controls and follow-up

| Area | Evidence and scope | Decision |
| --- | --- | --- |
| A01 Access control | The portfolio and CVs are public. The statistics function accepts GET and reads a fixed account's public data. | Keep personal and private repository data out of the snapshot and shared cache. |
| A02 Configuration | Production served HSTS and an HTML CSP. The new HTTP policy denies framing, restricts browser capabilities, prevents MIME sniffing and isolates opener contexts. | Verify the deployed response after release. Keep the HTML fallback for static hosting. |
| A03 Supply chain | Lockfile, Dependabot, CI and npm audit. The production dependency audit returned zero known advisories at review time. | Keep reviewing updates and CI changes. Advisory coverage is incomplete by nature. |
| A04 Cryptography | HTTPS and HSTS observed on the public domain. | Keep transport enforcement at Vercel. No cryptographic implementation review performed. |
| A05 Injection | React renders text, the CSP limits script sources, and the regression suite covers form and URL inputs. | Keep inline styles for dynamic layout and charts. Inline scripts remain disallowed. |
| A06 Design | The contact form uses client validation and a honeypot. The public stats cache reduces upstream requests. | Verify EmailJS allowed origins, quotas and anti-abuse settings separately. Treat sender identity as unverified. Cache is not rate limiting. |
| A07 Authentication | No visitor login. Administrative account settings were outside scope. | Check phishing-resistant MFA and recovery methods for GitHub, Vercel and email accounts. |
| A08 Integrity | Browser statistics are validated before refresh. The data source is fixed and client links use a fixed GitHub origin. | Treat cached statistics as public display data only. |
| A09 Monitoring | CI checks are visible. Production firewall rules, alert delivery and usage budgets were not verified. | Review alerts for traffic spikes, quota exhaustion and extended fallback use. |
| A10 Exceptional conditions | A dated copy remains available on GitHub errors. Browser tests cover invalid responses and offline behavior. | Monitor snapshot age. Calendar availability still depends on a third party. |

## Release verification

The [Vercel headers configuration](https://vercel.com/docs/project-configuration/vercel-json#headers) applies to every path. Vite preview reads the same policy. Development keeps hot module replacement. Run `npm run check` and the CI browser suite against both contact builds.

After deployment, check the homepage, a CV and the statistics JSON for the HTTP policy and correct content types. Confirm that the calendar, galleries, downloads and contact validation still work. Third-party embedding is deliberately disabled. Revisit the policy before adding an embedded provider or a popup authentication flow.
