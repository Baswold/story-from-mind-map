export interface StoryTemplate {
  id: string;
  title: string;
  description: string;
  category: 'fiction' | 'romance' | 'mystery' | 'scifi' | 'fantasy' | 'example';
  content: string;
}

export const storyTemplates: StoryTemplate[] = [
  {
    id: 'hero-journey',
    title: "Hero's Journey",
    description: 'Classic heroic adventure structure',
    category: 'fantasy',
    content: `The village of Millbrook had been peaceful for generations, but that peace was about to end. Sarah, a young apprentice blacksmith, discovered an ancient map hidden in her late grandfather's workshop. The map depicted a path through the Darkwood Forest to the legendary Crystal Caves.

When goblins attacked the village that night, Sarah knew she had to act. The village elder revealed that the Crystal Caves held a powerful artifact that could protect Millbrook from the growing darkness. Sarah gathered her courage, packed her supplies, and set out on her quest.

In the forest, she met Marcus, a wandering knight who had lost his way. Together, they faced challenges: crossing treacherous rivers, solving ancient riddles, and battling shadow creatures. Marcus taught Sarah to fight, while Sarah's determination inspired Marcus to find his purpose again.

At the Crystal Caves, they discovered the artifact was a mirror that showed one's true self. The final guardian tested not their strength, but their character. Sarah and Marcus passed the test by showing compassion and sacrifice.

Returning to Millbrook with the mirror, they used its power to reveal the true nature of the goblin leader - a cursed prince seeking redemption. With understanding and forgiveness, the curse was broken, and lasting peace was achieved.`,
  },
  {
    id: 'mystery',
    title: 'Detective Mystery',
    description: 'Classic whodunit structure',
    category: 'mystery',
    content: `Detective Elena Rodriguez arrived at the Blackwood Manor on a stormy October evening. The wealthy industrialist James Blackwood had been found dead in his study, and everyone in the house was a suspect.

There were five people in the manor that night: Catherine, his second wife who stood to inherit everything; Daniel, his estranged son from his first marriage; Margaret, the loyal housekeeper who had served the family for thirty years; Dr. Thomas Reed, James's business partner; and Victoria, Catherine's sister who had been staying at the manor.

Elena examined the study carefully. James had been poisoned, but the teacup on his desk was empty and cleaned. The window was locked from the inside, and there were no signs of struggle. The will had been changed just days before, cutting Daniel out completely.

As Elena interviewed each suspect, contradictions emerged. Catherine claimed she was in town shopping, but the boutique owner couldn't confirm her alibi. Daniel had been seen arguing with his father that morning. Margaret seemed to know more than she was saying. Dr. Reed had gambling debts. Victoria was nervous and evasive.

The breakthrough came when Elena discovered a hidden passage behind the bookshelf. Someone had used it to enter the study, poison James's tea while he stepped out, and escape before he returned. Fingerprints on the passage door revealed the killer: Margaret. She had discovered James was planning to sell the manor and retire her without a pension after thirty years of service. Unable to accept this betrayal, she had taken matters into her own hands.`,
  },
  {
    id: 'romance',
    title: 'Second Chance Romance',
    description: 'Two people getting a second chance at love',
    category: 'romance',
    content: `Emma Chen hadn't been back to her hometown of Willow Creek in ten years. After building a successful career in New York as an architect, she never thought she'd return. But her grandmother's illness brought her home, and with it, the memories she'd tried to leave behind.

Jake Morrison still ran his family's bookstore on Main Street. When Emma walked through the door that first day, time seemed to stop. They had been inseparable in high school, planning a future together. Then Emma got accepted to Columbia and Jake's father fell ill, tying him to Willow Creek. They'd promised to make long distance work, but life had other plans.

"Hi, Jake," Emma said softly, her heart racing.

"Emma. It's been a long time." His voice was carefully neutral, but his eyes told a different story.

Over the following weeks, as Emma cared for her grandmother, she and Jake kept running into each other. Coffee at the local cafe. A chance meeting at the farmer's market. Slowly, they began talking again, sharing what their lives had become.

Jake had transformed the bookstore into a community hub with author events and a cozy cafe. Emma had designed award-winning buildings but felt empty inside. They both realized they had built the lives they thought they wanted, but something was missing.

One evening, while helping organize books, Emma found a letter tucked in an old novel. It was from Jake, written ten years ago but never sent. In it, he poured out his heart, explaining why he couldn't leave but hoping she'd wait for him.

"I never meant for you to see that," Jake said quietly.

Emma turned to him, tears in her eyes. "I would have waited, Jake. I would have come back."

"You're here now," he said, taking her hand. "Is it too late for a second chance?"

Emma knew returning to New York meant giving up her career. But looking at Jake, at the town she'd once called home, she realized she'd been running from what she really wanted. Some chances were worth taking.`,
  },
  {
    id: 'scifi-first-contact',
    title: 'First Contact',
    description: 'Humanity\'s first encounter with aliens',
    category: 'scifi',
    content: `Dr. Mei Lin was monitoring the SETI array when the signal came through. It wasn't random noise or a pulsar. It was mathematical, deliberate, and undeniably artificial. Humanity was not alone.

The message was simple: coordinates, a date, and a binary sequence that translated to "peaceful meeting." The date was exactly six months away. The coordinates pointed to a location in the asteroid belt.

The UN hastily assembled the first contact team. Mei was chosen as the chief scientist, along with linguist David Foster, anthropologist Amara Okoye, diplomat James Chen, and astronaut Ana Volkov. Their mission: represent humanity to an unknown alien intelligence.

The journey to the rendezvous point took four months aboard the specially modified spacecraft Endeavor. During that time, the team prepared for every scenario they could imagine. What would the aliens look like? How would they communicate? What did they want?

When they arrived at the coordinates, they found a structure unlike anything human engineers had conceived. It was crystalline, massive, and pulsing with a soft blue light. As the Endeavor approached, a section of the structure transformed, creating a docking port perfectly sized for their ship.

Inside, they met the Architects. They weren't biological beings but entities of pure energy, housed in crystalline matrices. Through a combination of mathematics, light patterns, and quantum resonance, communication began.

The Architects had been observing humanity for centuries, waiting for us to develop the technology to hear their call. They represented a coalition of thousands of species, all working to preserve knowledge and foster growth across the galaxy. They wanted to invite humanity to join them, but the choice had to be freely made.

The team spent weeks learning from the Architects, understanding the responsibilities and opportunities that came with joining the galactic community. When they returned to Earth with their report, humanity faced its greatest decision: remain isolated in our small corner of the universe, or step forward into a larger cosmic family.`,
  },
  {
    id: 'simple-example',
    title: 'Simple Example Story',
    description: 'A basic story to test the flowchart features',
    category: 'example',
    content: `Alice and Bob were best friends who lived in the small town of Riverside. They had grown up together, sharing adventures and secrets since childhood.

One day, Alice found a mysterious old key in her grandmother's attic. The key had strange symbols carved into it, and a tag that simply read "River's End." Bob suggested they investigate River's End, an abandoned lighthouse at the edge of town that nobody visited anymore.

When they arrived at the lighthouse, the key fit perfectly into a hidden door. Inside, they discovered a room filled with paintings and journals belonging to Alice's great-grandmother, Charlotte, who had been a famous artist before disappearing fifty years ago.

The journals revealed that Charlotte had fallen in love with a lighthouse keeper named Thomas. Their romance had been forbidden by Charlotte's wealthy family, who wanted her to marry someone of their choosing. Charlotte and Thomas had planned to run away together, but the day before they were to leave, Thomas died in a storm while trying to save a ship.

Charlotte, heartbroken, had turned the lighthouse into a memorial to their love, filling it with paintings of their time together. She spent her final days there before passing away peacefully.

Alice and Bob decided to restore the lighthouse and turn it into a museum honoring Charlotte and Thomas's story. The town embraced the project, and the lighthouse became a symbol of enduring love and the importance of following your heart.

Through this adventure, Alice and Bob's friendship grew even stronger, and they both learned that sometimes the greatest treasures are the stories of those who came before us.`,
  },
];
