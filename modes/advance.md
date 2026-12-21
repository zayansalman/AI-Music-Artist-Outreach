# Mode: advance -- From "booked" to "paid"

A booked show is not done until it is played and paid. This mode runs the weeks around a gig.

## Read

The tracker row (Status `Booked`), the report, and the contract or confirmation email the artist pasted.

## T-3 weeks: confirm in writing

Draft one short email to the promoter's production contact (the artist sends it):

- Date, load-in, soundcheck, set time and length
- Fee, currency, payment date and method
- Flights, hotel nights, transport, per-diem as agreed
- Visa invitation letter if needed (see `travel` in `config/profile.yml`)
- Rider attached (`/music-ops rider`)
- Who is the production contact on the night, and a phone number for that day

## T-1 week: checklist

- [ ] Travel booked and sent to the promoter
- [ ] Visa or entry documents sorted, with a printed invitation letter if one applies
- [ ] Gear checked; spare cables and drives; music backed up in two places
- [ ] Set prepared and exported in the format the venue's players take
- [ ] Merch, ID and contact details for the promoter's door list
- [ ] Marketing: assets sent to the promoter (press shot, bio, links); post scheduled
- [ ] Anything about the venue the artist should know: sound limiter, curfew, stage size

## After the show

1. **Thank-you** (short, specific, one line about the room) the next morning.
2. **Invoice.** Draft `output/invoices/{date}-{target-slug}.md` with: invoice number, date, the artist's legal name and address (from `config/profile.yml`; leave bank and tax ID lines blank for the artist to complete, never invent them), the promoter's company name, description, fee, any agreed expenses, currency, payment terms and due date. Never type a bank number into anything.
3. **Chase**, if unpaid past the due date: a polite first nudge, a firmer second at 14 days, then advice to involve a collecting society, a union or a lawyer.
4. **Log:** set Status to `Booked` while it is ahead of you; after the show and payment add the real fee and result in Notes. Win or loss, note one thing that went well and one that did not.
5. Ask for a quote, a photo and a video clip for the EPK, and add the credit to `epk.md` and the proof to `article-digest.md` (artist approves the wording).

## Rules

- Never send or sign anything for the artist.
- Never move money. Payment details are the artist's to enter.
- If the promoter asks to change terms late (fee, travel), treat it as a new offer: `/music-ops offer`.
