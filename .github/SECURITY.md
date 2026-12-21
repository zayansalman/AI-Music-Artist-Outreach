# Security Policy

## Reporting a Vulnerability

**Do NOT open a public issue for security vulnerabilities.**

Report it privately: open the repo's **Security** tab and click **Report a vulnerability**
(https://github.com/zayansalman/claude-code-music-career/security/advisories/new). The report stays between you and the maintainer.

Include:

1. What the problem is
2. Steps to reproduce
3. Who or what it affects
4. A suggested fix, if you have one

You will get a reply within 7 days. We fix first, then disclose, and credit you unless you prefer not to be named.

## Scope

In scope:

- **Scripts** (`*.mjs`): command injection, path traversal, requests to private addresses
- **Templates** (`templates/`): script injection in the generated EPK HTML or PDF
- **Configuration**: secrets exposure, unsafe defaults, private files ending up in git
- **Agent instructions** (`CLAUDE.md`, `modes/`, `batch/`): text on a web page, in a demo-submission form or in an email that makes the agent write files outside a mode's normal output, reveal secrets, or send or submit anything the artist has not approved

## Out of Scope

- Problems in third-party dependencies (report them upstream)
- Anything that needs physical access to your machine
- Social engineering
- Hosted attacks: music-ops runs locally, there is no server of ours to attack

"Local" does not mean "unreachable". If something only needs you to run music-ops and browse normally, it is in scope.
