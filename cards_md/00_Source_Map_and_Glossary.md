# 00_Source_Map_and_Glossary

## Document System Overview

This workspace constitutes a fully realized, mathematically balanced Trading Card Game (TCG) designed for wedding guests. It features a compressed 12-card deck format optimized for ultra-fast, casual gameplay (5–10 minute match duration, <5 minute rules onboarding). To ensure optimal performance, the core design documentation is modularized into distinct thematic references:

1. **00_Source_Map_and_Glossary**: Cross-reference map and explicit technical vocabulary definitions.
2. **01_TCG_Rulebook**: Full operational engine, turn phase sequences, resource modeling, and synchronous combat rules.
3. **02_Character_Card_Database**: Complete catalog of 48 unique Character (Guest) cards across multi-class curves.
4. **03_Spells_and_Items_Database**: Complete catalog of 16 Moment (Spell) and 16 Favour (Item) cards.
5. **04_Printing_and_Manufacturing_Specs**: Production guidelines, print signatures, sheet-layout optimization, and local UK execution metrics.

---

## Game System Technical Glossary

The following core terms represent programmatic rules engines. Prioritize these strict mechanical definitions over metaphorical interpretations:

* **Joy**: The definitive win-condition metric. Both players start at 0 Joy. The first player to reach 12 Joy wins immediately. Joy cannot be reduced below 0.
* **Drinks**: The primary energy/mana economy used to pay the deployment cost of cards. Players start at 1 Max Drink on Turn 1 and gain +1 Max Drink per turn, up to a hard cap of 5 Max Drinks. Drinks refill fully at the start of each player's turn.
* **Hand Size**: Players begin with an opening hand of 3 cards. The base Maximum Hand Size is 5 cards. During Phase D (End Phase), players must discard down to their active maximum hand size.
* **Vibe**: The offensive power rating of a Character card. This dictates how much damage is dealt during combat and how much Joy is generated during a Direct Toast.
* **Stamina**: The health or structural resilience of a Character card. If a Character's Stamina reaches 0 or lower, it is immediately routed to the Discard Pile.
* **Arrive**: A keyword trigger indicating a one-time card effect that resolves immediately upon playing that card directly from the hand onto the Stage. This trigger does not fire if a card is brought into play from the deck, discard pile, or via another card effect.
* **Stage**: The active playing field where Character cards reside. Each player can control a maximum of 5 active Characters on their Stage at any given time.
* **Green Room**: The Discard Pile where spent Moments and defeated Characters are placed face-up.
* **Banter Duel**: The synchronous combat system where two Character cards resolve damage against one another simultaneously.
* **Direct Toast**: An uncontested action where an active Character attacks the opposing player directly, generating immediate Joy equal to the Character's Vibe rating. A Direct Toast can only be declared if the opposing player controls 0 Characters on their Stage.

---

## Complete Sub-Skill Keyword Engine

The game utilizes exactly six core sub-skill keywords:

1. **[First Dance] (Rush / Haste)**: A Character with [First Dance] is unaffected by deployment fatigue. It can exhaust to initiate a Banter Duel or perform a Direct Toast on the exact turn it is deployed to the Stage.
2. **[VIP] (Elusive / Target Protection)**: A Character with [VIP] cannot be targeted by enemy Moments (Spells), enemy Arrive effects, or during Banter Duels, unless all other allied Characters on the Stage have already been targeted at least once.
3. **[Taunt] (Forced Protection)**: If an opponent declares a Banter Duel, all enemy Characters possessing [Taunt] must be targeted and attacked at least once during that turn cycle before any non-[Taunt] Character can be targeted. [Taunt] Characters prevent Direct Toasts simply by being present on the Stage.
4. **[Toasty] (Overwhelm / Trample)**: When a Character with [Toasty] attacks and defeats a defending Character in a Banter Duel, any excess Vibe damage that exceeds the defender's current Stamina is dealt directly to the owning player's Joy score.
5. **[Last Call] (Death Trigger / Last Breath)**: An effect that triggers immediately when the Character's Stamina is reduced to 0, right before the card enters the Green Room (Discard Pile).
6. **[Encore] (On-Attack Trigger)**: An effect that triggers immediately after this Character completes an attack, whether dealing damage in a Banter Duel or executing a Direct Toast. The effect described after the [Encore] keyword resolves once per attack.