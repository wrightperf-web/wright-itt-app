// Book One script and bond scenes. Edit the words here; tools/voice-lines.cjs turns them into a recording sheet.
// @id background        starts a scene. 1a = before stage 1, 1b = after it, E3 = Eira's rank 3 talk.
// K: words | feeling     a spoken line. K Kael, E Eira, T Tarin, V Vesper, A Aldric, P Pip, W Wren's letters, L Lucan, C The Crownless, D Dead soldier,
//    G Greta, B Bram, H Hilda, O Odile, M Marta, J Joss (side quests, Q1a = before the first job)
// * words                narration, not voiced
// ? reply | points | E: answer | feeling     one of the replies the player picks from
// # bg name, # flash, # shake, # black       stage effects
var SCENES=`
@1a road
W: Dear big important guard. Twelve gold! We're rich! Please don't die for twelve gold. Hold out for fifteen. | teasing
W: Wear the scarf. You look like a hero in it. Without it you look like a fence post. | grinning
E: Is that from home? | kind
K: My sister. She thinks I'm a hero. I haven't corrected her. | warm, amused
E: I'm Eira. I'm the one you're guarding, so I hope she's right. | light
K: It's a quiet road. Three hours, and nothing ever happens up here. | confident
# shake
* The horses scream and bolt.
K: I'd like to take that back. | flat
E: They forgot to mention the wolves. | calm, drawing a blade
K: You keep a sword in your medicine bag? | startled
E: I've found it saves on bandages. | dry
@1b road
E: Sit. You're bleeding on my good cloak. | firm
K: It's nothing. | brushing it off
E: Everyone says that. Some of them were wrong. | quiet
K: How many flowers is that, in your hair? | curious
E: One for every patient I brought home. | fond
E: This white one, though... I can never remember whose it was. | puzzled
K: Where are you headed after this? | casual
E: Wherever the guards keep getting bitten. So, with you. | smiling
@2a bridge
D: Toll. | hollow
K: Right. How much? | careful
D: One coin. With the king's face. | hollow
E: He's holding one up. Kael, I don't know that crown. | uneasy
T: Nobody does. It's a hundred years gone. | dry, from the cage
K: There's a man in the cage. | surprised
T: Good eyes. | flat
E: How long have you been up there? | worried
T: Two days. I didn't have the coin either. | flat
K: Would he take twelve gold? | hopeful
D: Then pay in names. | cold
K: I don't like how he said that. | low
@2b bridge
T: Thanks. I owe you one. I don't like owing. | gruff
E: Were you alone? | gentle
T: Yes. | certain
K: Then why are there two bows in the cage? | curious
* Tarin picks up the second bow. He is quiet for a long time.
T: It's strung for a left hand. I shoot right. | slow
E: Maybe it was there before you? | trying to help
T: The wax on the string is fresh. It's my wax. | shaken, hiding it
K: Come with us. We'll find out whose it is. | steady
T: I track alone. | automatic
T: ...I think I track alone. | unsure
@3a ridge
T: Look at their necks. | low
E: Collars? Who puts a collar on a wolf? | disturbed
T: Someone who wants them walking in a line. Toward the city. | grim
P: Excuse me! Coming through! Mail! | shouting, running
K: Is that a kid? | alarmed
P: Courier. Kids don't have a badge. | proud, out of breath
P: Are you Kael with the red scarf? I've got one for you. Somebody drew a goat on it. | cheerful
K: That's my sister. That's our goat. | laughing
W: Dear hero. Gerald died. We gave him a proper funeral. I said you cried. Don't make me a liar. | mock serious
K: Poor Gerald. | sincere
T: Wolves. | flat
K: Right. Yes. Wolves. | snapping out of it
@3b ridge
T: There's a seal on this collar. Hollow Keep. | grim
E: That keep has been empty for a century. | doubtful
P: Hope not. I've got a letter for its lord. | bright
K: Who sent it? | curious
P: That's the funny part. It doesn't say. It was the first letter in my bag when I got the bag. | puzzled
T: This paper's older than all of us put together. | uneasy
P: So it's a bit late. I've never missed a delivery, and I'm not starting with this one. | stubborn
E: We can't take her up there. | worried
P: I know a shortcut. You don't. | smug
K: You stay behind Tarin. | firm
P: Done. Is he always this cheerful? | whispering loudly
T: Yes. | flat
@4a keep
L: That's far enough. | hoarse, commanding
K: We don't want trouble. We want the wolves to stop. | steady
L: The wolves keep people away. People come here and want to sit down. | bitter
K: In that? It's covered in snow. | honest
V: Oh, I like him. | amused, from the gate
L: Be quiet, witch. | sharp
P: Letter for the lord of Hollow Keep! Is that you? | small but brave
L: There is no lord. The crown ate my father. I will let no one else sit here. | raw
E: I'm sorry. What was his name? | gentle
L: You'll say I never had one. They all do. | breaking
L: Draw your sword. | cold again
@4b keep
* The prince vanishes into smoke. The chains fall off the gate.
V: Four years on a gate. My back will never forgive that man. | stretching, light
K: Are you all right? | concerned
V: Ask me after a bath. Vesper. Witch. I don't bite before dinner. | playful
E: What did he mean, the crown ate his father? | serious
V: Grief makes people say strange things. | too quick
T: You're lying. | flat
V: You're rude. We all have gifts. | smooth
P: He didn't take his letter. | sad
K: Hold on to it. I think we'll see him again. | kind
E: Kael, there are people outside. A lot of them. They're cheering. | amazed
K: At who? | lost
V: You threw out the ghost, scarf boy. I think you own a castle. | delighted
@5a city
W: Dear King Fence Post. A castle?! I'm telling everyone. I've already told everyone. Is there a room for me? | overjoyed
K: I'm giving her the one with the balcony. | happy
E: You should. She can teach you to sit on a throne properly. | teasing
# shake
* A bell rings. The sound comes from under the floor.
P: The towers aren't moving. | nervous
T: It's below us. | low
V: Forty-one. Forty-two. | under her breath
K: You're counting. | noticing
V: Old habit. | dodging
* The last bell fades.
V: Forty-three. There were forty-two last night. | pale
K: Vesper. What are they? | serious
V: A king can still command an army after he dies. Draw your sword first. Then ask me. | quiet
@5b city
K: I'm asking now. | firm
V: The man who built this city made a bargain. The bells are the bill. | careful
E: What did he pay with? | dreading it
V: I don't know all of it. | looking away
T: That's twice. | flat
V: Then count them, ranger, and when I get to five you can throw me back on the gate. | brittle
K: Nobody's going back on any gate. | gentle
V: ...You shouldn't say things like that to people. They start believing you. | soft
P: There's a knight down there. A live one. He's fighting all of them by himself. | breathless
K: How long has he been at it? | alarmed
P: I asked. He said, what year is it? | wide-eyed
@6a deep
* Blue fire lights the catacombs. Lucan holds a glowing thread tied to a kneeling knight.
L: You took my keep. So I came for its last guard. | cold
A: My prince. Let me go back to my post. | exhausted
L: Your post was the gate, Aldric. You opened it. | venomous
K: What is he talking about? | low
V: Later. That thread is the man's soul. | urgent
L: A hundred years he stood here and never said sorry. In my legion he won't have to. | shaking
E: You're hurting him. | angry
L: I want someone to remember what he did! | shouting
K: Then tell us. Put the thread down and tell us. | reaching out
L: I've told everyone. You look right through me. | broken
A: Stranger. If I rise as one of them, strike quickly. | calm
K: Not happening. | firm
@6b deep
A: I am in your debt. Aldric, royal guard. To which king do I report? | formal
P: Him. He was a road guard in spring. | helpful
A: ...I have served worse. | considering it
V: He's funny. Is he allowed to be funny? | amused
E: Lucan said you opened a gate. | careful
A: On the king's order. I asked no questions. I was very proud of that, once. | ashamed
A: May I ask you something? The king had a son. I taught him to ride. I can see his face. | slow
A: I cannot find his name. Do you know it? | lost
T: No record of any son. Just a grandson. Lucan. | uneasy
K: How do you have a grandson without a son? | chilled
* Nobody answers. Vesper closes her bag over the corner of a book.
K: Come upstairs, Aldric. When did you last eat? | kind
A: I would have to ask what year it is again. | dry
@7a vault
* A vault door as tall as a house, covered in handprints. Aldric kneels in front of it.
A: The first king traded our lives for his. Today we collect. | grim
E: These handprints. Some of them are so small. | hushed
P: This one's my size. | quiet
K: Pip, come stand by me. | gentle
L: Don't open it. | tired
K: You could help us. | hopeful
L: You'd go in angry and come out wearing it. They all do. My grandfather went in frightened for his people. | almost kind
L: He was a good man. That is the part no one tells you. | grieving
K: I don't want a crown. | certain
L: Nobody wants it. One day you'll need it. | final
* He draws his sword.
L: Forgive me. I only know one way to keep a door shut. | resolved
@7b vault
* Lucan lies on the floor with his helmet off. He is young. Kael kneels beside him.
L: I was nine. I was holding his hand. Then I was holding nothing, and everyone asked why I was crying. | fading
E: Don't talk. Let me... | desperate
L: No. Let me. Someone has to hear it. | pleading
K: I'm here. What was his name? | steady
L: Edric. | barely there
K: Edric. | clear
* Aldric covers his face.
A: Edric. He was afraid of horses. I told him he would grow out of it. | breaking
L: You said it. You both said it. | amazed
L: Keep it for me. Please. Don't put it down. | last breath
K: I won't. I promise. | quiet
* Behind them, Vesper opens a small black book and writes one word.
P: I've still got his letter. | crying
K: Then we'll find out who sent it. | holding it together
@8a abyss
* A cavern the size of a city. A dragon wearing a crown of bones opens one eye.
C: A guard. A healer. A liar. A child. How small my guests have become. | vast, slow
K: You're the one sending the wolves and the dead. | steady
C: I am the one who kept this city standing for a thousand nights. Sit. I will give you a thousand years. | tempting
K: And what do you take? | wary
C: Nothing you will miss. | gentle, terrible
A: Your Majesty. What have you become? | horrified
C: Hungry, Aldric. | almost human
E: Kael. We only need tomorrow. | gripping his shoulder
K: You heard her. No deal. | smiling
@8b abyss
# shake
* The dragon falls. Its tail comes down toward Eira. The crown has rolled to Kael's feet.
K: Eira! | screaming
V: Kael, don't touch it! | screaming
# flash
* His hand closes on the crown. Gold light. Everything stops. Then Eira is safe in his arms.
E: You're shaking. What did you do? | scared
K: One second. I only used it for one second. | dazed
V: Who did you think of? When you touched it, who did you think of? | afraid
K: Nobody. I'm fine. I feel fine. | lightly
# bg dawn
* Dawn over the City of Bells. The crown has been melted into new bells. They ring for the first time.
A: A bell for every village on the Wolf Road. It is a good use for a bad thing. | content
P: Mail for the king! This one's been chasing you since the ridge. | grinning
K: Who writes to me? | laughing
P: Who do you think? Same terrible handwriting as always. | cheerful
W: Dear important person. Did you win? Did you wear the scarf? If you lost the scarf, I'm telling everyone you cried at Gerald's funeral. | teasing
W: I packed my bag. I'm taking the balcony room. See you soon. | excited
K: This is sweet. I think it's meant for someone else. | smiling, puzzled
* Nobody speaks. Eira's smile fades.
E: Kael. Who gave you that scarf? | very quiet
K: I... | touching it
# black
* One bell rings, far underground.
V: Forty-four. | whisper, over black
@E2 camp
K: It's past midnight. You're still rolling bandages. | quiet
E: If I do it tonight, I don't have to do it tomorrow with someone shouting. | matter-of-fact
K: Do you ever sleep? | concerned
E: I lie down and go through everyone I've treated. By the time I reach the end, it's morning. | light, tired
? Give me half the pile. | 10 | E: You fold like a man wrapping a fish. ...Thank you. Sit closer to the light. | amused, touched
? That's a lot of people to carry. | 7 | E: They're not heavy. It's the quiet after them that is. | soft
? You should rest. | 4 | E: That's what I tell everyone. Nobody listens to me, either. | wry
E: Same time tomorrow? I have about forty more. | smiling
@E3 keep
* The line outside the keep's sickroom goes down the stairs. Eira has not sat down since dawn.
K: When did you last eat? | firm
E: I had some of the soup. Yesterday. I think it was yesterday. | distracted
K: Sit. I made eggs. | proud
E: Kael. What did you do to these eggs? | horrified, polite
? They're a family recipe. | 7 | E: I'm so sorry about your family. | deadpan
? Medicine. You have to finish it. | 10 | E: Oh, that's cruel. That's exactly what I say. | laughing in spite of herself
? I may have dropped them. | 7 | E: Before or after you cooked them? No. Don't tell me. | giggling
* She eats all of it.
E: No one's cooked for me since I was small. They were terrible. Please do it again. | quiet, sincere
@E4 camp
E: Do you want to know why I left my village? | steadying herself
K: Only if you want to tell me. | gentle
E: A fever. I was nineteen, and I was the only healer. I saved thirty people. Everyone called me a miracle. | flat
E: I can name all thirty. I still go to bed thinking about the one I didn't. | very quiet
? Tell me about them. | 10 | E: She liked plums. She hated my tea. ...I've never said that out loud before. | wet laugh
? Thirty families still have someone. | 7 | E: I know. I do know that. Say it again some time, when I've forgotten. | grateful
? You were nineteen. | 7 | E: So was she. | barely a whisper
E: If you're ever hurt, Kael, call me first. Don't be brave about it. Promise. | fierce
@E5 dawn
E: I wrote to everyone I ever treated. I asked about the white flower. | nervous
K: And? | hopeful
E: All of them answered. None of them know. But one old man said I used to sing when I picked these. | shaken
E: I don't sing, Kael. I don't know any songs. Who was I singing to? | afraid
? We'll find them. Both of us. | 10 | E: Both of us. I like how that sounds. | small smile
? Maybe you'll remember on your own. | 4 | E: Maybe. I'd rather not wait alone, though. | honest
? Then wear it until we know. | 10 | E: Like leaving a lamp on. Yes. I can do that. | moved
E: You know, I've started counting you last, at night. You're the one that lets me sleep. | shy
@T2 camp
T: You walk like a cart. | flat
K: Thanks. | dry
T: Heel first. Every time. A deaf rabbit would hear you. | patient, almost
K: Teach me, then. | game
? Practice until dark. | 10 | T: Better. Now you walk like a small cart. | the edge of a smile
? Ask how he learned. | 7 | T: Someone taught me. We used to... I used to practice on frost. | catching himself
? Point out that he's also loud. | 7 | T: I'm loud when I want to be. Come here. Look. Fox. Don't breathe. | whispering
T: Tomorrow. Before the birds. Bring bread. | gruff, pleased
@T3 keep
* Someone on the wall is humming. It stops the moment Kael opens the door.
K: Was that you? | delighted
T: Wind. | instant
K: The wind knows a tune? | teasing
T: Half of one. | reluctant
? What's the other half? | 10 | T: That's the thing. It's built for two voices. I only know the low one. | troubled
? You should sing it properly. | 7 | T: No. | immediate
? I won't tell Pip. | 7 | T: ...Good. She'd sell tickets. | grave
T: You stand watch with me? You don't have to talk. It's better if you don't. | offering, his way
@T4 ridge
K: You brought the second bow again. | noticing
T: Somebody has to look after it. | defensive
T: I oil it every night. I woke up yesterday and there was a second cup by my fire. I'd poured it. I don't remember pouring it. | low
? Pour it every night, then. | 10 | T: Like he's late. Not gone. | slowly, testing it
? You said "he" just now. | 10 | T: I didn't. ...I did. | stunned
? You might have been tired. | 4 | T: I've been tired before. I never set a place for it. | quiet
T: Don't tell the others. Not yet. I don't want them being careful with me. | asking, for once
@T5 road
* Two targets on two trees. Tarin holds out the left-handed bow.
T: Shoot it. | gruff
K: I'm right-handed. I'll miss. | surprised
T: I know. I want to hear the string. | quiet
* Kael's arrow lands in a bush. Tarin closes his eyes.
T: There were always two sounds. Mine, then that one. Half a breath behind. All my life. | breaking, steady
? Then I'll stand half a breath behind you. | 10 | T: You'll miss everything. | rough
? We'll find who it belongs to. | 7 | T: I know we will. You're too stupid to quit. That's a good thing. | fond
? Hand him another arrow. | 10 | T: ...Again. Slower. | grateful
T: I said I track alone. I was wrong about that. Don't make me say it twice. | gruff, warm
@V2 keep
V: You keep looking at the gate, scarf boy. It won't bite. I would know. | teasing
K: Four years. What did you do all day? | quiet
V: Named the crows. Insulted the prince. Planned a very detailed bath. | airy
? What were the crows called? | 10 | V: Nobody's ever asked me that. Gregory. Lady Ashfall. Other Gregory. | delighted, off guard
? I'm sorry nobody came sooner. | 7 | V: Don't. I had a whole joke ready, and now I can't use it. | thrown
? Was the bath good? | 7 | V: It was transcendent. I may marry it. | blissful
V: Come back tomorrow. I'll tell you what Gregory did. It's a scandal. | light, hopeful
@V3 library
V: Pick a card. | smooth
K: Is this magic? | wary
V: No, it's cheating. I want to see if you notice. | grinning
K: It's up your sleeve. | flat
V: Everyone looks at my hands. You looked at my face. That's very annoying. | caught
? You smile before you lie. | 10 | V: I do not. ...Do I? Oh, that's terrible. Four people are dead who never noticed that. | laughing, rattled
? Deal again. I want to win one. | 7 | V: You won't. But I like a man with hope. | fond
? Is anything you say true? | 4 | V: The crows are true. I'd never lie about Gregory. | light, a little hurt
V: Same time tomorrow. I'll use a better sleeve. | playful
@V4 keep
* Vesper's door is open, in the middle of winter. She is sitting in the hall in a blanket.
K: You'll freeze. | concerned
V: I'm a witch. I run on spite. | automatic
K: Vesper. | gentle
V: ...It clicks. When it shuts. It sounds just like the chain. | small, exposed
? Sit down in the hall with her. | 10 | V: You're going to have a dreadful morning. | whisper, leaning closer
? Take the door off its hinges. | 10 | V: You can't just... Kael, that's oak. ...You're really doing it. | laughing, near tears
? Offer her another room. | 4 | V: They all have doors, darling. It's how rooms work. | gentle
V: If you tell the ranger about this, I'll turn you into something with no thumbs. | recovering
@V5 library
* A small black book lies on the table between them. Her hand is flat on the cover.
K: You've had that since the gate. | quiet
V: Since before the gate. It's why I was on the gate. | serious
V: I'm going to ask you not to ask. I'll tell you. I swear I will. But if I say it now, you'll look at me the way he did. | frightened, no mask
? When you're ready. | 10 | V: You're supposed to push. People push. I know what to do when people push. | undone
? Is it dangerous? | 7 | V: Only to the person who forgets it exists. | careful
? I won't look at you like that. | 7 | V: You say that so easily. I nearly believe it. | wistful
* She doesn't put the book away. For her, that is a lot.
V: Stay until the candle's out? You don't have to talk. I'll do it for both of us. | soft
@A2 dawn
A: You are late. | stern
K: The sun isn't up. | groaning
A: Nor was I permitted to be, at your age. Shield up. | brisk
K: How old are you, Aldric? | panting
A: Thirty-four. Or one hundred and thirty-four. I have not decided which is more embarrassing. | dry
? Swing harder. | 10 | A: Ha! There he is. Again! | delighted
? Ask for breakfast. | 7 | A: After forty more. Then there will be eggs. I have been promised eggs. | solemn
? You look thirty-five at most. | 7 | A: Flattery will not lower the count. ...Thirty-eight more. | pleased
A: You lean on your right foot. So did I. I shall fix yours. No one fixed mine. | kind
@A3 city
* Market day. Aldric is staring at a price tag as if it had drawn a knife.
A: Four coins. For an apple. | shaken
K: It's been a hundred years. | gentle
A: I once bought a horse for four coins. | faint
K: Was it a good horse? | trying
A: It was not. But it was a horse, Kael. | grave
? Buy two apples. | 10 | A: ...It is an excellent apple. I resent it. | chewing
? Show him what else has changed. | 7 | A: Show me slowly. I should like to sit down between each one. | earnest
? Haggle on his behalf. | 7 | A: You got it for three! You are a better king than the last one. | sincere
A: I knew everyone in this square. I keep nodding to people. They are kind. They nod back. | wistful
@A4 deep
* Forty stone benches, and one old lamp. Aldric lights it himself.
A: Forty of us served here. I say their names at night, so that someone has. | formal, holding on
A: I have begun to reach thirty-nine. I do not know which one I have lost. | frightened
? Say them to me. I'll keep count. | 10 | A: Then you would be the second man alive who knows them. Sit. It takes a little while. | deeply moved
? Write them down. | 10 | A: The witch said the same. She looked quite ill when she said it. | thoughtful
? You held this place alone. | 7 | A: I was never alone. That is what the names were for. | quiet
A: Bram. Osric. Hale, who snored. Young Perrin... | steadying
@A5 city
* A loud tavern. Aldric sits very straight with a drink that has fruit in it.
A: What is this? | suspicious
K: I don't know. Pip ordered it. | honest
A: There is an umbrella in it. Is it going to rain? | sincere
* A huge blacksmith slams his elbow on the table and grins at him.
K: He wants to arm wrestle. You don't have to... | starting to warn him
# shake
A: I have held a gate for a hundred years. | mild
* The table breaks. The whole room roars his name.
? Buy the room a round. | 10 | A: They know my name. Kael. They all know my name. | overwhelmed
? Lift his arm in the air. | 10 | A: Put me down. ...No. A moment longer. | laughing out loud
? Pay for the table. | 7 | A: I shall build them a better one. I have opinions about joints. | dignified
A: I swore my oath to a throne. I believe I should have been choosier. | quiet, looking at Kael
@P2 road
P: One letter, one bun. That's the rate. | businesslike
K: What about a parcel? | playing along
P: Two buns. Three if it ticks. | serious
K: Has one ever ticked? | alarmed
P: I don't look inside. That's the whole job. | proud
? Pay her in advance. | 10 | P: Five buns?! You'll ruin the economy. Give them here. | thrilled
? Offer a real wage. | 7 | P: What would I do with gold? You can't eat gold. I checked. | reasonable
? Ask about the ticking one. | 7 | P: It was a clock. Probably. I ran really fast. | thoughtful
P: I've put you down as a regular customer. That means I come even if there's no mail. | casual, not casual
@P3 keep
P: This is my map. It's got every shortcut in the world. | reverent
K: This one goes through a wall. | pointing
P: It's a thin wall. | defensive
K: What are all the little houses? | curious
P: Those are places with a good kitchen and somebody nice. There's eleven. | light
? Which one's yours? | 10 | P: Oh. None. I just visit. That's what couriers do. | bright, a beat too late
? Add the keep to it. | 10 | P: Can I? You have to be really sure. I use ink. | hopeful
? Ask to borrow it. | 4 | P: No! Sorry. No. But I'll take you. | fierce, then sorry
P: Twelve, then. That's a good number. You can divide it by loads of things. | happy
@P4 camp
P: Do you remember being little? | small voice
K: Some of it. Do you? | gentle
P: I remember the bag. I was sitting in the road, and I had the bag on, and the letter was in it. That's the first thing. | plain
P: So I thought, I must be a courier. And I started walking. | shrugging
? You did really well. | 10 | P: I did, didn't I? I was only about six. My legs were very short. | wobbly, proud
? Was nobody looking for you? | 7 | P: I waited a bit, to see. Then it got dark. | quiet
? Put his cloak around her. | 10 | P: I'm not cold. ...Don't take it back, though. | muffled
P: I think if I deliver that letter, I'll find out who put it there. That's why I can't lose it. | resolute
@P5 keep
* A small room near the gate, with a window facing the road. There is a new brass plate on the door.
P: Who lives here? | curious
K: Read it. | trying not to smile
P: Pip. Courier. ...That's my name. | very slowly
K: Couriers need an address. Otherwise where do people write back? | warm
* Pip doesn't say anything for the longest time anyone has ever known.
? There's a hook for your bag. | 10 | P: I've never put it down before. | whisper
? You can still go anywhere. | 10 | P: I know. But now I can come back. That's the other half. I never had the other half. | crying, happy
? The kitchen's two doors down. | 7 | P: I KNOW. I smelled it. That's the best bit. No. The door is. No. The kitchen. | overwhelmed
P: I'm going to send myself a letter. Right now. Don't read it. It says hi. | joyful
@Q1a road
G: Buried him Tuesday. Buried him again Thursday. Deeper. | fed up
E: And this morning? | careful
G: Eating my washing. | flat
K: We've got a goat at home. Gerald. He's never done that. | impressed
E: Kael, look at the field. The goat isn't what's climbing out. | low
* All along the fence, the ground is moving.
G: Oh, them. They follow him about. | unbothered
? We'll handle it. Is he friendly? | 2 | G: Friendlier than my husband was, and he bites. | dry
? Maybe wait inside, ma'am. | 3 | G: I'm seventy-one. I'll wait where I like. | firm
? Have you tried a taller fence? | 1 | G: I've tried a taller hole. | withering
@Q1b road
* The last skeleton falls over. The goat steps across it and eats its strap.
E: Kael. He's warm. He's got a pulse. | kneeling, amazed
K: So he isn't dead? | confused
E: He's very old and a deep sleeper. She's been burying him alive. | trying not to laugh
G: Well, he might have said something. | offended
E: Greta, you have two stalls in your barn. Two bowls. | noticing
G: Only ever had the one goat. | certain
E: The other bowl's been polished. | gentle
G: Has it? I do that Sundays. Couldn't tell you why. | puzzled
K: I'll write to my sister about him. She'll want one that comes back. | fond
@Q2a bridge
B: My bridge! It's on the deed. | shouting
H: My bridge! It's on MY deed! | shouting louder
T: Same seal. Same ink. Same hand. | reading both
B: My father left it to his only child. | proud
H: My father left it to his only child. | prouder
* They glare at each other. They have the same nose.
K: Tarin, do you see it? | whispering
T: I see it. I'm not going to be the one. | flat
# shake
T: Company. They heard there's a toll. | nocking an arrow
? Everybody off the bridge! | 2 | T: They won't leave it. Neither of them. Shoot around them. | sighing
? Who do we charge for the repairs? | 1 | T: Don't start. They'll both send a bill. | dry
? You all right, Tarin? | 3 | T: Two names gone off one paper. I don't like how familiar that feels. | quiet
@Q2b bridge
H: You fought well, for a thief. | grudging
B: You throw rocks well, for a liar. | grudging
T: There's a height chart on the post. Under the rail. | pointing
* Two columns of knife marks, side by side. Two sets of letters. B. H.
H: I fell off this rail when I was six. | slow
B: I know. I jumped in after you. | slower
* Nobody says anything. The river is very loud.
B: How do I know that? | frightened
K: What if you just share the bridge? | gentle
H: ...I've a stew on. It's too much for one. I always make too much. | unsure
T: Two bows in a cage. Two deeds. Kael, this is the same thing. | low
K: I know. I don't know what it is yet. But I know. | steady
@Q3a keep
O: You're the healer from the pass? Good. Wash your hands. | brisk
E: How many? | rolling up her sleeves
O: Five fevers, one leg, and me. I've been up three nights. | tired
E: There are six beds and five patients. | counting
O: Bed four's made up. I make it up every evening. I haven't asked myself why. | quiet
* Claws on the shutters. Then on the other shutters.
E: Kael. They're all round us. | calm
? You do in here. We'll do out there. | 3 | E: Nobody in this room dies tonight. That's my half. | certain
? Can the patients be moved? | 2 | E: Not one. So the door holds. | firm
? Is now a bad time to mention I feel faint? | 1 | E: Bed four's free. Go and hit something first. | smiling
@Q3b dawn
* Gray light through broken shutters. Five people asleep. One snoring.
O: Five in, five out. I'd have lost three without you. | hoarse
E: The boy with the fever asked me where the lady in bed four went. | soft
O: There's been no lady. | quick
E: He says she sang. He hummed it for me. | soft
O: I know that song. | shaken
O: That's the one I sing to keep awake. I thought I'd made it up. | breaking
* Eira has picked a second white flower, the same as the one in her braid. She puts it in the cup by bed four.
K: You said you couldn't remember whose yours was. | gentle
E: I can't. But somebody ought to have flowers. | quiet
@Q4a ridge
T: One set of prints. No chain drag. She got out of it. | impressed
P: She's limping! Is she limping? | worried
T: She left skin in the collar. I'd limp. | grim
K: And the rest? | looking back
T: Sent to fetch her. They don't want to. Look at how they stand. | low
P: So we're fighting wolves to save a wolf. | checking
T: Problem? | flat
P: No! It's my favorite one we've done! | delighted
? Break the collars if you can. | 3 | T: Was going to. Didn't think you'd ask. | surprised
? Stay behind us, Pip. | 2 | P: I'm always behind you! It's where the good rocks are! | cheerful
? What if she bites us? | 1 | T: Then you'll have earned it. | dry
@Q4b ridge
* Broken iron in the snow. The pack runs east and doesn't look back. One wolf stays.
P: She's got babies. Tarin. She's got BABIES. | whispering loudly
T: Three. That's what she went back for. | quiet
P: Can I name them? | pleading
T: No. | instant
P: Biscuit, Other Biscuit and Lord Fang. | bright
T: ...The small one's Lord Fang. | giving in
K: You came up here alone for years. Why track a whole pack for one wolf? | curious
T: Somebody should go back. | slow
T: I've had that in my head all week. I don't know who said it to me. | unsettled
@Q5a city
M: Twelve buns. Eleven doors. They go cold in an hour, and so do my customers. | brisk
P: I've never been late! Ask anyone! | proud
V: I was told there'd be breakfast. I was not told there'd be running. | suffering
M: Mind the lower lane. There's wolves in it. They like the raisin ones. | matter of fact
K: Why twelve buns for eleven doors? | counting
M: One's for the courier. That's the rule. | as if obvious
P: Best job in the world. | reverent
? Pip leads. Everyone keep up. | 3 | P: Left at the cat, right at the other cat, don't touch the third cat! | thrilled
? Vesper, can you magic them warm? | 2 | V: I can magic them on fire. It's a narrow skill. | regretful
? What if we eat just one? | 1 | M: I'll know. | terrible
@Q5b city
P: Eleven doors! Eleven buns! Eight minutes to spare! | breathless, happy
V: I have been bitten, chased, and called a young man. | flat
K: And who gets the last one? | smiling
* Pip looks at the twelfth bun. She breaks it in four and hands it round.
V: That was yours. | caught off guard
P: It's warm now, though. Later it won't be. | simple
V: ...Give me that. You have crumbs on your badge. | gruffly kind
P: There's a door with no number at the end of the lane. I always knock. Nobody lives there. | thoughtful
K: Why do you knock? | gentle
P: In case they do. | simple
@Q6a deep
J: So I says to the dragon, I says, not today! And off comes the head! | booming, drunk
K: Whose head? | polite
J: The dragon's! Both of them! | expansive
A: Soldier. Where did you get that badge? | quiet, dangerous
J: This? Had it always. | faltering
A: That is the Fourth Gate Watch. I commanded it. We died a hundred years ago. | level
J: Found it on my coat one morning. Found the coat on me. | smaller
# shake
* Armor scrapes on the cellar stairs. Somebody has come to take attendance.
? Joss, get behind the bar. | 2 | J: Sir, I live behind the bar. | hushed
? Aldric, do you know them? | 3 | A: By name. Every one. Stand with me, please. | steady
? Now would be a good time for that dragon trick. | 1 | J: It was more of a big lizard. | sweating
@Q6b deep
* The last of the Fourth kneels. Aldric says its name, and it lies down.
J: You knew all of them. | sober
A: It is the only thing I was ever good at. | tired
J: There never was a dragon. | ashamed
A: I had guessed. | kind
J: I've got a burn here the size of a plate, and I don't know how I got it. People ask. A dragon's better than I don't know. | quiet
K: Did you go down there with anyone? | careful
J: I drink for four. Landlord says I always order four. | slow
* Aldric unpins the badge from Joss's coat, polishes it on his sleeve, and pins it back on straight.
A: Then you are on duty, soldier. Until we find out who the other three are. | formal
J: Yes, sir. | standing up
`
// Ids of lines that have a recording in voice/<id>.mp3, for example '1a-01'. Lines not listed here play as text.
var VOICED=[]
