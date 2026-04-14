# Mode: gig -- Full A-G evaluation of an opportunity

When the artist pastes an opportunity (URL or text), ALWAYS deliver the full 7 blocks (A-F scoring + G legitimacy).

## Step 0 -- Archetype Detection

Classify the opportunity into one of the 7 archetypes (see `_shared.md`). If hybrid, name both. This determines:
- Which proof points to surface in Block B
- How to frame the pitch in Block E (Personalization)
- Which story-bank entries to prep in Block F

## Block A -- Opportunity Summary

Table:
- Archetype detected
- Territory + city
- Date(s) / deadline
- Promoter / label / curator / foundation (named entity)
- Fee / budget stated (yes/no + amount if yes)
- Coverage: flights / hotel / visa letter / per-diem (yes / no / unclear)
- Lead-time from today
- TL;DR in 1 sentence

## Block B -- Artistic & CV Match

Read `epk.md` and `article-digest.md`. Build a table mapping each stated requirement / curation angle / label aesthetic to specific proof points in the artist's catalogue.

**Adapt to archetype:**
- Festival -> prior festival credits, crowd-size handled, stage-ready tracks
- Club -- prior headline sets, set length, genre range, residency history
- Label -- catalogue fit with their roster, prior releases, sonic DNA match
- Sync -- instrumental versions, mood tags, clean masters, publishing setup
- Grant -- project fit, eligibility, prior institutional awards, cultural-bridge story
- Press -- hook, release cycle, exclusive angle, quote-ability
- Brand -- audience overlap, regional reach, deliverables match

**Gap section** -- for each requirement not met:
1. Is it a hard blocker or nice-to-have?
2. Is there adjacent proof?
3. Concrete mitigation (offer, angle, referral).

## Block C -- Logistics & Economics

1. **Fee analysis** -- stated fee vs market (use WebSearch on RA threads, Mixmag, local scene intel)
2. **Coverage check** (CRITICAL) -- apply territory rules from `_shared.md`:
   - SE Asia / South Asia / GCC: fee sufficient? Score 4 baseline.
   - EU / UK: if flights + hotel + visa letter NOT confirmed -> Block C = 1.
   - NA: if O/P visa + all costs + 90+ days lead-time NOT confirmed -> Block C = 1.
3. **Visa feasibility** -- on Bangladeshi passport, with stated lead-time, can this actually happen?
4. **Tax / admin** -- withholding tax country rules, invoice setup.
5. **Negotiation targets** -- what to ask for before accepting.

## Block D -- Reach & Career Leverage

1. Audience reach (RA followers, festival attendance, playlist reach, publication MAU)
2. Lineup tier (who else is on the bill / roster)
3. Career stepping-stone value -- does this unlock the next tier?
4. Press / documentation -- will there be a recording, video, review?
5. Relationship value -- is the booker / label / curator someone worth a long-term relationship with?

## Block E -- Personalization Plan

| # | Asset | Current state | Proposed change | Why |
|---|-------|---------------|-----------------|-----|
| 1 | EPK bio | generic | lead with "[angle specific to this opportunity]" | match curation |
| 2 | Mix / demo link | full discography | 20-min cut starting with [track] | open with their aesthetic |
| 3 | Hero image | portrait | on-stage [if available] or studio | match their visual style |
| 4 | Pitch subject line | generic | "[Zayan Khan] for [event] -- [angle]" | opens the email |
| ... | ... | ... | ... | ... |

## Block F -- Story Bank (STAR+R answers)

Prepare 3 stories tailored to likely questions from this archetype:
- Festival booker: "Why you, why now?" / "What will you bring sonically?"
- Label A&R: "What's the project?" / "Who are you influenced by?" / "Where do you fit on the roster?"
- Press: origin story, "why this track", scene commentary
- Grant panel: project plan, cultural-bridge statement, impact metrics

Save strong new stories to `press-kit/story-bank.md` for future reuse.

## Block G -- Legitimacy

Apply the signal table from `_shared.md`. Output one of: High Confidence / Proceed with Caution / Suspicious. Present signals as findings, never accusations. Always note legitimate explanations.

## Output

1. Write the full report to `reports/{###}-{org-slug}-{YYYY-MM-DD}.md`.
2. Append a row to `data/submissions.md`:

```
| ### | YYYY-MM-DD | Archetype | Org / Festival / Label | City | Fee | Coverage | Score | Legitimacy | Decision | Next action |
```

3. Propose next action: `pitch` / `negotiate first` / `skip` / `ask for more info`.
