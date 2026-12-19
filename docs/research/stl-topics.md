# St. Louis topics: people, Cardinals, attractions

Researched 2026-12-18. These are answer sets for three new prompts. The staged bank is `staging/bank-stl.json`.

| id | Prompt | Answers | Gem |
|---|---|---|---|
| `stlpeople` | Name a famous person from St. Louis. | 74 | Ellie Kemper |
| `cardinals` | Name a St. Louis Cardinals player, past or present. | 96 | David Freese |
| `stlspots` | Name a St. Louis attraction outside Forest Park. | 45 | Ted Drewes |

Conventions are the same as [st-louis-life.md](st-louis-life.md) and [famous-students.md](famous-students.md):
- **Familiarity** runs from 1 to 6. A 1 is what most WashU undergrads would type first; a 6 is a deep cut. The ratings are my judgment, not measured data, so tune them with play data.
- **Tier** maps familiarity to the bank's tiers: 1 freshman, 2 sophomore, 3 junior, 4 senior, 5–6 supersenior. The gem is tiered "bearillion".
- **Sources** are pages I opened. "Wikipedia" marks an answer whose St. Louis tie I could only read on Wikipedia.
- Two entries belong to two questions. David Freese is in `stlpeople` (Lafayette HS, Wildwood) and is the `cardinals` gem. Joe Garagiola is in `stlpeople` (born in St. Louis) and `cardinals` (1946–51).
- I checked aliases with `src/match.js`. Every name and alias matches its own answer, and no alias is shared within a question. I left out ambiguous bare surnames such as "Carpenter" (Chris and Matt), "Smith" (Ozzie and Lee), "Walker" (Jordan and Larry), "Spinks", "Turner", "Tkachuk" and "Howard".

---

## 1. "Name a famous person from St. Louis."

