// The word lists behind Letterlink: six categories of ordinary single words, each list kept
// as one space-separated string and split at load. Every word is a real, common English word;
// a word only counts when it is in the category the round is asking for right now. Words are
// stored lowercase; the game shows them in capitals. Two-letter words are left out of play
// (the rules ask for words of three letters or more), so a list word shorter than that is
// skipped when the sets are built.
const RAW = {
  ANIMALS:
    'aardvark alligator ant ape armadillo badger bat bear beaver bee beetle bison boar bobcat buffalo bull butterfly camel cat caterpillar cheetah chicken chimpanzee chipmunk cobra cougar cow coyote crab crane cricket crocodile crow cuckoo deer dog dolphin donkey dove dragonfly duck eagle eel elephant elk emu falcon ferret finch fish flamingo fox frog gazelle gecko gerbil giraffe goat goose gorilla hamster hare hawk hedgehog heron herring hippo horse hummingbird hyena iguana jaguar jellyfish kangaroo koala ladybug lamb lemur leopard lion lizard llama lobster lynx macaw magpie mammoth manatee mantis marmot meerkat mole monkey moose mosquito moth mouse mule newt nightingale ocelot octopus opossum ostrich otter owl oyster panda panther parrot peacock pelican penguin pigeon platypus porcupine possum puffin puma python quail rabbit raccoon rat raven reindeer robin salmon scorpion seagull seal shark sheep shrimp skunk sloth snail snake sparrow spider squirrel starfish stork swan tapir termite tiger toad tortoise toucan trout tuna turkey turtle urchin viper vulture walrus wasp weasel whale wolf wombat woodpecker worm xerus yak zebra',
  FOOD:
    'apple apricot artichoke asparagus avocado bacon bagel banana barley basil beans beef beet berry biscuit blueberry bread broccoli brownie butter cabbage cake candy carrot cashew cauliflower celery cheese cherry chicken chili chips chocolate cinnamon coconut coffee cookie corn crab cracker cranberry cream cucumber cupcake curry custard dates donut dumpling egg eggplant elderberry falafel fennel fig fish fries garlic ginger grape grapefruit gravy guava ham honey hummus jam jelly kale kebab ketchup kiwi lamb lasagna lemon lentil lettuce lime lobster macaroni mango maple margarine marshmallow mayonnaise meatball melon milk mint muffin mushroom mustard nachos nectarine noodle nutmeg oats olive omelette onion orange oregano oyster pancake papaya pasta peach peanut pear peas pecan pepper pickle pie pineapple pizza plum popcorn pork porridge potato pretzel prune pudding pumpkin quiche quinoa radish raisin raspberry rice rosemary rye salad salmon salsa salt sandwich sauce sausage scallop scone sesame shrimp soup spaghetti spinach squash steak strawberry sugar sushi taco tamale tangerine tapioca tart tea thyme toast tofu tomato tortilla tuna turkey turnip udon vanilla veal waffle walnut wasabi wheat xigua yam yogurt zucchini',
  PLACES:
    'amsterdam ankara athens atlanta auckland austin baghdad bangkok barcelona beijing berlin bogota boston brasilia brussels bucharest budapest cairo calgary canberra chicago copenhagen dakar dallas damascus darwin delhi denver detroit dhaka dubai dublin durham edinburgh edmonton essen florence frankfurt geneva genoa glasgow granada guangzhou hamburg hanoi harbin havana helsinki hobart honolulu houston hyderabad indianapolis istanbul jakarta jerusalem johannesburg kabul karachi kathmandu kyoto lagos lahore leeds leipzig lima linz lisbon liverpool london lyon madrid malaga manchester manila marseille melbourne memphis miami milan minsk mombasa montreal moscow mumbai munich muscat nagoya nairobi naples nashville nassau nice norfolk nottingham novosibirsk oakland odessa osaka oslo ottawa oxford padua palermo panama paris perth philadelphia phoenix pisa pittsburgh plymouth portland prague pretoria quebec quito raleigh rennes reykjavik riga rome rotterdam sacramento salzburg santiago sapporo seattle seoul seville shanghai sheffield shenzhen singapore sofia stockholm strasbourg stuttgart sydney taipei tallinn tampa tangier tbilisi tehran thessaloniki tianjin tokyo toledo toronto toulouse tripoli tunis turin ulaanbaatar utrecht valencia vancouver venice verona vienna vilnius warsaw washington wellington winnipeg wuhan xian yokohama york zagreb zurich',
  THINGS:
    'anchor airplane album antenna balloon basket bathtub battery bed bell bicycle binoculars blanket blender book bottle bowl box bracelet brick bridge broom brush bucket button cable camera candle cannon canvas cap carpet cart castle chain chair chalk charger chess chimney clock closet coat coin comb compass computer couch crane crayon crown cup curtain cushion dart desk diary dice doll door drum dryer easel earring elevator engine envelope eraser fan fence file firework flag flashlight fork fountain frame fridge funnel garage gate gem gift globe glove glue guitar hammer hammock hanger harmonica hat helmet hose iron jacket jar jet jewel joystick kettle key kite knife ladder lamp laptop lantern lawnmower lens letter library lighter lighthouse lock luggage magnet map marble mask mattress medal microscope mirror mixer monitor motorcycle nail napkin needle net newspaper notebook oven paddle paint pan paper parachute pen pencil perfume phone photo piano picture pillow pin pipe plane plant plate plug pocket poster pot printer puzzle quilt radio raft rail rake razor refrigerator remote ribbon ring robot rocket rope rug ruler saddle safe sailboat scale scarf scissors scooter screen screwdriver sculpture seat shampoo shelf shield shoe shower sink skateboard sketchbook sled smartphone soap sock sofa spade speaker spoon spray statue stereo stove straw suitcase sunglasses sweater swing sword table tambourine tape taxi telescope television tent thermometer thread ticket tie toaster toilet tool toothbrush towel toy tractor train trampoline tray tricycle tripod trombone trumpet trunk tub tunnel typewriter umbrella uniform urn vacuum van vase vault vest violin wagon wallet wardrobe watch wheel whistle window windmill wine wire wrench xylophone yacht yarn zipper',
  NATURE:
    'acorn alpine autumn avalanche bamboo bark bay beach birch blossom breeze brook bud bush cactus canyon cave cedar cliff cloud clover coast comet coral creek daisy dawn desert dew dune dusk earth eclipse elm ember fern field firefly fjord flame flower fog forest frost galaxy garden glacier grass grove hail harbor harvest hazel hill horizon hurricane iceberg island ivy jungle lake landscape lava leaf lightning lilac lotus maple meadow meteor mist moss mountain nebula oak ocean orchid pine planet pond prairie quartz rainbow rain reef river rock rose sand sea season seed shell sky snow soil spring star storm stream summer sun sunrise sunset swamp thunder tide tornado tree tulip valley volcano waterfall wave wildflower wind winter woodland',
  JOBS:
    'actor artist author baker banker barber blacksmith builder butcher carpenter cashier chef chemist cleaner clerk coach cook courier dancer dentist designer detective doctor driver editor electrician engineer farmer firefighter fisherman florist gardener guard hairdresser inspector instructor janitor jeweler journalist judge lawyer librarian lifeguard locksmith manager mechanic musician nurse officer painter pharmacist photographer pilot plumber poet porter programmer quartermaster sailor scientist secretary singer soldier surgeon tailor teacher technician translator undertaker veterinarian waiter welder writer zoologist',
};

/** The category names, in the order a round cycles through them. */
export const CATEGORIES = ['ANIMALS', 'FOOD', 'PLACES', 'THINGS', 'NATURE', 'JOBS'];

/** Each category's playable words as a Set, built once from RAW. */
export const WORD_SETS = {};
for (const name of CATEGORIES) {
  WORD_SETS[name] = new Set(
    RAW[name].split(' ').filter((word) => word.length >= 3),
  );
}

/** Every word of a category, as an array, for picking start words. */
export const WORD_LISTS = {};
for (const name of CATEGORIES) {
  WORD_LISTS[name] = [...WORD_SETS[name]];
}

/**
 * All the words of `category` that start with `letter` and are not in `used`
 * (a Set of words already played this round), in list order.
 */
export function wordsStartingWith(category, letter, used) {
  const out = [];
  for (const word of WORD_LISTS[category]) {
    if (word[0] === letter && !used.has(word)) out.push(word);
  }
  return out;
}
