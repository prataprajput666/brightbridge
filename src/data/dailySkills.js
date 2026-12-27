// Respectful, age-appropriate step-by-step Daily Life Skills lessons.
// Teachers can enable/disable individual lessons for each student profile.

export const DAILY_SKILLS_DATA = [
  {
    id: 'brush-teeth',
    title: 'Brushing Teeth',
    emoji: '🪥',
    summary: 'Keep your teeth clean and fresh every morning and night.',
    bgClass: 'card-soft-blue',
    steps: [
      { id: 'b1', emoji: '🪥', title: 'Get your toothbrush', text: 'Hold your toothbrush and rinse it with clean water.' },
      { id: 'b2', emoji: '🧴', title: 'Add a small amount', text: 'Put a pea-sized dot of toothpaste on the bristles.' },
      { id: 'b3', emoji: '😁', title: 'Brush gently', text: 'Brush front, back, and chewing surfaces gently in circles.' },
      { id: 'b4', emoji: '💧', title: 'Rinse and smile', text: 'Spit out the foam, rinse your mouth and brush with water.' },
    ],
  },
  {
    id: 'wash-hands',
    title: 'Washing Hands',
    emoji: '🧼',
    summary: 'Clean hands help keep you and your friends healthy.',
    bgClass: 'card-soft-teal',
    steps: [
      { id: 'w1', emoji: '💧', title: 'Wet your hands', text: 'Turn on the tap gently and wet both hands with clean water.' },
      { id: 'w2', emoji: '🧼', title: 'Use soap', text: 'Put soap on your hands and make soft bubbles.' },
      { id: 'w3', emoji: '🙌', title: 'Rub all parts', text: 'Rub palms, backs of hands, between fingers, and thumbs.' },
      { id: 'w4', emoji: '🧻', title: 'Rinse and dry', text: 'Rinse off all soap, turn off the tap, and dry with a towel.' },
    ],
  },
  {
    id: 'wear-clothes',
    title: 'Wearing Clothes',
    emoji: '👕',
    summary: 'Get ready comfortably and independently each day.',
    bgClass: 'card-soft-purple',
    steps: [
      { id: 'c1', emoji: '🧥', title: 'Choose clean clothes', text: 'Pick comfortable, clean clothes suited for the weather.' },
      { id: 'c2', emoji: '👕', title: 'Put on your top', text: 'Check the tag is at the back, then slide arms through sleeves.' },
      { id: 'c3', emoji: '👖', title: 'Put on trousers or skirt', text: 'Sit if comfortable, put one leg in at a time, and pull up.' },
      { id: 'c4', emoji: '👟', title: 'Put on socks and shoes', text: 'Match left and right shoes and fasten them safely.' },
    ],
  },
  {
    id: 'pack-bag',
    title: 'Packing a School Bag',
    emoji: '🎒',
    summary: 'Prepare everything you need so you feel calm and ready.',
    bgClass: 'card-soft-peach',
    steps: [
      { id: 'p1', emoji: '📋', title: 'Check your list', text: 'Look at your daily schedule to see what you need today.' },
      { id: 'p2', emoji: '📚', title: 'Pack books and pencils', text: 'Place notebooks neatly inside and close the pencil pouch.' },
      { id: 'p3', emoji: '💧', title: 'Add water and lunch', text: 'Make sure the water bottle lid is closed tight before packing.' },
      { id: 'p4', emoji: '🎒', title: 'Zip the bag', text: 'Close every zip calmly and place the bag near the door.' },
    ],
  },
  {
    id: 'greet-people',
    title: 'Greeting People',
    emoji: '👋',
    summary: 'Polite greetings help us build warm connections with others.',
    bgClass: 'card-soft-yellow',
    steps: [
      { id: 'g1', emoji: '👀', title: 'Notice the person', text: 'Face the person politely at a comfortable distance.' },
      { id: 'g2', emoji: '🙂', title: 'Share a warm smile', text: 'Offer a friendly smile or wave if that feels comfortable.' },
      { id: 'g3', emoji: '💬', title: 'Say hello', text: 'Say "Hello", "Good morning", or "Good afternoon".' },
      { id: 'g4', emoji: '🙏', title: 'Listen and say thank you', text: 'Use kind words like "Please", "Thank you", and "Goodbye".' },
    ],
  },
  {
    id: 'keep-clean',
    title: 'Keeping Surroundings Clean',
    emoji: '🧹',
    summary: 'A tidy space makes learning and relaxing easier.',
    bgClass: 'card-soft-green',
    steps: [
      { id: 'k1', emoji: '🗑️', title: 'Throw waste in the bin', text: 'Put wrappers, tissues, and scrap paper in the dustbin.' },
      { id: 'k2', emoji: '📚', title: 'Put items away', text: 'Return books, crayons, and tools back to their shelf.' },
      { id: 'k3', emoji: '🧽', title: 'Wipe small spills', text: 'Use a clean cloth to gently wipe your desk or table.' },
      { id: 'k4', emoji: '🧼', title: 'Wash hands after cleaning', text: 'Always finish by washing your hands with soap and water.' },
    ],
  },
  {
    id: 'daily-routine',
    title: 'Following a Daily Routine',
    emoji: '🗓️',
    summary: 'A predictable daily rhythm helps each day feel calm and clear.',
    bgClass: 'card-soft-pink',
    steps: [
      { id: 'd1', emoji: '🌅', title: 'Morning wake-up', text: 'Wake up, stretch gently, brush teeth, and wash your face.' },
      { id: 'd2', emoji: '🥣', title: 'Breakfast and get ready', text: 'Eat a healthy breakfast and put on clean clothes.' },
      { id: 'd3', emoji: '📖', title: 'Learn, play, and rest', text: 'Enjoy learning activities, movement breaks, and lunch.' },
      { id: 'd4', emoji: '🌙', title: 'Evening wind-down', text: 'Have dinner, tidy your bag, brush teeth, and rest for sleep.' },
    ],
  },
];
