# Writes art-requests.md, in the format tools/gen-art.js reads. THROWAWAY SPIKE.
STYLE='''STYLE: original layered cut-paper craft. Every object is a flat cutout made of a few layers of textured colored construction paper, with visible paper grain, tiny overlaps between layers and a clean, even, thick off-white cut border following the whole silhouette, like a sticker. Flat front-on view, no perspective, no 3D rendering, no clay, no knitted yarn. Warm autumn storybook palette: brick russet, teal, mustard, cream, forest green. Charming, funny, expressive. No text, no letters, no numbers, no watermark.
LAYOUT: empty transparent background. Objects are arranged in a strict regular grid, fully separated by wide empty gaps. Nothing touches or overlaps a neighbor. Nothing is cropped. No ground, no floor shadows, no grid lines, no labels.'''
CAST=dict(
 nora="NORA, a young mother with a big messy dark brown curly ponytail with orange tie, mustard yellow coat, cream sweater, blue trousers, brown boots",
 kit="KIT, a small excitable 6-year-old boy with brown curls under a navy flat cap, denim overalls, cream sweater, red shoes, clearly child sized",
 len="LEN, a gentle grandfather with wild fluffy white hair and big white eyebrows, forest green cardigan, plaid shirt, brown trousers, slippers",
 jo="JO, a bold young woman with dark brown skin, voluminous curly black hair under a coral red beanie, gold hoop earrings, teal coat, dark trousers, yellow boots",
 mika="MIKA, a bookish young man with swept black hair, round black glasses, rust red sweater with cream collar, grey trousers",
 dot="DOT, a plump cheerful diner owner with auburn curls, red polka-dot bow, teal cat-eye glasses, mint green waitress dress with cream apron",
 ray="RAY, a jolly grocer with a forest green turban, full black beard, olive shirt, navy denim apron",
 alma="ALMA, a dignified old woman with a white bob, round gold glasses, pearl earrings, plum cardigan, lace collar, long grey skirt",
 fay="FAY, a warm young mother with a long black side braid, lavender headband, lavender and cream striped sweater, long plum skirt",
 pip="PIP, a tiny mischievous 5-year-old girl with two dark curly hair puffs and big yellow bows, light blue sweater, red rain boots, clearly child sized",
 sol="SOL, a dreamy 9-year-old boy with dark brown skin and short curly black hair, mustard yellow sweater, cream collar, green shorts, clearly child sized")
BASE="1 standing relaxed, 2 walking with left leg far forward in a big exaggerated stride, 3 walking with right leg far forward and arms swapped in a big exaggerated stride, 4 sitting in side profile as if on an invisible bench"
SPECIAL=dict(
 nora="5 gulping a huge cup of coffee, 6 panicking and sprinting with hair flying",
 kit="5 jumping with both arms up in total joy, 6 folded into a paper airplane made out of himself, with his grinning face and navy cap on the nose of the plane",
 len="5 fast asleep sitting, mouth open, 6 crumpled up into a tired round ball of wrinkled paper made out of himself, with only his sleepy face, eyebrows and hair showing",
 jo="5 furious, shaking a fist at the sky, 6 dancing wildly on one leg",
 mika="5 standing with his nose buried deep in an enormous open book, 6 dizzy with spiral eyes after bumping his head",
 dot="5 proudly flipping a pancake high out of a frying pan, 6 laughing hard with hands on belly",
 ray="5 juggling five oranges with intense concentration, 6 shocked, arms flung wide, shouting",
 alma="5 watering with a tin watering can, 6 slyly triumphant holding up a chess queen",
 fay="5 waving hello warmly, 6 sweeping both arms out dramatically while singing",
 pip="5 stomping hard with both boots, water splashing, 6 sneaking on tiptoe with a naughty grin",
 sol="5 gazing upward in wonder with sparkling eyes, 6 lying flat on his belly, chin in hands")
def pair(a,b): return f'''Create a sprite sheet of exactly 12 full-body character cutouts in a grid of 6 columns and 2 rows. The attached reference shows this cast's faces; keep each person recognizable but redraw them in the paper style below. Big heads, small bodies, stubby limbs, simple dot eyes, rosy cheeks. Each character faces RIGHT in three-quarter view in every pose, and keeps identical clothes, colors, proportions and scale across the row.
TOP ROW is always {CAST[a]}. Six poses left to right: {BASE}, {SPECIAL[a]}.
BOTTOM ROW is always {CAST[b]}. Six poses left to right: {BASE}, {SPECIAL[b]}.'''
P=['stand','walka','walkb','sit','x1','x2']
req=[]
def add(id,kind,file,names,prompt,refs='sheet-1.png'):
    r='' if not refs else f' · refs: `{refs}`'
    req.append(f"**{id} · {kind} · save as `{file}` · names: `{','.join(names)}`{r}**\n\n```text\n{prompt}\n{STYLE}\n```\n")
