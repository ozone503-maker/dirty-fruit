# Jungle Smuggler: game design

## In Jessie's words (Dec 27, 2026)

> all the roads need to look like this.
>
> lots of abandoned cars too.
>
> but the driveways will be important bcuz each on is a gateway
>
> so the game as its evolving will be several of our characters operating different grow operations and processing facilities and selling goods of questionable ownership. each character will have their own car and plot of land and operation. and everyone is always buying or selling something. and its usually fruity puppy or thorny toad ingredients bcuz the demand is so high we have to process them.
> but also everyone has random jungle junk they buy and sell.
> ok so lets say I need papayas. there will be like 3 places in my neighborhood that will have them for sale for different prices. so I have to leave FlashTown in our jungle truck and make deals with neighbors/crew/characters etc same people, and drive around making money brokering and delivering goods. Including fruit and random jungle stuff. the money involved in kudokens. Also the other characters are driving around the neighborhood in their cars trying to smash me up and steal all my stuff so I have to run back to the safe house and stash my kudokens sometimes but keep enough to buy stuff as new specials are always popping up in the neighborhood facebook group.
> like someone is selling fish so we go buy it and hold onto it until someone needs to buy it or something like that. top down views, front view, 2 side views, and a rear view. also you can pick up other characters who tell you they know a guy who has something. It will be like a drug dealer game but with fighting and the agents competing against each other will be very spy vs spy and allies only for temporary style. honor among thieves.

## What that means for the build

- **World:** Eden Roc roads built from his own roadside photos: mowed grass shoulder with dirt ruts, ginger, uluhe and ohia walls, power lines, lots of abandoned cars. Every driveway is a gateway with an id (W.GATES, G-001 and up) that leads onto someone's plot.
- **Crew:** the 15 in the roster below. Each has a car, a plot of land behind a driveway, a safe house, and an operation (a grow or a processing facility).
- **Goods:** fruit (papaya, mountain apple, avocado, rambutan, lilikoi and more), Fruity Puppy ingredients, Thorny Toad ingredients, and random jungle junk (fish, parts, tools and so on). Demand for Fruity Puppy and Thorny Toad ingredients is always high.
- **Money:** Kudokens (KDU), play money. Carry some to buy, stash the rest at your safe house so it can't be stolen.
- **Markets:** the same good is for sale at 2 or 3 places in the neighborhood at different prices. Buy low, hold, deliver or resell high. Brokering and delivery both pay.
- **The feed:** a neighborhood Facebook-group style feed keeps posting new specials ("selling fish, today only") and wants ("need papayas").
- **Rivals:** the other crew drive around in their own cars, try to ram you and steal your cargo and the KDU you carry. Alliances are temporary. Spy vs spy, honor among thieves.
- **Riders:** pick up other characters on the road; they tell you they know a guy who has something, which opens a deal.
- **Cameras:** top down, front, left side, right side, rear (plus the current chase and hood).

## Build plan, in playable slices

1. **Trade loop:** crew plots behind driveways, goods with prices that differ by place, buy and sell at gates, carried KDU vs stashed KDU, a cargo hold with several goods.
2. **The feed:** neighborhood group posts that spawn specials and wants on a timer.
3. **Cameras:** front, left, right and rear added to the camera cycle.
4. **Rivals:** crew cars that drive the roads, chase you when you carry cargo or KDU, and steal on a hard hit.
5. **Riders:** characters to pick up who point you at a deal.
6. **Operations:** each character's grow or processing turning raw goods into Fruity Puppy and Thorny Toad products over time.

## More in Jessie's words (Dec 27, 2026)

> ok so listen. inside the original repo we used yesterday is all the fighting mechanics and character renders in 3D.
> so the game play is this, if the other characters run into with their cars you have to get out and fight them for your stuff. if you lose you lose it all and maybe you car. Lol. but thus will also be like Pac-Man where you just want to avoid the random ghosts patrolling Eden Roc looking to jack people.

## What that adds

- **Rams turn into fights:** when a rival crew car hits you, you get out and fight them on foot for your stuff, using the fight mechanics and 3D crew from the fighting game. Lose and you lose your cargo and the KDU you carry, maybe your truck. Win and you keep it, maybe take some of theirs.
- **Ghosts:** random jackers patrol Eden Roc like Pac-Man ghosts. Mostly you want to stay out of their way.
- The rivals slice (4) becomes: rival cars and ghost jackers on the roads, a ram starts a fight, the fight decides who keeps what.

