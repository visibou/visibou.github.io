/* TAKE IT APART v3 — content. Every figure is sourced in research/molecular_deconstruction_report.md
   and research/brand_design_addendum.md. */
window.TIA = {
  /* the order bottles appear in the wall and the picker: mixed on purpose, so you have to guess */
  order: ['cdnim', 'bleu', 'fugazzi', 'aventus', 'asad', 'mol01', 'elixir'],

  /* fragrance-oil price per kg by tier (supplier quotes, USD treated as ~EUR) */
  tiers: {
    dupe: { perKg: [30, 80] },
    designer: { perKg: [50, 150] },
    niche: { perKg: [100, 350] },
    iso: { perKg: [25, 35] }
  },
  alcoholPerMl: 0.003,

  bottles: [
    {
      id: 'aventus', brand: 'Creed', name: 'Aventus', role: 'Niche heritage', img: 'creed-aventus.jpg',
      ml: 100, concLabel: 'EDP, est. 15–20%', conc: [0.15, 0.20], tier: 'niche', price: [287, 330],
      declared: ['LIMONENE', 'LINALOOL', 'CITRAL', 'CITRONELLOL'],
      codes: {
        name: 'A Latin-sounding word, sold with a Napoleon story.',
        type: 'The house wordmark, with the date 1760 under it.',
        bottle: 'Heavy glass, black cap, a band with a silver horse-and-rider emblem.',
        face: 'No celebrity. The family and the date are the face.',
        story: '“Since 1760”, royal clients. Disputed: a 2021 book calls much of it invented.',
        sold: 'Luxury department stores and Creed boutiques. About 250 doors.',
        owner: 'BlackRock (2020), Kering (2023, ~€3,5bn), then L’Oréal (deal agreed 2025).'
      },
      signal: 'A heritage date nobody can check. The horseman tells insiders this is the real one, not the €40 clone.'
    },
    {
      id: 'cdnim', brand: 'Armaf', name: 'Club de Nuit Intense', role: 'Dupe', img: 'armaf-club-de-nuit.jpg',
      ml: 105, concLabel: 'EDT, est. 10–15%', conc: [0.10, 0.15], tier: 'dupe', price: [37, 50],
      declared: ['LIMONENE', 'LINALOOL', 'CITRAL', 'GERANIOL', 'BENZYL ALCOHOL', 'CITRONELLOL', 'EUGENOL', 'FARNESOL'],
      codes: {
        name: 'French for “night club”. Sounds Parisian, made in Dubai.',
        type: 'A plain lowercase name on black glass.',
        bottle: 'Heavy black square glass with a metal chain and a round pendant.',
        face: 'None. Reviewers and TikTok do the marketing.',
        story: 'None of its own. Its fame is being “the Aventus dupe”, a label given by reviewers, not by Armaf.',
        sold: 'Amazon, Walmart, TikTok Shop, Boots.',
        owner: 'Sterling Perfumes Industries, Dubai. Armaf launched in 2010.'
      },
      signal: 'Insiders know exactly what it copies. That knowledge is the product, at about an eighth of the price.'
    },
    {
      id: 'elixir', brand: 'Dior', name: 'Sauvage Elixir', role: 'Designer', img: 'dior-sauvage-elixir.jpg',
      ml: 60, concLabel: 'Elixir, est. 20–30%', conc: [0.20, 0.30], tier: 'designer', price: [130, 178],
      declared: ['TETRAMETHYL ACETYLOCTAHYDRONAPHTHALENES', 'LIMONENE', 'LINALOOL', 'LINALYL ACETATE', 'COUMARIN', 'CITRONELLOL', 'VANILLIN', 'PINENE', 'EUGENOL', 'BETA-CARYOPHYLLENE', 'CAMPHOR', 'TERPINEOL', 'TERPINOLENE', 'ROSE KETONES', 'GERANYL ACETATE', 'GERANIOL', 'ALPHA-TERPINENE', 'CINNAMAL', 'CITRAL', 'ISOEUGENOL', 'BENZYL ALCOHOL', 'CARVONE', 'HEXYL CINNAMAL'],
      codes: {
        name: '“Sauvage”: wild. “Elixir”: potion. A myth in two words.',
        type: 'Name in shiny silver, on a label engraved into the glass.',
        bottle: 'Midnight-blue glass, 60 ml only, a domed base engraved “CD”.',
        face: 'Johnny Depp, kept through his legal disputes.',
        story: 'The wild man. Dior said one Sauvage bottle sold every 3 seconds in 2021.',
        sold: 'Dior boutiques, department stores, Sephora, duty-free.',
        owner: 'Dior, part of LVMH.'
      },
      signal: 'Everyone recognises it. It signals money, not taste, and that is exactly what it sells.'
    },
    {
      id: 'asad', brand: 'Lattafa', name: 'Asad', role: 'Dupe', img: 'lattafa-asad.jpg',
      ml: 100, concLabel: 'EDP, est. 15–20%', conc: [0.15, 0.20], tier: 'dupe', price: [21, 37],
      declared: ['LINALOOL', 'LIMONENE', 'CITRONELLOL', 'COUMARIN', 'EUGENOL', 'CITRAL', 'CINNAMAL', 'GERANIOL', 'FARNESOL', 'ISOEUGENOL'],
      codes: {
        name: 'Arabic for “lion”.',
        bottle: 'Black bottle with gold accents.',
        face: 'None. TikTok reviewers.',
        story: 'None of its own. Reviewers frame it as the Sauvage Elixir dupe.',
        sold: 'Online, TikTok Shop, Boots. Lattafa was TikTok Shop’s top fragrance brand, Aug 2024 to Jul 2025.',
        owner: 'Lattafa Perfumes, family-owned, Dubai.'
      },
      signal: 'Knowing the dupe is the new insider knowledge: it smells like €170, you paid €25.'
    },
    {
      id: 'bleu', brand: 'Chanel', name: 'Bleu de Chanel', role: 'Designer', img: 'bleu-de-chanel.jpg',
      ml: 100, concLabel: 'EDP, est. 15–20%', conc: [0.15, 0.20], tier: 'designer', price: [130, 144],
      declared: [],
      codes: {
        name: 'The house name, worn as the perfume’s name.',
        type: 'The Chanel wordmark. The house is the logo.',
        bottle: 'A deep navy glass slab. A magnetic cap that clicks shut.',
        face: 'Gaspard Ulliel (2010–2022), then Timothée Chalamet. Films by Martin Scorsese.',
        story: 'A Scorsese film for each generation.',
        sold: 'Chanel boutiques, department stores, duty-free.',
        owner: 'Chanel, privately owned.'
      },
      signal: 'The click of the cap. Weight and sound: the luxury you can hold.'
    },
    {
      id: 'fugazzi', brand: 'Fugazzi', name: 'Parfum 1', role: 'Niche', img: 'fugazzi-parfum-1.jpg',
      ml: 50, concLabel: 'Extrait, 30% (official)', conc: [0.30, 0.30], tier: 'niche', price: [145, 145],
      declared: ['LIMONENE', 'LINALOOL', 'EUGENOL', 'COUMARIN', 'GERANIOL'],
      codes: {
        name: '“Fugazi”: slang for fake. The extra Z makes a fake word for a word meaning fake.',
        type: 'Sans-serif FUGAZZI, silk-screened in black. A Cyrillic letter replaces the A.',
        bottle: 'Rounded cylinder, heavy base, glossy black magnetic cap. No dye: the colour is the oil.',
        face: 'The founder, Bram Niessink. No celebrity.',
        story: 'Cleopatra won Caesar by smelling good (brand copy). Irony on the bottle, romance in the text.',
        sold: 'Niche stockists like Jovoy Paris, Luckyscent and Cult Beauty. Its own site, with Klarna.',
        owner: 'Independent, Amsterdam. Founded 2018.'
      },
      signal: 'It doesn’t chase you. No famous face, not on every drugstore shelf. You find it in a niche shop or through a friend, and finding it is the signal.'
    },
    {
      id: 'mol01', brand: 'Escentric Molecules', name: 'Molecule 01', role: 'Cult niche', img: 'molecules01.jpg',
      ml: 100, concLabel: 'EDT, est. 10–15%', conc: [0.10, 0.15], tier: 'iso', price: [130, 160],
      declared: [],
      codes: {
        name: 'A lab code. “Molecule 01”: no myth at all.',
        type: '“m” in binary on the case: 01101101.',
        bottle: 'Lab-like glass, graphics like coded signals, a double-black palette.',
        face: 'None. Word of mouth.',
        story: 'The “anti-fragrance fragrance”. 100% Iso E Super.',
        sold: 'Its own shop, Harvey Nichols, Luckyscent.',
        owner: 'Escentric Molecules, London, 2006. Geza Schoen and Paul White.'
      },
      signal: 'The name is the code. If you know what Iso E Super is, you’re in.'
    }
  ],

  /* where €150 goes: illustrative, from published industry ranges */
  splits: [
    { title: 'A €150 designer bottle', note: 'Big campaigns, famous faces', total: 150, parts: [
      { k: 'retail', label: 'Retailer', pct: 45 },
      { k: 'marketing', label: 'Advertising & faces', pct: 30 },
      { k: 'brand', label: 'Brand, overheads, profit', pct: 13 },
      { k: 'pack', label: 'Bottle, cap & box', pct: 10 },
      { k: 'juice', label: 'The perfume', pct: 2 }
    ] },
    { title: 'A €150 niche bottle', note: 'Less advertising, more object and mystique', total: 150, parts: [
      { k: 'retail', label: 'Retailer', pct: 40 },
      { k: 'marketing', label: 'Marketing', pct: 15 },
      { k: 'brand', label: 'Brand, overheads, profit', pct: 28 },
      { k: 'pack', label: 'Bottle, cap & box', pct: 14 },
      { k: 'juice', label: 'The perfume', pct: 3 }
    ] },
    { title: 'A €30 dupe bottle', note: 'No ads, no faces: creators sell it on commission', total: 30, parts: [
      { k: 'retail', label: 'Shop & platform', pct: 30 },
      { k: 'marketing', label: 'Creators on commission', pct: 15 },
      { k: 'brand', label: 'Brand, overheads, profit', pct: 35 },
      { k: 'pack', label: 'Bottle, cap & box', pct: 15 },
      { k: 'juice', label: 'The perfume', pct: 5 }
    ] }
  ],

  pairs: [
    { a: 'elixir', b: 'asad', base: 'asad', line: 'of Asad’s declared ingredients are also on the Sauvage Elixir box.', price: 'Per ml: €2,17–2,97 against €0,21–0,37.' },
    { a: 'aventus', b: 'cdnim', base: 'aventus', line: 'of Aventus’s declared ingredients are also on the Club de Nuit box.', price: 'Per ml: €2,87–3,30 against €0,35–0,48.' }
  ],

  juiceNote: 'Method: millilitres × oil concentration (EDT 10–15%, EDP 15–20%, extrait or elixir 20–30%; Fugazzi’s 30% is official, the others are estimated by category) × 0,95 g per ml × fragrance-oil price per kilo by tier (dupe €30–80, designer €50–150, niche €100–350; Molecule 01 uses bulk Iso E Super at €25–35) + perfumer’s alcohol at about €3 a litre. Supplier quotes are in US dollars and treated as roughly equal to euros.',

  sources: [
    'Ingredient lists: Olfastory (Creed Aventus, Armaf Club de Nuit Intense Man, Dior Sauvage Elixir, Bleu de Chanel EDT); Lattafa Asad: a real box; Fugazzi Parfum 1: Basler Beauty (NL)',
    'Prices, EU retail, 15 Nov 2026: Care of Carl, heise Preisvergleich (Aventus); Lyko NL, Thescentbase (Club de Nuit); Heinemann, Boots IE (Sauvage Elixir, Bleu de Chanel EDP); Proshop.nl, Kruidvat (Asad); fugazzifragrances.com, Cult Beauty (Parfum 1); Lyko NL, Grooming Clinic (Molecule 01)',
    'Fragrance-oil prices: supplier guides (Yinchee Fragrance, Leuxscent); Iso E Super bulk: ChemicalBook',
    'Price structure ranges: Premiere Peau, Beauty Pie, Osmetheca, Scentido; the CK One perfumer Harry Fremont, Perfumer & Flavorist 2010',
    'Creed: Glossy (heritage, distribution, The Ghost Perfumer by Gabe Oppenheim); BeautyMatter and Personal Care Insights (Kering, L’Oréal)',
    'Armaf and Lattafa: Gulf News; Perfumes.la; Spate / WWD (TikTok Shop ranking)',
    'Dior Sauvage Elixir: dior.com product page; Business of Fashion',
    'Bleu de Chanel: Cosmetics Business; Chanel.com; V Magazine',
    'Fugazzi: Niche Beauty, Ministry of Scent, Jovoy Paris, fugazzifragrances.com',
    'Escentric Molecules: escentric.com (about, 20 years); SheerLuxe; Harvey Nichols',
    'Full citations: research/molecular_deconstruction_report.md and research/brand_design_addendum.md'
  ]
};
