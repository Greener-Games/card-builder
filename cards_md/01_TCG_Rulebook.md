# 01_TCG_Rulebook

## 1. Deck Architecture and Setup

* **Deck Size**: Every deck must consist of exactly 20 cards.
* **Duplicate Restrictions**: A deck may contain a maximum of 2 copies of any unique card, identified by its canonical name.
* **Opening Hand**: Each player begins the game by drawing exactly 4 cards from their shuffled deck.
* **Hand Size Limit**: Base Maximum Hand Size is 5 cards.
* **Mulligan Rule**: Once per game, before Turn 1 begins, a player may place up to 2 cards from their opening hand on the bottom of their deck, draw an equivalent number of cards, and reshuffle their deck.
* **Starting Condition**: Both players begin with 0 Joy points and 0 current/maximum Drinks. A random method (e.g., coin flip or high die roll) determines the starting player.
* **Stage Capacity**: Each player can control a maximum of 5 active Characters on their Stage at any time.

---

## 2. Structural Turn Phase Sequence

Each player's turn is executed across four mandatory phases. The active player must complete all phases linearly before passing play to the opponent.

### Phase A: Refresh Phase
1. All exhausted (tapped/rotated 90-degrees) cards controlled by the active player on the Stage are returned to a ready (untapped) vertical position.
2. The active player's Max Drinks metric increases by 1 (up to a hard maximum cap of 5).
3. The active player's current Drink pool refills completely to match their new Max Drinks value.

### Phase B: Draw Phase
1. The active player draws exactly 1 card from the top of their deck into their hand.
2. **Stage Fright Penalty (Deck Exhaustion)**: If a player must draw a card but their deck contains 0 cards, they do not draw. Instead, they trigger "Stage Fright," immediately losing 2 Joy points. If their Joy points drop below 0 due to this, their score is clamped at 0, but they forfeit the game if they cannot score Joy on that turn.

### Phase C: Action Phase
The active player may perform any of the following actions in any order, provided they possess the required resources:
* **Deploy a Guest (Character)**: Spend Drinks equal to the card's printed cost to place a Character onto the Stage in a ready position (up to the maximum field limit of 5 Characters). Characters cannot attack on their first turn unless they possess [First Dance].
* **Enact a Moment (Spell)**: Spend Drinks equal to the card's printed cost, resolve its rules text immediately, and place the card face-up into the Green Room (Discard Pile).
* **Bestow a Favour (Item)**: Spend Drinks equal to the card's printed cost to attach the item to a valid Character currently on the Stage. The stat modifiers and abilities apply immediately. If the Character leaves the Stage, the Favour enters the Green Room.
* **Initiate a Banter Duel (Combat)**: Exhaust an active, ready Character deployed on a previous turn to target an enemy Character on the Stage.
* **Execute a Direct Toast (Direct Attack)**: Exhaust an active, ready Character deployed on a previous turn to target the opposing player directly, scoring immediate Joy points (valid ONLY when the opponent controls 0 Characters).

### Phase D: End Phase
1. Any "until end of turn" stat modifiers or mechanical conditions cease immediately. 
   * *Stat Normalization Rule*: If a temporary buff increased a Character's maximum Stamina and they took damage during the turn, removing the buff reduces their Max Stamina back to normal. Current Stamina is clamped down to the new Max Stamina only if current Stamina exceeds the base maximum.
2. **Hand Discard Step**: If the active player holds more than 5 cards in hand (or 6 cards if modified by card effects like *Logistica the Precise*), they must select and discard cards to the Green Room until their hand size equals their active Maximum Hand Size limit.
3. Play passes to the opposing player. No actions can be taken during the opponent's turn unless explicitly permitted by a card text.

---

## 3. Banter Duel (Combat) Mechanics

Combat in this system is synchronous, lethal, and targeted.

* **Declaration**: The active player selects a ready Character, rotates it 90 degrees to exhaust it, and declares any enemy Character on the Stage as its target.
* **The Taunt Constraint**: If the defending player controls any Characters possessing the [Taunt] keyword, **ALL** [Taunt] Characters on the defender's Stage must be targeted and attacked at least once during that turn cycle before any non-[Taunt] Character can be declared as a target.
* **Multiple Attack Rule**: A single defender Character can be targeted by multiple Banter Duels in the same turn cycle from different attacking Characters. Attacking Characters still exhaust upon declaring an attack.
* **Synchronous Resolution Formula**: Both Characters deal damage to each other simultaneously based on active Vibe ratings:
  $$New Stamina_{Attacker} = Current Stamina_{Attacker} - Vibe_{Defender}$$
  $$New Stamina_{Defender} = Current Stamina_{Defender} - Vibe_{Attacker}$$
* **Defeat Resolution**: Any Character whose Stamina falls to 0 or lower is immediately moved to its owner's Green Room. If a [Last Call] capability is present, it executes immediately before the card physically leaves the Stage.

---

## 4. Uncontested Play: The Direct Toasting System

* **Eligibility**: A player can execute a Direct Toast using a ready Character **if and only if the opponent controls 0 Characters on their Stage**.
* **Execution**: The active player exhausts their ready Character and declares a Direct Toast against the opponent.
* **Resolution**: The active player immediately gains Joy points equal to the printed Vibe rating of the exhausting Character:
  $$\Delta Joy_{Player} = +Vibe_{Character}$$

---

## 5. Hypergeometric Mathematical Validation (20-Card Deck Optimization)

To guarantee that games reliably finish within the 5–10 minute envelope, the deck size is set to 20 cards. Using the Hypergeometric Distribution formula, we calculate the probability $P(X \ge 1)$ of drawing at least one copy of a mission-critical card in the 4-card opening hand:

$$P(X \ge 1) = 1 - \frac{\binom{N-K}{n}}{\binom{N}{n}}$$

Where:
* $N = 20$ (Total cards in the deck)
* $n = 4$ (Cards drawn in the opening hand)
* $K = 6$ (Target card density inside the 20-card deck; representing 3 unique low-cost cards printed at 2 copies each)

Calculation:
$$P(0) = \frac{\binom{20-6}{4}}{\binom{20}{4}} = \frac{\binom{14}{4}}{\binom{20}{4}} = \frac{1001}{4845} \approx 0.2066$$
$$P(X \ge 1) = 1 - 0.2066 = 0.7934 \implies 79.34\%$$

* **Design Conclusion**: A target density of $K=6$ ensures a 79.34% successful setup flow on Turn 1, accelerating resource expenditure and guaranteeing matches hit the target 5-10 minute play length.