## The roster (Dec 27, 2026)

> ok the characters will be Jessie, ryan, Vidu, Dirty Blakk, Jeff, Shockbot, Tank, Dia,  Buffbot bro, Erv, Ipo, Mystery Drone Pilot, Monkey Jockey, and Fonk.

And Maxwell Edison stays in ("put him in!!!"). Fifteen players, each with a car, a plot behind a driveway, a safe house and an operation:

Jessie, Ryan, Vidu, Dirty Blakk, Jeff, ShockBot, Tank, Dia, Buff Bro, Erv, Ipo, Mystery Drone Pilot, Monkey Jockey, Fonk, Maxwell Edison.

## Pop the trunk (Dec 27, 2026)

> then we need a "pop the trunk" feature to see what inventory people have. each potential item needs a small index card.
> the value of things go up and down though.

- **Pop the trunk:** open your own trunk any time, and another player's trunk when you meet, deal or win a fight, to see what they carry.
- **Index cards:** every item in the game has a small card: picture, name, what it is, and its price in KDU right now.
- **Moving prices:** values go up and down over time and from place to place, so the same papaya is cheap one hour and dear the next.

## Where the fight and the 3D crew come from

- **Fight code and rigged 3D:** ozone503-maker/brobots-space-academy, branch fight3d-v1, folder fight3d/ (three.js fighter: combat state machine, moves, CPU, input) plus fighter-art/ryan3d/ryan.glb (rigged 3D Ryan) and fighter-art/rig/ frame sets for Jessie (ozone), Ryan, Jeff, Ipo, Erv, Tank, ShockBot, Buff Bro and Monkey Jockey. Read only; that repo's main auto-deploys brobots.space and is never touched.
- **The rest of the crew art:** ozone503-maker/brobots-fighter, branch fight3d-v1, sheets/ frame sets for Dia, Dirty Blakk, Vidu, Maxwell, Mystery Drone Pilot (pilot) and the others. Fonk has no fighter art yet.
- Copies go into dirty-fruit; nothing is pushed back to either fighter repo.

## Slice plan (updated)

1. **Trade loop:** 15 crew plots behind driveways, goods with moving prices that differ by place, buy and sell at gates, carried vs stashed KDU, pop the trunk with item index cards.
2. **The feed:** neighborhood group posts that spawn specials and wants.
3. **Cameras:** front, left, right and rear added to the cycle.
4. **Rivals and ghosts:** crew cars and Pac-Man style ghost jackers on the roads; a ram starts an on-foot fight using the fighter code; lose and you lose your cargo, carried KDU, maybe your truck.
5. **Riders:** characters to pick up who know a guy.
6. **Operations:** each grow or processing op turns raw goods into Fruity Puppy and Thorny Toad products over time.

## Road bosses (Dec 27, 2026)

> you know what? theres 26 roads in eden roc lets put a crew character on each road. In the middle and depending on if we are on good terms with that person their road is either friendly or unfriendly for travel. like if its friendly theres no impediments amd we cruise fast to our destination. If it's unfriendly we might get confronted and either taxed or beat up and robbed depending how many guy we have and how many they have.  but you have to pay you goons to protect you on the so you can fit them into your car or truck depending on which character you pick.

- **One boss per road:** a crew character stands in the middle of each road they run.
- **Standing:** good terms make their road friendly: no impediments, cruise fast. Bad terms make it unfriendly: you may get stopped and either taxed, or beaten and robbed, depending on how many goons you have against how many they have.
- **Goons:** you pay goons to ride with you for protection. How many fit depends on the car or truck of the character you pick (bosses.js CARS seats).
- **The map:** OpenStreetMap shows about 50 named streets inside the Eden Roc map, many of them short cross streets. The 26 boss roads are the long through roads plus each crew member's home street; the rest are open ground. The mapping lives in bosses.js ROAD_BOSS so any road can be reassigned. The bigger players run two roads each; Erv, Ipo, Monkey Jockey and Fonk run one.

Slice plan addition: **Road bosses** comes after the rivals slice: boss on the road, standing per boss, friendly cruise vs stop and tax or rob, goons you hire and seat by car.
