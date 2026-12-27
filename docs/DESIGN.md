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
- **Crew:** Jessie, Ryan, Dirty Blakk, Jeff, Dia, Maxwell Edison and Vidu. Each has a car, a plot of land behind a driveway, a safe house, and an operation (a grow or a processing facility).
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
