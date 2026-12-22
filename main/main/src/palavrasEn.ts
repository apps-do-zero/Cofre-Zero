// Word list in English for passphrases. Short, common, easy to type, no repeats.
// Each word adds log2(PALAVRAS_EN.length) bits of entropy, so the bigger the list, the better.
const TEXTO = `
able acid actor adult agent air alarm album alert alien alley amber angel anger angle ankle apple april arena
arrow atlas attic audio autumn award bacon badge baker ballet bamboo banana banjo barn basil basket beach beard
beast berry bicycle birch bird biscuit blanket blast blossom boat bonus book boot bottle brain branch brave bread
breeze brick bridge bright broom brush bubble bucket buddy butter button cabin cable cactus camel camera candle
candy canoe canyon captain carbon cargo carpet carrot castle cattle cave cedar cellar cement chair chalk charm
cheese cherry chess chicken chimney cinema circle citrus clay clever cliff clock cloud clover coast cobra cocoa
coffee comet compass copper coral corn cotton cousin cradle crane crayon cream creek cricket crown crystal cuban
cube curtain cycle daisy dancer dawn delta desert diamond diary dinner dolphin donkey dragon drama dream drum
eagle earth echo eclipse elbow elder elephant ember engine envelope falcon family farmer feather fence fern
ferry fiddle field figure finger flame flannel flavor flute forest fossil fox frame frog frost galaxy garden
garlic gentle ginger giraffe glacier glass globe glove goat gold goose grape grass gravel guitar hammer harbor
harvest hawk hazel heart helmet herb hero hill honey horizon horse hotel island ivory jacket jaguar jelly jewel
jungle kettle kitten kiwi knight ladder lake lamp lantern leaf lemon lentil lily lion lizard lobster magnet
mango maple marble meadow melon mirror monkey moon moss motor mountain mouse muffin museum mustard napkin
needle nest noble north ocean olive onion orange orchid otter oyster paddle palace panda paper parrot pasta
peach peanut pearl pepper piano pickle pillow pilot pine planet plum pocket poem pond potato prairie pumpkin
puzzle quartz queen rabbit radar rain rainbow raven river robot rocket rose saddle sailor salad salmon sand
scarf school shadow sheep shell shield silver sketch sky slate snow spark spider spoon spring square squirrel
stable star stone storm summer sunset swan table tiger timber tomato tower train tulip tunnel turtle umbrella
valley velvet village violin walnut water whale wheat willow window winter wizard wolf wonder yellow zebra
`;

export const PALAVRAS_EN: string[] = Array.from(new Set(TEXTO.split(/\s+/).filter(Boolean)));
