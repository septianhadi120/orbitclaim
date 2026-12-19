# Stellar Hacks: Full Orbit — Research (19 Dec 2026)

## Sources read
- Official DoraHacks detail page: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail (crawled copy read 19 Dec)
- Official Ideas tab: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/ideas
- Official Rules URL: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules — text fetch returned HTTP 405, so full rules text could NOT be read via text fetch. Rules summary below cross-checked from aggregators that quote the rules (devgrantsdaily, hackathonradar, devhunt). MUST re-read rules in live browser before final submit.
- Aggregators: hackathonradar.com, devgrantsdaily.com, devhunt.org, lumenloop.com, risein.com

## Official facts (detail page)
- Name: Stellar Hacks: Full Orbit — "The 2026 Year in Review Hackathon"
- Wide open: no required theme, no required tech. Anything on Stellar: payments, DeFi, agent, game, dev tooling.
- Event window: 2026-12-10T16:00:00Z to **2026-12-29T20:00:00Z**
- Submissions open: December 14, 2026
- **Submission deadline: December 29, 2026 20:00 UTC = December 30, 2026 03:00 WIB**
- Prize pool $10,000 paid in XLM to top 10: 1st $3,000 / 2nd $2,000 / 3rd $1,250 / 4th $1,000 / 5th $750 / 6th–10th $400 each
- Support: Telegram group + Stellar Dev Discord. Team will never DM asking keys/seed/payment.

## Submission requirements (official)
1. Open-source public repo (GitHub/GitLab/Bitbucket), full source, clear README: what it does, who it is for, how to run. Say if unfinished/mocked.
2. Something that runs on Stellar — testnet or mainnet, include contract IDs or transaction hashes for judges to verify.
3. Clear run instructions: setup, env vars (no secrets), one command to start demo in README "How to run" or AGENTS.md. Live link works too.
4. Demo video optional.
5. By submitting, agree to Official Rules (eligibility + winner verification/payment).

## Judging (official, /100)
- Working product — 30: does it build, run, do what README says?
- Innovation — 25: new for Stellar, or real twist on known idea?
- Market fit — 25: who is it for, would they actually use it?
- Code quality — 20: would another developer trust it and build on it?
- Only work done during hackathon is scored. Anything judges can't confirm counts as not done. Ties → higher Working score. Gaming judging = disqualification.

## Rules summary from aggregators (verify in live browser before submit)
- Payment: XLM at market rate on payment day; one prize per project.
- If fewer than ten eligible projects, remaining prizes not awarded.
- Ownership: entrants keep project, choose licence.
- Only work done during submission period counts.
- **Winner verification: payee passes ID + selfie check through Didit and sends W-9 or W-8BEN tax form within 14 days.** (Winner-side KYC/tax — flag for Septian before submit; no KYC to enter/build.)
- No entry fee found anywhere. No wallet signing/mainnet required to enter; testnet explicitly eligible.
- Eligibility age/region exact text not verified from rules page itself (fetch blocked); aggregators say open to everyone / global. Indonesia not mentioned as excluded anywhere found.

## Ideas tab guidance
- Mild: price guard (multi-oracle median), CCTP deposit, passkey smart account, x402 paid API in EURC/USDT0, Registry verified source.
- Medium: agent wallet with limits, CLI checkout, tokenized assets in DeFi, agent payments dashboard, yield router.
- Spicy/Wild: quantum-safe account, confidential token wallet, contract factory, muxed deposit addresses, new markets, pay-per-token, cross-chain treasury agent.
- Already built a lot (originality judged against these): shielded pools/mixers, x402 paywalls, agent registries/marketplaces, ZK KYC gates, proof-of-reserves demos, Battleship/poker clones.
- "A sharp, working mild project beats an unfinished moonshot."

## Concept chosen: OrbitClaim
Split one payment into many Stellar **claimable balances** with time predicates:
- Payer creates a payout batch in one transaction: N claimable balances (native XLM on testnet demo).
- Each recipient gets a claim link; recipient can claim before expiry.
- After expiry, payer can reclaim unclaimed funds (predicate: NOT before expiry).
- Demo: no login, no wallet extension — throwaway testnet keys generated in-session, Friendbot-funded, real testnet transactions verifiable on explorer.
- Market: group payouts, community aid distribution, freelancer/creator batch payments, event prizes — payers who today send one-by-one and chase wrong addresses; claim links + automatic reclaim of unclaimed money.
- Why not duplicate: not a payment link (already seen), not escrow pool, not x402 paywall; uses native claimable balances + predicates, a Stellar primitive most entries ignore.

### Criteria mapping
- Working 30: live demo creates real claimable balances on testnet, claim + reclaim flows actually execute, tx hashes shown, one-command local run.
- Innovation 25: native claimable balances with dual time predicates (claim window + auto-reclaim) as a batch payout product; expiry-aware claim links.
- Market 25: named users (community treasurers, aid distributors, creator payout ops), problem quantified (one-by-one sends, unclaimed money stuck), no recipient account pre-funding needed to receive claim.
- Code 20: modular lib, unit tests for split math/predicates, README + AGENTS.md, honest limits section.

## Risks / blockers
- Rules full text unverified via text fetch (405) — re-read in live browser before submit, esp. eligibility + winner Didit/W-8BEN.
- Winner-side KYC (Didit ID+selfie) + W-8BEN within 14 days if win — Septian decision before submit.
- DoraHacks registration/submission needs Septian account login — not done, steps to report.
- GitHub public repo must be created by Septian (connector cannot create repos), then Meta Muse AI app access granted before push.
- Claimable balance creation locks payer funds + base reserve per balance on mainnet in real use; demo is testnet only, stated honestly.
