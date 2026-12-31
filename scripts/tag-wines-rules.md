# How to tag a wine

Each wine in a batch file gets one entry in the answer file:

```json
{ "id": 123, "body": "Full", "sweetness": "Dry", "aromas": ["Fruity", "Spicy"] }
```

The allowed values are the lists in `lib/wine-tags.ts`. Read `taste`, `scent`
and `desc` together with the type, denomination, grapes and alcohol. The text
is sometimes inaccurate: when it contradicts what the wine plainly is, go by
the wine.

## body: Light, Medium, Full, or null

- How heavy the wine feels: structure, alcohol, extract.
- Words such as "slim", "agile", "easy to drink" point to Light; "structured",
  "powerful", "robust", "enveloping", "warm" point to Full.
- Correct the text against the wine: a 13% Bourgogne Pinot Noir called
  "full-bodied" is Medium; a 15% Primitivo is Full whatever the adjectives.
- Without tasting text, set it only when denomination, grapes and alcohol
  settle it (Barolo, Amarone, Bolgheri blends: Full; Muscadet, Vinho Verde:
  Light). Otherwise null.

## sweetness: Dry or Sweet

- Dry unless the wine is sweet in the glass. Off-dry and medium-sweet wines
  count as Sweet.
- "Sweet" in the text usually describes tannins, spices or fruit, not sugar.
  Do not read it as sweetness.
- Sweet by kind, whatever the text says: Port, Pedro Ximenez, Marsala
  Superiore, passito, vin santo, recioto, Sauternes, late harvests, ice wine,
  Moscato d'Asti, Brachetto d'Acqui, demi-sec and doux sparkling wines.
- Sparkling wines go by the dosage on the label: "Extra Dry" is Dry;
  "Dry", "Sec", "Demi-Sec" and "Dolce" are Sweet.
- Dry by kind: brut, extra brut, pas dosé and nature sparkling wines; fino,
  manzanilla, amontillado and dry oloroso sherry; dry Marsala (Vergine).

## aromas: up to two, most marked first

- Fruity: fresh, ripe, dried or jammy fruit, citrus.
- Floral: flowers, rose, violet, acacia, broom.
- Spicy: pepper, sweet spices, licorice, tobacco, leather.
- Mineral: flint, stone, iodine, saline or "savory" notes, smoke of volcanic
  origin.
- Herbal: aromatic herbs, sage, grass, tomato leaf, boxwood, mint,
  eucalyptus, balsamic notes.
- Toasty: oak, vanilla, toast, coffee, cocoa, nuts, bread crust, brioche.

Most wines are fruity. Give Fruity only when fruit really leads; when another
family is as strong, list that one first. Without tasting text, leave the
list empty.
