export const SAMPLE_STORY = `The Last Garden

Elena had always known the garden was dying. She could see it in the way the roses drooped, their petals brown at the edges, and in how the ancient oak tree's leaves fell earlier each autumn. But it wasn't until Marcus arrived that she understood why.

Marcus came to town on a Tuesday, carrying nothing but a worn leather bag and a book of pressed flowers. He introduced himself as a botanist, though Elena suspected there was more to him than that. There was something in his eyes—a deep sadness that matched the wilting garden.

"I used to tend this garden," Marcus said one morning, running his fingers along the bark of the oak tree. "Twenty years ago, with someone I loved."

Elena watched him carefully. She had inherited the garden from her grandmother just six months ago, along with a cryptic letter that spoke of "keeping the promise" and "protecting what was planted."

"Who?" Elena asked.

"Your grandmother, Sophia."

The revelation hit Elena like a thunderbolt. Her grandmother had never mentioned Marcus, never spoken of anyone helping with the garden. Yet as Marcus began to work, trimming dead branches and enriching the soil, the plants seemed to respond to him in ways they never had for Elena.

Over the following weeks, Marcus told his story. He and Sophia had been young lovers, but their families disapproved. They'd made this garden their secret meeting place, planting each flower as a symbol of their love. The oak tree was their first planting—a promise that their love would grow strong and lasting.

But Marcus's family had forced him to leave town. He'd spent twenty years trying to return, only to find that Sophia had passed away the month before his arrival.

"She made me promise something," Elena said, pulling out her grandmother's letter. "To protect what was planted. I thought she meant the flowers."

Marcus smiled sadly. "She meant our love. These plants—they're all connected to us, to our story. When I left, the garden began to die. And now..."

Elena understood. The garden needed both of them—the descendant and the original tender. Together, they worked through the autumn, and slowly, impossibly, the garden began to revive. The roses bloomed again, their red petals vibrant against the November frost. The oak tree's branches grew strong once more.

By winter, something else had bloomed too—a friendship between Elena and Marcus that felt like coming home. Though she could never replace her grandmother in Marcus's heart, Elena realized that maybe that wasn't the point. The garden had brought them together for a reason.

On Christmas Eve, as snow fell softly on the revived garden, Elena and Marcus planted a new tree together—a young cherry blossom, symbol of new beginnings. The garden wasn't just about preserving the past anymore. It was about growing toward the future.

And somewhere, Elena liked to think, her grandmother was smiling.`;

export const SAMPLE_FLOWCHART_NODES = [
  {
    id: 'char-elena',
    type: 'character',
    label: 'Elena',
    description: "Sophia's granddaughter, inherited the dying garden",
    position: { x: 100, y: 100 },
  },
  {
    id: 'char-marcus',
    type: 'character',
    label: 'Marcus',
    description: "Botanist, Sophia's former lover who returns after 20 years",
    position: { x: 400, y: 100 },
  },
  {
    id: 'char-sophia',
    type: 'character',
    label: 'Sophia',
    description: "Elena's grandmother, Marcus's former lover (deceased)",
    position: { x: 250, y: 250 },
  },
  {
    id: 'moment-marcus-arrives',
    type: 'moment',
    label: 'Marcus arrives in town',
    description: 'Carries leather bag and pressed flowers book',
    position: { x: 100, y: 400 },
  },
  {
    id: 'moment-revelation',
    type: 'moment',
    label: 'Marcus reveals his connection',
    description: 'Tells Elena he used to tend the garden with Sophia',
    position: { x: 400, y: 400 },
  },
  {
    id: 'backstory-young-love',
    type: 'backstory',
    label: 'Young forbidden love',
    description: 'Marcus and Sophia were lovers, families disapproved',
    position: { x: 250, y: 550 },
  },
  {
    id: 'conflict-dying-garden',
    type: 'conflict',
    label: 'The dying garden',
    description: 'Garden dying without both tenders',
    position: { x: 600, y: 300 },
  },
  {
    id: 'moment-revival',
    type: 'moment',
    label: 'Garden revival',
    description: 'Elena and Marcus work together, garden blooms again',
    position: { x: 100, y: 700 },
  },
  {
    id: 'moment-new-beginning',
    type: 'moment',
    label: 'Planting the cherry blossom',
    description: 'Symbol of new beginnings on Christmas Eve',
    position: { x: 400, y: 700 },
  },
  {
    id: 'theme-legacy',
    type: 'theme',
    label: 'Legacy and continuity',
    description: 'Honoring the past while growing toward the future',
    position: { x: 600, y: 550 },
  },
  {
    id: 'relationship-friendship',
    type: 'relationship',
    label: 'Growing friendship',
    description: 'Bond between Elena and Marcus',
    position: { x: 250, y: 850 },
  },
];

export const SAMPLE_FLOWCHART_EDGES = [
  { id: 'e1', source: 'char-marcus', target: 'char-sophia', type: 'love', label: 'loved' },
  { id: 'e2', source: 'char-sophia', target: 'char-elena', type: 'part_of', label: 'grandmother of' },
  { id: 'e3', source: 'char-marcus', target: 'moment-marcus-arrives', type: 'part_of', label: 'arrives' },
  { id: 'e4', source: 'moment-marcus-arrives', target: 'moment-revelation', type: 'leads_to', label: 'leads to' },
  { id: 'e5', source: 'backstory-young-love', target: 'char-marcus', type: 'part_of', label: 'involves' },
  { id: 'e6', source: 'backstory-young-love', target: 'char-sophia', type: 'part_of', label: 'involves' },
  { id: 'e7', source: 'conflict-dying-garden', target: 'moment-revival', type: 'leads_to', label: 'resolved by' },
  { id: 'e8', source: 'char-elena', target: 'char-marcus', type: 'friendship', label: 'befriends' },
  { id: 'e9', source: 'moment-revival', target: 'moment-new-beginning', type: 'leads_to', label: 'culminates in' },
  { id: 'e10', source: 'theme-legacy', target: 'moment-new-beginning', type: 'part_of', label: 'embodied in' },
  { id: 'e11', source: 'char-elena', target: 'relationship-friendship', type: 'part_of', label: 'part of' },
  { id: 'e12', source: 'char-marcus', target: 'relationship-friendship', type: 'part_of', label: 'part of' },
];
