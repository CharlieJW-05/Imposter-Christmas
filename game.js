const decks = {
  Animals: [
    ["Penguin", "Ice"], ["Elephant", "Safari"],
    ["Monkey", "Branches"], ["Giraffe", "Treetops"],
    ["Kangaroo", "Bounce"], ["Dolphin", "Waves"],
    ["Turtle", "Shell"], ["Sloth", "Sleepy"],
    ["Rabbit", "Burrow"], ["Tiger", "Jungle"],
    ["Octopus", "Reef"], ["Parrot", "Colourful"],
    ["Butterfly", "Wings"], ["Owl", "Night"], ["Bee", "Flowers"]
  ],
  Food: [
    ["Pizza", "Slice"], ["Spaghetti", "Italian"],
    ["Popcorn", "Cinema"], ["Pancakes", "Syrup"],
    ["Banana", "Peel"], ["Cheese", "Dairy"],
    ["Ice cream", "Frozen"], ["Watermelon", "Summer"],
    ["Toast", "Breakfast"], ["Chocolate", "Bar"],
    ["Carrot", "Crunchy"], ["Cupcake", "Icing"],
    ["Soup", "Bowl"], ["Sandwich", "Lunch"], ["Cereal", "Milk"]
  ],
  Places: [
    ["Beach", "Sand"], ["Library", "Shelves"],
    ["Zoo", "Wildlife"], ["School", "Lessons"],
    ["Cinema", "Screen"], ["Airport", "Passport"],
    ["Bakery", "Bread"], ["Playground", "Swings"],
    ["Farm", "Tractor"], ["Museum", "History"],
    ["Castle", "Knights"], ["Supermarket", "Trolley"],
    ["Swimming pool", "Lanes"], ["Restaurant", "Menu"],
    ["Campsite", "Tent"]
  ],
  Objects: [
    ["Umbrella", "Rain"], ["Toothbrush", "Mint"],
    ["Backpack", "Straps"], ["Pillow", "Dreams"],
    ["Mirror", "Glass"], ["Bicycle", "Wheels"],
    ["Balloon", "Party"], ["Sunglasses", "Sunshine"],
    ["Scissors", "Blades"], ["Clock", "Time"],
    ["Spoon", "Stir"], ["Teddy bear", "Cuddles"],
    ["Camera", "Flash"], ["Suitcase", "Holiday"], ["Kite", "Wind"]
  ],
  Activities: [
    ["Swimming", "Goggles"], ["Dancing", "Rhythm"],
    ["Painting", "Brush"], ["Fishing", "Bait"],
    ["Baking", "Oven"], ["Camping", "Outdoors"],
    ["Singing", "Microphone"], ["Reading", "Pages"],
    ["Cycling", "Helmet"], ["Bowling", "Pins"],
    ["Climbing", "Rope"], ["Gardening", "Soil"],
    ["Juggling", "Catch"], ["Sleeping", "Pillow"], ["Hide and seek", "Counting"]
  ],
  Nature: [
    ["Rainbow", "Colours"], ["Volcano", "Eruption"],
    ["Waterfall", "Spray"], ["Snowflake", "Winter"],
    ["Ocean", "Tide"], ["Thunder", "Storm"],
    ["Sunflower", "Yellow"], ["Mountain", "Altitude"],
    ["Moon", "Orbit"], ["Cactus", "Desert"],
    ["Cloud", "Sky"], ["River", "Current"],
    ["Forest", "Trees"], ["Cave", "Echo"], ["Island", "Coast"]
  ]
};
export const categories = ["Random", ...Object.keys(decks)];
const pick = n => Math.floor(Math.random() * n);
export function newRound(names, category = "Random", previousWord = "") {
  if (!Array.isArray(names) || names.length < 3 || names.length > 12)
    throw new RangeError("Choose 3–12 players.");
  if (!categories.includes(category)) throw new RangeError("Unknown category.");
  const actual = category === "Random" ? categories[1 + pick(categories.length - 1)] : category;
  const pool = decks[actual].filter(([word]) => word !== previousWord);
  const [word, hint] = pool[pick(pool.length)];
  return {
    names: names.map((name, i) => name.trim() || `Player ${i + 1}`),
    category: actual, word, hint, impostor: pick(names.length), starter: pick(names.length)
  };
}
export function role(round, index) {
  if (!Number.isInteger(index) || index < 0 || index >= round.names.length)
    throw new RangeError("Unknown player.");
  return index === round.impostor ? null : round.word;
}