pairs=[('nora','kit'),('len','jo'),('mika','dot'),('ray','alma'),('fay','pip')]
for i,(a,b) in enumerate(pairs,1):
    add(f'CO-{i}','Character sheet',f'sheet-{i}.png',[f'{c}-{p}' for c in(a,b) for p in P],pair(a,b),'' if i==1 else 'sheet-1.png')
solp=pair('sol','sol').split('BOTTOM ROW')[0]
add('CO-6','Character sheet','sheet-6.png',[f'sol-{p}' for p in P]+['dog-stand','dog-run','cat-sit','cat-walk','pigeon-stand','pigeon-peck'],
 solp+'BOTTOM ROW is six animal cutouts, all facing right: 1 a scruffy tan terrier standing with tongue out, 2 the same terrier running flat out with a long stolen baguette in its mouth, 3 a round grey cat sitting smugly, 4 the same cat walking with tail up, 5 a fat self-important pigeon standing, 6 the same pigeon pecking.')
add('CO-7','Building sheet','sheet-7.png',['townhall','flats','grocery','bookshop','rowhouse','school'],
 '''Create a sprite sheet of exactly 6 small-town building fronts in a grid of 3 columns and 2 rows, each a pop-up book facade seen perfectly straight on with a flat bottom edge and glowing warm yellow windows. TOP ROW: 1 cream town hall with columns and a green domed clock tower, 2 tall brick apartment house with slate roof, window boxes and a blue door, 3 green grocery with striped awning and crates of fruit. BOTTOM ROW: 4 narrow mustard bookshop with a big window full of books and a hanging sign shaped like an open book, 5 teal row house with a red door and crooked chimney, 6 wide red brick school with a bell tower and blue double doors.''')
add('CO-8','Building sheet','sheet-8.png',['diner','dinerinside','counter','table','bus','car'],
 '''Create a sprite sheet of exactly 6 objects in a grid of 3 columns and 2 rows. TOP ROW: 1 a wide retro teal and cream diner facade with a rounded red roof, seen perfectly straight on, flat bottom, round-window door on the left and one wide window with hanging lamps, 2 the inside back wall of the same diner as a wide plain rectangle: cream wall, checkered lower half, shelves of mugs, pie case, coffee machine, wall clock without numbers, 3 a long teal diner counter with three red stools. BOTTOM ROW: 4 a small round cafe table with checkered cloth, coffee pot and pancakes, 5 a long friendly red and cream town bus in pure side view facing right, 6 a tiny round mustard car in pure side view facing left, driven by a very serious sheepdog.''')
add('CO-9','Prop sheet','sheet-9.png',['treered','treegold','treegreen','pine','lamp','bench','stop','flowers','fountain','chess','boat','monster','house1','house2','house3'],
 '''Create a sprite sheet of exactly 15 objects in a grid of 5 columns and 3 rows, each seen straight on. TOP ROW: 1 round red maple tree, 2 round golden tree, 3 round green tree, 4 pine tree, 5 old-fashioned street lamp. MIDDLE ROW: 6 wooden park bench, 7 bus stop pole with a round sign showing a tiny bus picture, 8 flower bed, 9 small stone fountain with paper water, 10 small table with a chessboard. BOTTOM ROW: 11 folded paper sailboat with a duck captain, 12 friendly green lake monster neck and head wearing a tiny sailor hat, cut flat at the bottom, 13 small brick cottage, 14 small yellow cottage, 15 tall thin green house.''')
add('CO-10','Sky sheet','sheet-10.png',['sun','sunshades','moon','moonsleep','star','cloud','cloudbunny','whale','plane','balloon','geese','ufo','cow','sheep','shooting'],
 '''Create a sprite sheet of exactly 15 funny sky objects in a grid of 5 columns and 3 rows. TOP ROW: 1 smiling round sun with paper rays, 2 the same sun wearing cool sunglasses, 3 round cream moon with craters and a gentle awake face, 4 the same moon asleep wearing a blue nightcap, 5 one gold star with a tiny face. MIDDLE ROW: 6 fluffy white cloud, 7 fluffy white cloud shaped like a rabbit, 8 smiling cloud-white whale with blue belly facing right, 9 large folded white paper airplane facing right, 10 striped hot air balloon with a bear in the basket. BOTTOM ROW: 11 single connected cutout of three geese in flight facing right, the last one carrying a suitcase, 12 small teal flying saucer with a confused alien, 13 surprised cow floating with legs dangling, 14 woolly sheep leaping to the right, 15 shooting star with a rainbow paper tail, head pointing right.''')
open('art-requests.md','w').write('''# Art requests: Common Hours paper town (throwaway spike)

Save results in `games/common-hours/art-src/`. Reference: `moodboards/cast.jpg`

'''+'\n'.join(req))
