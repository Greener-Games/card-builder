# 04_Printing_and_Manufacturing_Specs

## 1. Physical Component Requirements

  - Total Card Count Pool : 36 Unique Cards.
  - Print Configuration (Double-Up Architecture) : To build a fully functioning two-player environment directly out of the box where both players can access copies of all cards, the print layout utilizes exactly 2 copies of each unique card.
    $$Total Production Volume = 36 unique cards \times 2 copies = 72 physical cards$$

## 2. Print Industry Plate Signature Layout

Commercial lithographic and digital print runs rely on standardized sheet layout plates. The 72-card configuration is perfectly optimized for industry-standard 18-card sheets (arranged in a $3 \times 6$ layout grid per plate signature).
$$Total Plate Signatures Required = \frac{72 total layout items}{18 cards per sheet} = 4.0 exact sheets$$

  - Zero-Waste Manufacturing Validation : Because 72 is perfectly divisible by 18, this printing structure yields exactly 0 blank card discards. This ensures high efficiency and lower quotes when working with UK short-run commercial card manufacturing setups.

## 3. Dimensional Technical Tolerances

When outputting files to layout programs (such as Adobe InDesign or Adobe Illustrator) or providing assets to a local printer, the following dimensions must be hard-coded into the digital canvases to prevent artwork clipping:

  - Standard TCG Card Dimensions (Poker Size) : $63.5 mm \times 88.9 mm$ ($2.5" \times 3.5"$)
  - Required Manufacturing Bleed Margin : $+2.5 mm$ applied around all outer boundaries.
  - Total Full-Bleed Document Layout Size : $68.5 mm \times 93.9 mm$
  - Internal Safety Zone Limit : $-3.0 mm$ inside the final trim line ($57.5 mm \times 82.9 mm$). All critical text (Card Names, Subtypes, Card Effects) must remain inside this boundary to protect against shifting blades during high-speed hydraulic die-cutting.
  - Resolution and Color Profile Target : All files must be exported at a minimum of $300 DPI$ utilizing the CMYK Coated FOGRA39 color profile to guarantee color parity between screens and physical cardstocks.

  - Grading Slab / Header Label Dimensions : $68.0 mm \times 20.0 mm$ final trim line.
    - Full Bleed Export Size : $78.0 mm \times 28.0 mm$ (incorporating $+5.0 mm$ horizontal and $+4.0 mm$ vertical bleed).
    - Sheet Plate Layout : Optimized for 20-up duplex print signature sheets on standard A4 ($2 \times 10$ centered grid with $27.0 mm$ symmetrical side margins).

## 4. Local Short-Run Printing Partners (UK / Swindon Focus)

For fast execution, prototyping, and final short-run delivery within Wiltshire or the wider UK region, the following specialized manufacturers are qualified for this specific cardstock specification:

1.  Ivory Graphics (Commercial Playing Card Specialists)
      - Capabilities : High-grade card packaging, professional $310 gsm$ Sure Slip casino-quality cardstock, custom tuck boxes. Perfect for the full 72-card wedding favor package.
2.  Mixam UK (Automated Short-Run Digital Printing)
      - Capabilities : Unbeatable online configuration tool for custom multi-card project uploads. Offers thick $350 gsm$ silk or gloss cover cards with square or rounded corner die-cutting options. Excellent pricing for low-volume print runs down to 1 copy.
3.  Swindon Local Hub Options (Design & Print Blunsdon / Orchard Press)
      - Capabilities : Local commercial print providers equipped with thick digital press card stock capabilities ($350 gsm+$ matte digital boards) and precise automated guillotine cutters for rapid 24-48 hour prototyping.