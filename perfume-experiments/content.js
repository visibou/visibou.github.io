/* The words on the index. Edit freely: index.js only lays them out.
   src   = the page opened full screen (served by index/server.py)
   thumb = screenshot under index/thumbs/ (re-shoot with: python index/shoot.py) */
window.EXP = {
  title: 'Experiments.',
  lede: 'Four experiments from the making of a niche perfume brand. Each one tests what a perfume’s value is really made of.',
  meta: ['final project', 'November 2026'],

  items: [
    {
      id: 'take-it-apart',
      n: '01',
      title: 'Take it apart',
      kind: 'Website',
      date: '16 Nov 2026',
      src: 'site/',
      thumb: 'thumbs/take-it-apart.jpg',
      what: 'Seven perfumes, from a €21 dupe to a €330 niche icon, with the price taken apart instead of the perfume. Where the money goes, what the perfume inside costs, the design codes of each bottle, two dupes next to their originals, and the two kinds of luxury: the one you pay more for, and the one you have to know about.',
      why: 'My final project is a niche perfume brand. Before designing one, I wanted proof of what a perfume’s value is made of. I started by breaking the fragrances down into molecules, and the molecules didn’t explain the prices at all.',
      learned: 'The perfume is the cheapest part of the bottle: about €0,50 to €7 of it, inside a €21 to €330 price. A dupe’s box and the original’s declare the same ingredients. What you pay for is retail, advertising, the object and the name. Luxury comes in two kinds: the loud kind, which is the higher price, and the quiet kind (if you know, you know), which is knowing what to ask for. Both are design, not chemistry.'
    },
    {
      id: 'photography',
      n: '02',
      title: 'AI studio photography',
      kind: 'Image series',
      date: '15 Nov 2026',
      src: 'photography/',
      thumb: 'thumbs/photography.jpg',
      what: 'Seven real perfume bottles, shot in a studio that never existed. Every image came from the same Nano Banana prompt: one light, one tilted angle, one white sweep. They became the photography of Take It Apart.',
      why: 'Photography is one of the luxury codes I’m studying, and I couldn’t shoot seven bottles I don’t own. I wanted to see whether one prompt could give a €21 dupe and a €330 niche bottle exactly the same treatment.',
      learned: 'It can. Under the same light, the €21 Asad sits next to the €330 Aventus and nothing gives it away: the picture does as much work as the bottle. The model wasn’t consistent, though. Each image came back on a slightly different white and in a different shape, so every one had to be cleaned to pure white before they could share a page. And because they show real brands’ products, they have to say they’re AI-generated.'
    },
    {
      id: 'threshold',
      n: '03',
      title: 'Luxury threshold',
      kind: '3D experiment',
      date: '16 Nov 2026',
      src: 'site/threshold/',
      thumb: 'thumbs/threshold.jpg',
      what: 'An invented bottle and box with every luxury code switched on: heavy glass, extra-flint glass, hidden mechanics, a metal cap with a magnetic click, a silkscreened name in a rigid box, an undyed juice. Strip the codes off one at a time and decide where it stops looking expensive.',
      why: 'To ask the question “when does a product stop being luxurious?” I invented the bottle, so no brand name could do the work for it. Only the codes are left.',
      learned: 'A lot of luxury is weight you can’t see in a photo: 365 g of glass and metal becomes about 160 g. The codes travel together: a sleek box around a cheap bottle made no sense, so the box and the bottle had to change in the same step. And the last step turned out to be an addition, not a removal: gold trim, a crest and a fake gem, the codes dupes borrow to look expensive.'
    },
    {
      id: 'taxonomy',
      n: '04',
      title: 'Bottle taxonomy',
      kind: 'Data study',
      date: '16 Nov 2026',
      src: 'site/taxonomy/',
      thumb: 'thumbs/taxonomy.jpg',
      what: 'Forty bottles, from dupes and celebrity scents to niche icons, coded by shape, glass, cap, typography, naming and how much they decorate themselves. Group them by any code, or plot price per ml against ornament.',
      why: 'I believed that bougie packaging means cheaper perfume: the more a bottle costs, the plainer it gets, and the gold and the gems belong to the dupes. I wanted to prove it with data.',
      learned: 'The data said no. Across forty bottles, ornament and price per ml barely move together (Spearman ρ = −0,06). Restraint and opulence are both used to look expensive: Parfums de Marly’s Layton is ornate at €2,32 a ml, Le Labo’s Santal 33 is bare at €2,98. The experiment failed, and that was the useful part: it corrected a belief I would have built my brand on.'
    }
  ]
};