### Rule and sources
An answer counts if the person was **born or raised in the St. Louis area**. That means the city or St. Louis County, plus Metro East towns commonly claimed (East St. Louis, Belleville, O'Fallon IL, Alton); those are marked in the table. Living in St. Louis as an adult, or playing for a St. Louis team, doesn't count.

- **[WOF]** The [St. Louis Walk of Fame inductee list](https://stlouiswalkoffame.org/lists-of-inductees/) and each inductee's bio page, read 2026-12-18. This is the backbone source. Inductees only need a St. Louis connection, so I read every bio and kept only those that say born, raised or grew up here.
- **[SL]** Student Life, ["Celebrities you didn't know were from St. Louis"](https://www.studlife.com/cadenza/2014/02/17/celebrities-you-didnt-know-were-from-st-louis) (2014). It covers Ellie Kemper, Taylor Momsen, Jonathan Franzen, Jon Hamm, Evan Peters, Jenna Fischer and John Goodman.
- **[iH]** iHeart, ["15 Celebrities You Might Not Have Known Are From St. Louis"](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) (2020). Its list is credited to the St. Louis Convention & Visitors Commission.
- Single-person sources are linked in the table: NBC Washington (Tatum and Beal), USA Hockey (the Tkachuks), MLB.com (Joe Buck), WashU Source (Sterling K. Brown), STLPR (Sexyy Red), the Songwriters Hall of Fame (SZA), St. Louis Magazine (Jack Dorsey), WFAE/NPR's St. Louis rap history (Metro Boomin, Smino, Chingy, Miles Davis), and Baseball-Reference birthplace and high-school lines (Scherzer, Howard, Freese, Garagiola).

### Gem: Ellie Kemper
She's beloved (Erin on *The Office*, *Kimmy Schmidt*) and has an in-joke WashU tie: the Mildred Lane Kemper Art Museum is named for her grandmother, and Jon Hamm was her drama teacher at John Burroughs [SL]. Plenty of players will type her, and it's a satisfying find.

Runner-up: Andy Cohen, the city's loudest celebrity booster.

### Answer set
| Name | Aliases | Fam | Tier | Tie to St. Louis | Sources |
|---|---|---|---|---|---|
| Nelly | "Cornell Haynes" | 1 | freshman | Raised in University City; St. Lunatics formed at U City High | [Walk of Fame](https://stlouiswalkoffame.org/nelly/), [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| Chuck Berry | "Berry" | 2 | sophomore | From The Ville (iHeart/St. Louis CVB list) | [Walk of Fame](https://stlouiswalkoffame.org/chuck-berry/), [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| Jon Hamm | "Hamm" | 2 | sophomore | Born and raised in St. Louis; John Burroughs School | [Walk of Fame](https://stlouiswalkoffame.org/jon-hamm/), [Student Life](https://www.studlife.com/cadenza/2014/02/17/celebrities-you-didnt-know-were-from-st-louis) |
| Andy Cohen | "Cohen" | 2 | sophomore | St. Louis native, from Clayton | [Walk of Fame](https://stlouiswalkoffame.org/andy-cohen/), [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| Maya Angelou | "Angelou", "Marguerite Johnson" | 2 | sophomore | Born in St. Louis, raised in Arkansas | [Walk of Fame](https://stlouiswalkoffame.org/maya-angelou/) |
| T.S. Eliot | "TS Eliot", "Eliot", "Thomas Stearns Eliot" | 2 | sophomore | Born in St. Louis; grandson of WashU's founder | [Walk of Fame](https://stlouiswalkoffame.org/t-s-eliot/) |
| Ellie Kemper | "Kemper" | 2 | bearillion | Moved to St. Louis at 5; John Burroughs; grandmother is the Kemper Art Museum's namesake | [Student Life](https://www.studlife.com/cadenza/2014/02/17/celebrities-you-didnt-know-were-from-st-louis), [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| Jayson Tatum | "Tatum" | 2 | sophomore | From St. Louis; Chaminade | [nbcwashington.com/news/sports/nbcsports/childhood-friends-bradley-beal-and-jayson-tatum-amazed-to-be-olympic-teammates/2722944/](https://www.nbcwashington.com/news/sports/nbcsports/childhood-friends-bradley-beal-and-jayson-tatum-amazed-to-be-olympic-teammates/2722944/) |
| Sexyy Red | "Sexy Red", "Sexxy Red" | 2 | sophomore | North St. Louis native | [stlpr.org/show/st-louis-on-the-air/2023-11-01/north-st-louis-native-sexyy-red-heats-up-her-hometown-with-hood-hottest-princess-tour](https://www.stlpr.org/show/st-louis-on-the-air/2023-11-01/north-st-louis-native-sexyy-red-heats-up-her-hometown-with-hood-hottest-princess-tour) |
| Miles Davis | "Miles" | 3 | junior | Born in Alton, IL; raised in East St. Louis (Metro East) | [Walk of Fame](https://stlouiswalkoffame.org/miles-davis/), [WFAE/NPR](https://www.wfae.org/2023-07-28/how-st-louis-recalibrated-rap-radio) |
| Tina Turner | "Anna Mae Bullock" | 3 | junior | Born in Nutbush, TN; moved to St. Louis at 16, Sumner High | [Walk of Fame](https://stlouiswalkoffame.org/tina-turner/), [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| Jenna Fischer | "Fischer" | 3 | junior | Raised in suburban St. Louis; Nerinx Hall | [Student Life](https://www.studlife.com/cadenza/2014/02/17/celebrities-you-didnt-know-were-from-st-louis), [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| Kevin Kline | "Kline" | 3 | junior | St. Louis native; Priory School | [Walk of Fame](https://stlouiswalkoffame.org/kevin-kline/) |
| John Goodman | "Goodman" | 3 | junior | Affton native | [Walk of Fame](https://stlouiswalkoffame.org/john-goodman/), [Student Life](https://www.studlife.com/cadenza/2014/02/17/celebrities-you-didnt-know-were-from-st-louis) |
| Josephine Baker | — | 3 | junior | Childhood in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/josephine-baker/) |
| Tennessee Williams | — | 3 | junior | Raised in St. Louis; Soldan and U City High, attended WashU | [Walk of Fame](https://stlouiswalkoffame.org/tennessee-williams/) |
| Yogi Berra | "Yogi", "Berra" | 3 | junior | Grew up on Elizabeth Street on The Hill | [Walk of Fame](https://stlouiswalkoffame.org/yogi-berra/) |
| Bradley Beal | "Beal", "Brad Beal" | 3 | junior | From St. Louis; Chaminade | [nbcwashington.com/news/sports/nbcsports/childhood-friends-bradley-beal-and-jayson-tatum-amazed-to-be-olympic-teammates/2722944/](https://www.nbcwashington.com/news/sports/nbcsports/childhood-friends-bradley-beal-and-jayson-tatum-amazed-to-be-olympic-teammates/2722944/) |
| SZA | "Solana Rowe" | 3 | junior | Born in St. Louis, raised in Maplewood, NJ | [songhall.org/profiles/sol%C3%A1na-imani-rowe-p-k-a-sza](https://www.songhall.org/profiles/sol%C3%A1na-imani-rowe-p-k-a-sza) |
| Metro Boomin | "Metro" | 3 | junior | 'another producer from St. Louis' | [WFAE/NPR](https://www.wfae.org/2023-07-28/how-st-louis-recalibrated-rap-radio) |
| Jack Dorsey | "Dorsey" | 3 | junior | Bishop DuBourg High alumnus; Twitter/Square co-founder | [stlmag.com/St-Louis-Hometown-Stories-Jack-Dorsey-Co-Founder-Twitter-and-Square/](https://www.stlmag.com/St-Louis-Hometown-Stories-Jack-Dorsey-Co-Founder-Twitter-and-Square/) |
| Sterling K. Brown | "Sterling Brown" | 3 | junior | Grew up in Olivette; MICDS; 2023 WashU Commencement speaker | [source.washu.edu/2023/04/sterling-k-brown-to-give-washus-162nd-commencement-address/](https://source.washu.edu/2023/04/sterling-k-brown-to-give-washus-162nd-commencement-address/) |
| Cedric the Entertainer | "Cedric", "Cedric Kyles" | 4 | senior | Berkeley (MO) High graduate | [Walk of Fame](https://stlouiswalkoffame.org/cedric-the-entertainer/) |
| Vincent Price | "Price" | 4 | senior | Grew up in the family house on Forsyth Blvd. | [Walk of Fame](https://stlouiswalkoffame.org/vincent-price/) |
| Redd Foxx | "Foxx" | 4 | senior | Born in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/redd-foxx/) |
| Dick Gregory | — | 4 | senior | Born in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/dick-gregory/) |
| William S. Burroughs | "William Burroughs", "Burroughs" | 4 | senior | Born on Pershing Ave.; John Burroughs School | [Walk of Fame](https://stlouiswalkoffame.org/william-burroughs/) |
| Kate Chopin | "Chopin" | 4 | senior | From an old St. Louis family | [Walk of Fame](https://stlouiswalkoffame.org/kate-chopin/) |
| Jonathan Franzen | "Franzen" | 4 | senior | Raised in Webster Groves | [Walk of Fame](https://stlouiswalkoffame.org/jonathan-franzen/), [Student Life](https://www.studlife.com/cadenza/2014/02/17/celebrities-you-didnt-know-were-from-st-louis) |
| Max Scherzer | "Scherzer", "Mad Max" | 4 | senior | Born in St. Louis; Parkway Central HS | [Baseball-Reference](https://www.baseball-reference.com/players/s/scherma01.shtml) |
| David Freese | "Freese" | 4 | senior | Lafayette HS (Wildwood, MO) | [Baseball-Reference](https://www.baseball-reference.com/players/f/freesda01.shtml) |
| Jackie Joyner-Kersee | "Jackie Joyner Kersee", "JJK", "Joyner-Kersee" | 4 | senior | Grew up in East St. Louis (Metro East) | [Walk of Fame](https://stlouiswalkoffame.org/jackie-joyner-kersee/), [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| Smino | — | 4 | senior | 'a byproduct of St. Louisan labor' | [WFAE/NPR](https://www.wfae.org/2023-07-28/how-st-louis-recalibrated-rap-radio) |
| Chingy | — | 4 | senior | Rapper from St. Louis (Wikipedia); WFAE/NPR covers him in St. Louis rap context | [WFAE/NPR](https://www.wfae.org/2023-07-28/how-st-louis-recalibrated-rap-radio), [Wikipedia](https://en.wikipedia.org/wiki/Chingy) |
| Evan Peters | "Peters" | 4 | senior | Born and raised in St. Louis (Ballwin) | [Student Life](https://www.studlife.com/cadenza/2014/02/17/celebrities-you-didnt-know-were-from-st-louis) |
| Taylor Momsen | "Momsen" | 4 | senior | St. Louis native | [Student Life](https://www.studlife.com/cadenza/2014/02/17/celebrities-you-didnt-know-were-from-st-louis) |
| Karlie Kloss | "Kloss" | 4 | senior | From Webster Groves | [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| Joe Buck | — | 4 | senior | Grew up in St. Louis | [mlb.com/news/joe-buck-wins-ford-c-frick-award](https://www.mlb.com/news/joe-buck-wins-ford-c-frick-award) |
| Matthew Tkachuk | "Matt Tkachuk" | 4 | senior | Hometown St. Louis, Mo. | [teamusa.usahockey.com/news_article/show/1331503](https://teamusa.usahockey.com/news_article/show/1331503) |
| Brady Tkachuk | — | 4 | senior | Hometown St. Louis, Mo. | [teamusa.usahockey.com/news_article/show/1331503](https://teamusa.usahockey.com/news_article/show/1331503) |
| Scott Bakula | "Bakula" | 5 | supersenior | Born in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/scott-bakula/) |
| Ryan Howard | — | 5 | supersenior | Born in St. Louis; Lafayette HS | [Baseball-Reference](https://www.baseball-reference.com/players/h/howarry01.shtml) |
| Joe Garagiola | "Garagiola" | 5 | supersenior | Born in St. Louis; The Hill | [Walk of Fame](https://stlouiswalkoffame.org/joe-garagiola/), [Baseball-Reference](https://www.baseball-reference.com/players/g/garagjo01.shtml) |
| Jimmy Connors | "Connors" | 5 | supersenior | Grew up in East St. Louis (Metro East) | [Walk of Fame](https://stlouiswalkoffame.org/jimmy-connors/) |
| Phyllis Smith | — | 5 | supersenior | From Lemay | [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| Michael McDonald | — | 5 | supersenior | Born and raised in Ferguson area | [Walk of Fame](https://stlouiswalkoffame.org/michael-mcdonald/) |
| Harry Caray | "Caray" | 5 | supersenior | Grew up on LaSalle St.; Webster Groves High | [Walk of Fame](https://stlouiswalkoffame.org/harry-caray/) |
| Maxine Waters | — | 5 | supersenior | Born in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/maxine-waters/) |
| Leon Spinks | — | 5 | supersenior | St. Louis-born boxer | [Walk of Fame](https://stlouiswalkoffame.org/michael-leon-spinks/) |
| Michael Spinks | — | 5 | supersenior | St. Louis-born boxer | [Walk of Fame](https://stlouiswalkoffame.org/michael-leon-spinks/) |
| Donny Hathaway | "Hathaway" | 5 | supersenior | Grew up in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/donny-hathaway/) |
| Doris Roberts | — | 5 | supersenior | Born in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/doris-roberts/) |
| Jenifer Lewis | — | 5 | supersenior | Born in Kinloch, St. Louis County | [Walk of Fame](https://stlouiswalkoffame.org/jenifer-lewis/) |
| Betty Grable | "Grable" | 5 | supersenior | Born at 3858 Lafayette Ave. | [Walk of Fame](https://stlouiswalkoffame.org/betty-grable/) |
| Elston Howard | — | 6 | supersenior | Born in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/elston-howard/) |
| Sara Teasdale | "Teasdale" | 6 | supersenior | Born in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/sara-teasdale/) |
| Marianne Moore | — | 6 | supersenior | Born in Kirkwood | [Walk of Fame](https://stlouiswalkoffame.org/marianne-moore/) |
| Kay Thompson | — | 6 | supersenior | St. Louis-born author of Eloise | [Walk of Fame](https://stlouiswalkoffame.org/kay-thompson/) |
| Sally Benson | — | 6 | supersenior | Born and raised on Kensington Ave.; wrote Meet Me in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/sally-benson/) |
| Martha Gellhorn | "Gellhorn" | 6 | supersenior | Grew up on McPherson Ave. | [Walk of Fame](https://stlouiswalkoffame.org/martha-gellhorn/) |
| Mary Engelbreit | "Engelbreit" | 6 | supersenior | St. Louis native | [Walk of Fame](https://stlouiswalkoffame.org/mary-engelbreit/) |
| Fontella Bass | — | 6 | supersenior | Born and raised in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/fontella-bass/) |
| Clark Terry | — | 6 | supersenior | Born in St. Louis; Vashon High | [Walk of Fame](https://stlouiswalkoffame.org/clark-terry/) |
| Grace Bumbry | "Bumbry" | 6 | supersenior | Grew up on Goode Ave. | [Walk of Fame](https://stlouiswalkoffame.org/grace-bumbry/) |
| T Bone Burnett | "T-Bone Burnett" | 6 | supersenior | Born in St. Louis, raised in Fort Worth | [Walk of Fame](https://stlouiswalkoffame.org/t-bone-burnett/) |
| David Sanborn | "Sanborn" | 6 | supersenior | Grew up in Kirkwood | [Walk of Fame](https://stlouiswalkoffame.org/david-sanborn/) |
| Shelley Winters | — | 6 | supersenior | Born on Newstead Ave. | [Walk of Fame](https://stlouiswalkoffame.org/shelley-winters/) |
| Marsha Mason | — | 6 | supersenior | Born in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/marsha-mason/) |
| Robert Guillaume | "Guillaume" | 6 | supersenior | Grew up downtown | [Walk of Fame](https://stlouiswalkoffame.org/robert-guillaume/) |
| Agnes Moorehead | "Moorehead" | 6 | supersenior | Moved to St. Louis as a child | [Walk of Fame](https://stlouiswalkoffame.org/agnes-moorehead/) |
| Archie Moore | — | 6 | supersenior | Raised in St. Louis | [Walk of Fame](https://stlouiswalkoffame.org/archie-moore/) |
| Norbert Leo Butz | "Norbert Butz" | 6 | supersenior | From South St. Louis | [iHeart](https://www.iheart.com/content/2020-11-13-15-celebrities-you-might-not-have-known-are-from-st-louis) |
| William Holden | — | 6 | supersenior | Born in O'Fallon, IL (Metro East) | [Walk of Fame](https://stlouiswalkoffame.org/william-holden/) |
| Buddy Ebsen | — | 6 | supersenior | Born in Belleville, IL (Metro East) | [Walk of Fame](https://stlouiswalkoffame.org/buddy-ebsen/) |

### Notes and exclusions
- **Partial sourcing.** For Chingy, WFAE/NPR discusses him only in the context of St. Louis rap, so the explicit "from St. Louis" statement comes from Wikipedia. For Jack Dorsey, St. Louis Magazine confirms Bishop DuBourg High School and his "fell in love with the city" commencement line, but not his birthplace.
- **Excluded: not born or raised here,** although some of them are Walk of Fame inductees.
  - Ozzie Smith was born in Mobile and lives in St. Louis County. He is in `cardinals`.
  - Harold Ramis was a Chicago native and WashU alum. He is already in `alumni`.
  - Robert Duvall only attended Principia.
  - Phyllis Diller moved to Webster Groves in 1961.
  - Ike Turner moved to East St. Louis in 1954.
  - Scott Joplin, Ulysses S. Grant, Henry Armstrong, Katherine Dunham, Dennis Edwards and the Isley Brothers have St. Louis ties, but their bios don't say they were born or raised here.
  - Kurt Warner, Brett Hull and other adopted sports heroes didn't grow up here.
- **Not verified, so left out:** Jim McKelvey (no source I read covers his childhood, and he's already in `alumni`), Akon, Linda Blair, Cori Bush and Josh Sargent.
- **Watch the misses report** for "Ozzie Smith", "Yadi" and "Albert Pujols" typed here. Players may treat Cardinals icons as "from St. Louis". The prompt says "from", so they are rejected by design.

---

## 2. "Name a St. Louis Cardinals player, past or present."

### Sources
- **[R40]** [Cardinals 40-man roster](https://www.mlb.com/cardinals/roster/40-man), read 2026-12-18. It shows the current roster, with 40 names.
- **[B-R 2026]** [Baseball-Reference 2026 Cardinals](https://www.baseball-reference.com/teams/STL/2026.shtml). The 2026 team went 77–85 and finished 4th in the NL Central. This page lists everyone who played in 2026, including players no longer on the 40-man roster (Nootbaar, Gorman).
- **[RET]** [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), **[HOF]** [National Baseball Hall of Famers](https://www.mlb.com/cardinals/history/hall-of-famers), **[AW]** [Awards](https://www.mlb.com/cardinals/history/awards) and **[AS]** [All-Stars](https://www.mlb.com/cardinals/history/all-stars): official Cardinals history pages that confirm tenure.
- **Baseball-Reference player pages** (linked per row). They give Cardinals seasons and the **nicknames** used as aliases, such as "Stan the Man", "The Wizard of Oz", "Yadi", "Waino", "Big Mac", "Goldy", "Nado", "Rajah", "Ducky", "Big Cat", "Fordham Flash", "Cha Cha", "Vincent Van Go", "Jack the Ripper" and "Big Puma". I kept the nicknames students might actually type and dropped clutter like "DaveHuman".

### Current-roster facts worth knowing (as of 2026-12-18)
- 2026 All-Stars were Jordan Walker, Iván Herrera and Riley O'Brien [AS]. Masyn Winn won a 2025 Gold Glove, and Alec Burleson won a 2025 Silver Slugger [AW]. JJ Wetherholt debuted in 2026 [B-R].
- Several recent stars have left. They still count as past players.
  - Nolan Arenado's last Cardinals season was 2025.
  - Willson Contreras played 2023–25 and Sonny Gray 2024–25.
  - Paul Goldschmidt left after 2024.
  - Ryan Helsley left during 2025.
  - Lars Nootbaar and Nolan Gorman played in 2026 but are not on the December 40-man roster.
  [Baseball-Reference player pages]

### Gem: David Freese
He's the hometown kid from Lafayette High in Wildwood. In the 2011 World Series, his Game 6 triple and walk-off homer earned him NLCS and World Series MVP [AW]. Every Cardinals family in St. Louis has told that story to its WashU-student kids, and he isn't the first name anyone says.

Runner-up: Lars Nootbaar, loved for the pepper grinder.

### Answer set
| Name | Aliases | Fam | Tier | Sources |
|---|---|---|---|---|
| Yadier Molina | "Yadi", "Molina", "Yadier" | 1 | freshman | [Baseball-Reference](https://www.baseball-reference.com/players/m/molinya01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Albert Pujols | "Pujols", "The Machine", "Prince Albert" | 1 | freshman | [Baseball-Reference](https://www.baseball-reference.com/players/p/pujolal01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Stan Musial | "Stan the Man", "Musial" | 2 | sophomore | [Baseball-Reference](https://www.baseball-reference.com/players/m/musiast01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Ozzie Smith | "Ozzie", "The Wizard", "Wizard of Oz" | 2 | sophomore | [Baseball-Reference](https://www.baseball-reference.com/players/s/smithoz01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Adam Wainwright | "Waino", "Wainwright" | 2 | sophomore | [Baseball-Reference](https://www.baseball-reference.com/players/w/wainwad01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Bob Gibson | "Gibby", "Hoot", "Gibson" | 2 | sophomore | [Baseball-Reference](https://www.baseball-reference.com/players/g/gibsobo01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Mark McGwire | "Big Mac", "McGwire" | 2 | sophomore | [Baseball-Reference](https://www.baseball-reference.com/players/m/mcgwima01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Nolan Arenado | "Arenado", "Nado" | 2 | sophomore | [Baseball-Reference](https://www.baseball-reference.com/players/a/arenano01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Paul Goldschmidt | "Goldschmidt", "Goldy" | 2 | sophomore | [Baseball-Reference](https://www.baseball-reference.com/players/g/goldspa01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Lars Nootbaar | "Nootbaar", "Noot" | 2 | sophomore | [Baseball-Reference](https://www.baseball-reference.com/players/n/nootbla01.shtml), [B-R 2026 team page](https://www.baseball-reference.com/teams/STL/2026.shtml) |
| David Freese | "Freese" | 3 | bearillion | [Baseball-Reference](https://www.baseball-reference.com/players/f/freesda01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Lou Brock | "Brock" | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/b/brocklo01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Dizzy Dean | "Dizzy", "Dean" | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/d/deandi01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Masyn Winn | "Winn" | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/w/winnma01.shtml), [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Jordan Walker | — | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/w/walkejo02.shtml), [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Matt Carpenter | "Carp" | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/c/carpema01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Jim Edmonds | "Edmonds", "Jimmy Ballgame" | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/e/edmonji01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Willson Contreras | "Contreras", "Willy" | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/c/contrwi01.shtml) |
| Sonny Gray | — | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/g/grayso01.shtml) |
| Jack Flaherty | "Flaherty" | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/f/flaheja01.shtml) |
| Tommy Edman | "Edman" | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/e/edmanto01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Brendan Donovan | "Donovan" | 3 | junior | [Baseball-Reference](https://www.baseball-reference.com/players/d/donovbr01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Chris Carpenter | — | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/c/carpech01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Rogers Hornsby | "Hornsby", "Rajah" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/h/hornsro01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Red Schoendienst | "Schoendienst" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/s/schoere01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Willie McGee | "McGee" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/m/mcgeewi01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Keith Hernandez | "Hernandez", "Mex" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/h/hernake01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Curt Flood | "Flood" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/f/floodcu01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Joe Torre | "Torre" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/t/torrejo01.shtml), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Scott Rolen | "Rolen" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/r/rolensc01.shtml), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Matt Holliday | "Holliday" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/h/hollima01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Carlos Beltrán | "Carlos Beltran", "Beltran" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/b/beltrca01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Michael Wacha | "Wacha" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/w/wachami01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Kolten Wong | "Wong" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/w/wongko01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Paul DeJong | "DeJong" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/d/dejonpa01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Jason Heyward | "Heyward" | 4 | senior | [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Tyler O'Neill | "O'Neill" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/o/oneilty01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Harrison Bader | "Bader" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/b/baderha01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Miles Mikolas | "Mikolas" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/m/mikolmi01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Ryan Helsley | "Helsley" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/h/helslry01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Nolan Gorman | "Gorman" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/g/gormano01.shtml), [B-R 2026 team page](https://www.baseball-reference.com/teams/STL/2026.shtml) |
| Iván Herrera | "Ivan Herrera", "Herrera" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/h/herreiv01.shtml), [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Alec Burleson | "Burleson" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/b/burleal01.shtml), [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| JJ Wetherholt | "Wetherholt", "J.J. Wetherholt" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/w/wethejj01.shtml), [40-man roster](https://www.mlb.com/cardinals/roster/40-man) |
| Victor Scott II | "Victor Scott" | 4 | senior | [Baseball-Reference](https://www.baseball-reference.com/players/s/scottvi01.shtml), [40-man roster](https://www.mlb.com/cardinals/roster/40-man) |
| Enos Slaughter | "Country Slaughter", "Slaughter" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/s/slaugen01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Ken Boyer | "Boyer" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/b/boyerke01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Ted Simmons | "Simba", "Simmons" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/s/simmote01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Bruce Sutter | "Sutter" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/s/suttebr01.shtml), [Retired numbers](https://www.mlb.com/cardinals/history/retired-numbers), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Lee Smith | — | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/s/smithle02.shtml), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Steve Carlton | "Lefty", "Carlton" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/c/carltst01.shtml), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Orlando Cepeda | "Cepeda", "Cha Cha", "Baby Bull" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/c/cepedor01.shtml), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Tim McCarver | "McCarver" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/m/mccarti01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Vince Coleman | "Vincent Van Go" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/c/colemvi01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Jack Clark | "Jack the Ripper" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/c/clarkja01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Lance Berkman | "Berkman", "Big Puma" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/b/berkmla01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Edgar Rentería | "Edgar Renteria", "Renteria" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/r/renteed01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| David Eckstein | "Eckstein" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/e/eckstda01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Mike Matheny | "Matheny" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/m/mathemi01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Darryl Kile | "Kile" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/k/kileda01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Ray Lankford | "Lankford" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/l/lankfra01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Lance Lynn | — | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/l/lynnla01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Allen Craig | "The Wrench" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/c/craigal01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Carlos Martínez | "Carlos Martinez", "Tsunami" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/m/martica04.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Trevor Rosenthal | "Rosenthal" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/r/rosentr01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Rick Ankiel | "Ankiel" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/a/ankieri01.shtml) |
| Skip Schumaker | "Schumaker" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/s/schumsk01.shtml) |
| Jon Jay | — | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/j/jayjo02.shtml) |
| Dylan Carlson | — | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/c/carlsdy01.shtml) |
| Cy Young | — | 5 | supersenior | [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| John Smoltz | "Smoltz" | 5 | supersenior | [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Dennis Eckersley | "Eckersley", "Eck" | 5 | supersenior | [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Joe Garagiola | "Garagiola" | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/g/garagjo01.shtml) |
| Riley O'Brien | — | 5 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/o/obrieri01.shtml), [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Matthew Liberatore | "Liberatore" | 5 | supersenior | [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [B-R 2026 team page](https://www.baseball-reference.com/teams/STL/2026.shtml) |
| Andre Pallante | "Pallante" | 5 | supersenior | [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [B-R 2026 team page](https://www.baseball-reference.com/teams/STL/2026.shtml) |
| Joe Medwick | "Ducky Medwick", "Medwick" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/m/medwijo01.shtml), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Johnny Mize | "Big Cat", "Mize" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/m/mizejo01.shtml), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Frankie Frisch | "Fordham Flash", "Frisch" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/f/friscfr01.shtml), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Pepper Martin | "Wild Horse of the Osage" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/m/martipe01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Jim Bottomley | "Sunny Jim", "Bottomley" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/b/bottoji01.shtml), [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Marty Marion | "Mr. Shortstop" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/m/marioma01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Mort Cooper | — | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/c/coopemo01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Bill White | — | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/w/whitebi03.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Tom Herr | "Herr" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/h/herrto01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Terry Pendleton | "Pendleton" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/p/pendlte01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Todd Worrell | "Worrell" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/w/worreto01.shtml), [Cardinals awards](https://www.mlb.com/cardinals/history/awards) |
| Matt Morris | — | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/m/morrima01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Jason Isringhausen | "Izzy", "Isringhausen" | 6 | supersenior | [Baseball-Reference](https://www.baseball-reference.com/players/i/isrinja01.shtml), [Cardinals All-Stars](https://www.mlb.com/cardinals/history/all-stars) |
| Larry Walker | — | 6 | supersenior | [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Grover Cleveland Alexander | "Pete Alexander", "Grover Alexander" | 6 | supersenior | [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Jesse Haines | — | 6 | supersenior | [Cardinals HOF list](https://www.mlb.com/cardinals/history/hall-of-famers) |
| Michael McGreevy | "McGreevy" | 6 | supersenior | [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [B-R 2026 team page](https://www.baseball-reference.com/teams/STL/2026.shtml) |
| Pedro Pagés | "Pedro Pages" | 6 | supersenior | [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [B-R 2026 team page](https://www.baseball-reference.com/teams/STL/2026.shtml) |
| Thomas Saggese | "Saggese" | 6 | supersenior | [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [B-R 2026 team page](https://www.baseball-reference.com/teams/STL/2026.shtml) |
| Nathan Church | — | 6 | supersenior | [40-man roster](https://www.mlb.com/cardinals/roster/40-man), [B-R 2026 team page](https://www.baseball-reference.com/teams/STL/2026.shtml) |

### Notes and exclusions
- **Not players:** managers, owners and broadcasters on the honors pages (Tony La Russa, Whitey Herzog, August Busch, Jack Buck, Mike Shildt) are left out because the prompt says "player". Herzog never played for the Cardinals. Red Schoendienst, Joe Torre and Mike Matheny are included because they played here as well as managed.
- **Deep-cut Hall of Famers:** Cy Young (1899–1900), John Smoltz (2009), Dennis Eckersley (1996–97) and Larry Walker (2004–05) are listed by the Cardinals' own HOF page [HOF]. They're fun "wait, really?" answers.
- **Lower-confidence nicknames:** "Izzy" (Isringhausen) and "Eck" (Eckersley) aren't on the pages I read; I added them from common usage. Remove them if you want strictly sourced aliases.

---

## 3. "Name a St. Louis attraction outside Forest Park."

### Rule and sources
Every answer was confirmed open or operating from its own official site on 2026-12-18. Sites that show hours, current events, 2026–27 calendars or tickets count as open. Forest Park venues (Zoo, Art Museum, Science Center, History Museum, Muny, Jewel Box and others) are excluded because `forestpark` covers them.

Status notes from the sources:
- **Mid America Adventure** is the former Six Flags St. Louis in Eureka. It was renamed in August 2026 after Enchanted Parks acquired it. It is closed for winter, and the 2027 season opens April 17. The Hurricane Harbor water park becomes Adventure Shores. [STLPR 2026-12-16](https://www.stlpr.org/news-briefs/2026-12-16/former-six-flags-rebrand-rides), [park site](https://midamericaadventure.enchantedparks.com/). Aliases include "Six Flags", because that's what students will type.
- **Ted Drewes:** the Chippewa (Route 66) stand is open daily from 11 a.m. to 10:30 p.m. The South Grand stand is "closed for the season" and opens in summer only. [teddrewes.com](https://www.teddrewes.com/)
- **Grant's Farm:** Holiday Lights 2026 is running and 2027 memberships are on sale. It was closed on the day I checked, which is normal for its off-season schedule. [grantsfarm.com](https://www.grantsfarm.com/)
- **Energizer Park** was called CITYPARK until it was renamed for the 2025 season. [MLS](https://www.mlssoccer.com/news/st-louis-city-sc-stadium-renamed-energizer-park), [energizerpark.com](https://www.energizerpark.com/)
- **Cahokia Mounds** is in Collinsville, Illinois (Metro East). It is a UNESCO World Heritage Site and is commonly claimed as a St. Louis day trip. [cahokiamounds.org](https://cahokiamounds.org/)
- **Soulard Farmers Market** is open Wednesday through Saturday, year-round, and is run by the City of St. Louis. [stlouis-mo.gov](https://stlouis-mo.gov/government/departments/parks/news/soulard-market-closed-on-sat-jan-24.cfm)

### Gem: Ted Drewes
A concrete handed over upside-down on Chippewa is the St. Louis rite of passage WashU students actually make. It's beloved, a little insider, and a satisfying thing to type. Runner-up: Crown Candy Kitchen.

### Answer set
| Name | Aliases | Fam | Tier | Sources |
|---|---|---|---|---|
| Gateway Arch | "The Arch", "Arch", "Gateway Arch National Park" | 1 | freshman | [gatewayarch.com/](https://www.gatewayarch.com/), [nps.gov/jeff/index.htm](https://www.nps.gov/jeff/index.htm) |
| City Museum | — | 1 | freshman | [citymuseum.org/](https://citymuseum.org/) |
| Busch Stadium | "Busch", "Cardinals stadium" | 1 | freshman | [mlb.com/cardinals/ballpark](https://www.mlb.com/cardinals/ballpark) |
| Missouri Botanical Garden | "MoBot", "Botanical Garden", "Botanical Gardens", "Climatron", "Japanese Garden" | 1 | freshman | [missouribotanicalgarden.org/](https://www.missouribotanicalgarden.org/) |
| Ted Drewes | "Ted Drewes Frozen Custard", "Ted Drewe's", "Ted Drew's" | 2 | bearillion | [teddrewes.com/](https://www.teddrewes.com/) |
| Union Station | "St. Louis Union Station" | 2 | sophomore | [stlouisunionstation.com/](https://www.stlouisunionstation.com/) |
| Grant's Farm | "Grants Farm" | 2 | sophomore | [grantsfarm.com/](https://www.grantsfarm.com/) |
| Anheuser-Busch Brewery | "Anheuser-Busch", "Budweiser Brewery", "AB Brewery", "Budweiser brewery tour", "Clydesdales" | 2 | sophomore | [budweisertours.com/](https://www.budweisertours.com/) |
| Tower Grove Park | — | 2 | sophomore | [towergrovepark.org/](https://www.towergrovepark.org/) |
| Delmar Loop | "The Loop" | 2 | sophomore | [visittheloop.com/explore](https://visittheloop.com/explore) |
| St. Louis Aquarium | "Aquarium", "Union Station Aquarium" | 3 | junior | [stlouisaquarium.com/](https://www.stlouisaquarium.com/) |
| The St. Louis Wheel | "The Wheel", "St. Louis Wheel", "Union Station Ferris wheel" | 3 | junior | [thestlouiswheel.com/](https://www.thestlouiswheel.com/) |
| The Fabulous Fox | "Fox Theatre", "Fox Theater", "The Fox", "Fabulous Fox Theatre" | 3 | junior | [fabulousfox.com/](https://www.fabulousfox.com/) |
| Cathedral Basilica | "Cathedral Basilica of St. Louis", "New Cathedral" | 3 | junior | [cathedralstl.org/](https://cathedralstl.org/) |
| The Magic House | "Magic House" | 3 | junior | [magichouse.org/](https://www.magichouse.org/) |
| Mid America Adventure | "Six Flags", "Six Flags St. Louis", "Six Flags Over Mid-America" | 3 | junior | [midamericaadventure.enchantedparks.com/](https://midamericaadventure.enchantedparks.com/), [stlpr.org/news-briefs/2026-12-16/former-six-flags-rebrand-rides](https://www.stlpr.org/news-briefs/2026-12-16/former-six-flags-rebrand-rides) |
| Ballpark Village | — | 3 | junior | [stlballparkvillage.com/](https://www.stlballparkvillage.com/) |
| Soulard Farmers Market | "Soulard Market" | 3 | junior | [stlouis-mo.gov/government/departments/parks/news/soulard-market-closed-on-sat-jan-24.cfm](https://stlouis-mo.gov/government/departments/parks/news/soulard-market-closed-on-sat-jan-24.cfm) |
| Enterprise Center | "Blues arena" | 3 | junior | [enterprisecenter.com/](https://www.enterprisecenter.com/) |
| Energizer Park | "CityPark", "CITY SC stadium" | 3 | junior | [energizerpark.com/](https://www.energizerpark.com/), [mlssoccer.com/news/st-louis-city-sc-stadium-renamed-energizer-park](https://www.mlssoccer.com/news/st-louis-city-sc-stadium-renamed-energizer-park) |
| City Foundry STL | "City Foundry" | 3 | junior | [cityfoundrystl.com/](https://www.cityfoundrystl.com/) |
| Cahokia Mounds | "Cahokia" | 3 | junior | [cahokiamounds.org/](https://cahokiamounds.org/) |
| Laumeier Sculpture Park | "Laumeier" | 4 | senior | [laumeiersculpturepark.org/](https://laumeiersculpturepark.org/) |
| Crown Candy Kitchen | "Crown Candy" | 4 | senior | [crowncandykitchen.net/](https://crowncandykitchen.net/) |
| Butterfly House | "Sophia M. Sachs Butterfly House" | 4 | senior | [missouribotanicalgarden.org/visit/family-of-attractions/butterfly-house](https://missouribotanicalgarden.org/visit/family-of-attractions/butterfly-house) |
| The Pageant | "Pageant" | 4 | senior | [thepageant.com/](https://www.thepageant.com/), [visittheloop.com/explore](https://visittheloop.com/explore) |
| Citygarden | "City Garden" | 4 | senior | [citygardenstl.org/](https://citygardenstl.org/) |
| World Chess Hall of Fame | "Chess Hall of Fame" | 4 | senior | [worldchesshof.org/](https://worldchesshof.org/) |
| Old Courthouse | — | 4 | senior | [nps.gov/jeff/index.htm](https://www.nps.gov/jeff/index.htm), [gatewayarch.com/](https://www.gatewayarch.com/) |
| Powell Hall | "St. Louis Symphony", "SLSO" | 4 | senior | [slso.org/](https://slso.org/) |
| Saint Louis Galleria | "The Galleria", "Galleria" | 4 | senior | [saintlouisgalleria.com/](https://www.saintlouisgalleria.com/) |
| Museum of Transportation | "National Museum of Transportation", "Transportation Museum" | 5 | supersenior | [tnmot.org/](https://tnmot.org/) |
| Contemporary Art Museum | "CAM", "Contemporary Art Museum St. Louis" | 5 | supersenior | [camstl.org/](https://camstl.org/) |
| Pulitzer Arts Foundation | "The Pulitzer", "Pulitzer" | 5 | supersenior | [pulitzerarts.org/](https://pulitzerarts.org/) |
| World Bird Sanctuary | — | 5 | supersenior | [worldbirdsanctuary.org/](https://www.worldbirdsanctuary.org/) |
| Endangered Wolf Center | "Wolf Center" | 5 | supersenior | [endangeredwolfcenter.org/](https://www.endangeredwolfcenter.org/) |
| Lemp Mansion | — | 5 | supersenior | [lempmansion.com/](https://www.lempmansion.com/) |
| Castlewood State Park | "Castlewood" | 5 | supersenior | [mostateparks.com/park/castlewood-state-park](https://mostateparks.com/park/castlewood-state-park) |
| Schlafly Tap Room | "Schlafly" | 5 | supersenior | [schlafly.com/](https://www.schlafly.com/) |
| Kiener Plaza | — | 5 | supersenior | [nps.gov/jeff/index.htm](https://www.nps.gov/jeff/index.htm) |
| Gateway Arch Riverboats | "Riverboats", "Tom Sawyer riverboat" | 5 | supersenior | [gatewayarch.com/](https://www.gatewayarch.com/) |
| Scott Joplin House | "Scott Joplin House State Historic Site" | 6 | supersenior | [mostateparks.com/historic-site/scott-joplin-house-state-historic-site](https://mostateparks.com/historic-site/scott-joplin-house-state-historic-site) |
| Ulysses S. Grant National Historic Site | "White Haven", "Grant National Historic Site" | 6 | supersenior | [nps.gov/ulsg/index.htm](https://www.nps.gov/ulsg/index.htm) |
| Campbell House Museum | "Campbell House" | 6 | supersenior | [campbellhousemuseum.org/](https://campbellhousemuseum.org/) |
| Bellefontaine Cemetery | — | 6 | supersenior | [bellefontainecemetery.org/](https://www.bellefontainecemetery.org/) |

### Notes and exclusions
- **Left out because I couldn't confirm them as open:**
  - National Blues Museum: its website shows "Website Expired".
  - Purina Farms: the site blocked me.
  - The Sheldon, Stifel Theatre and Chaifetz Arena: their pages render only with JavaScript, so I couldn't read them.
  - Lone Elk Park and the Chain of Rocks Bridge: the pages timed out or returned 404.

  Add them once a source confirms they're open.
- **Neighborhoods** such as The Hill, Soulard and Cherokee Street are already answers in `neighborhoods`, so they aren't repeated here. The Delmar Loop is included as an attraction even though `loop` asks about its shops; it isn't a duplicate question.
- **Overlap with `brands`:** Ted Drewes, Anheuser-Busch and Crown Candy are also in `brands`. That's a different question, so it's fine.
