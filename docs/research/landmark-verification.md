# Landmark verification against reference photos

Each section below compares a function in `src/landmarks.js` with real photos I downloaded and viewed. Proportions come from pixel measurements on those photos, so treat them as approximate (perspective adds roughly 10–20% error). Hex colors are read by eye from photos under mixed lighting. Units follow the code: the bear is about 1.4 tall.

Local copies of every photo are in `/private/tmp/claude-501/s/866814004229/scratchpad/refs/` (scratch space, may be cleared).

**Global finding:** screenshots 12 (Union Station), 13 (One Metropolitan Square) and 14 (Busch Stadium) show none of those landmarks, only generic navy towers. Either generic far/mid towers cover them or the camera misses them. Screenshot 09 shows the Grand Basin only as two tiny plumes behind trees. Fix visibility before tuning shapes.

---

## clockTower: South 40 "clock tower"

**It does not exist as drawn.** The South 40 "Clocktower" is a freestanding green cast-iron post clock (a street clock), not a brick tower.

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/4/45/Clocktower_on_s40.jpg ([page](https://commons.wikimedia.org/wiki/File:Clocktower_on_s40.jpg), captioned "The clocktower on the South 40")
  - https://upload.wikimedia.org/wikipedia/commons/f/f4/South40.jpg ([page](https://commons.wikimedia.org/wiki/File:South40.jpg), "South 40 Residential Colleges – Lien on the left and Gregg on the right", with the clock in the plaza)
  - https://upload.wikimedia.org/wikipedia/commons/3/39/WashU_Clocktower.jpg ([page](https://commons.wikimedia.org/wiki/File:WashU_Clocktower.jpg))
- **What the photos show:**
  - A dark green post.
  - A fluted square pedestal about 1/4 of the total height.
  - A slender column.
  - A drum-shaped clock head with at least two white faces. The faces have Roman numerals and a "WU" monogram, and "1853" is lettered above.
  - Small ornamental scrolls and rings, and a finial on top.
  - It stands in a round red-brick planter with a pale stone cap, on a brick-paved plaza.
  - Its height is roughly 1.5–2 stories, judged against the halls behind it. The exact height is UNVERIFIED.
- **Halls behind it (South40.jpg):**
  - 4 stories of orange-red brick (about `#b5602e` in sun), with very steep gray slate gable roofs (about `#5f6a5b`). Each roof is about 1.3 stories tall.
  - Shed and gable dormers.
  - Diamond (diaper) brick patterns in the gable ends.
  - Cast-stone ground floor with round-arched windows.
  - Vertical cast-stone bay strips.
- **What to change in the code:**
  - Replace the 1.3 × 4.2 brick shaft and slate pyramid with a post clock about 2.4 tall:
    - Planter: about 2.0 wide × 0.35 tall, brick, with a cream cap.
    - Pedestal: 0.22 wide × 0.6 tall.
    - Column: 0.08 wide.
    - Head: about 0.55 wide × 0.5 tall, with face r ≈ 0.18.
    - Finial: 0.15.
    - Color: dark green about `#2f5a4a`, with gold trim `#c9a14a`.
  - Keep the animated hands.
  - If a tall vertical accent is still wanted, use a generic South 40 hall gable instead: a steep 60° slate gable with diamond brickwork.

## bearsDen: Bear's Den

**It does not exist as a low pavilion.** Bear's Den is a dining venue inside a 5-story building:
- WashU Dining says it is "located in the heart of the South 40 within Zetcher House" ([Sodexo/WashU Dining](https://washudining.sodexomyway.com/en-us/stations/bears-den)).
- Zetcher House is the renamed South 40 House, completed in 2010 ([The Source, 2021](https://source.washu.edu/2021/03/zetchers-provide-major-commitment-for-scholarships-paving-the-way-for-need-blind-admissions/)).

- Photo: https://www.mackeymitchell.com/wordpress/wp-content/uploads/2014/12/South40_1.jpg (architect's project page https://www.mackeymitchell.com/?p=9525).
- **What the photo shows:** a "European streetscape" village of 4–5-story blocks:
  - The facades mix cream cast stone (about `#e6dccb`) and orange brick, and the stone is pale tan with green shutters.
  - Red/white and green/white striped awnings sit at ground level.
  - The ground floor has big round-arched openings.
  - One corner block is tower-like, with a cream diamond-lattice (diaper) pattern on its top two floors and a projecting cornice.
  - There are wrought-iron balconies and steep dark gable roofs on the brick blocks.
- I could not identify which storefront is the Bear's Den entrance: **UNVERIFIED**.
- **What to change in the code:**
  - Drop the 3.2 × 1.05 single-story box with its glass band.
  - Cut a 4–5-story (about 2.6–3.0 tall) cream block with:
    - 3 arched ground-floor openings (r ≈ 0.25)
    - 2–3 striped awnings (alternate `#b8402f` with cream and `#3f7f4f` with cream)
    - green shutter strips beside the windows
    - an optional diamond-lattice tower bay with a cornice.
  - A real low element also exists: South40.jpg shows a one-story cast-stone arcade with arched windows and a white railing between Lien and Gregg. Its name is UNVERIFIED, but it could be the front-layer piece.

## brookingsHall: Brookings Hall

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/6/67/Brookings_Hall.jpg ([page](https://commons.wikimedia.org/wiki/File:Brookings_Hall.jpg), quad side, 2019)
  - https://upload.wikimedia.org/wikipedia/commons/a/a2/Brookings_Hall_at_Washington_University.jpg (1905)
- **What the photos show:**
  - The front turret tops are about 2.2× the wing eave height, and the tower parapet is about 1.7×. The tower face, including turrets, is about 1.4× the wing eave height wide.
  - Four **octagonal** turrets with crenellated, slightly corbelled tops run from the ground to above the parapet. The two rear turrets peek up behind.
  - **The wings have no battlements.** They have a plain eave under a long pale gray-green slate roof (about `#929c9c` overcast, rise ≈ 0.45 × wall height), tall chimneys rising above the ridge, and gabled end pavilions.
  - Wing windows are **rectangular** mullioned windows (2–3 lights) with pale limestone surrounds, about 10–12 bays per row, 2 rows, plus small oriels.
  - The archway is a **Tudor pointed arch**, small: about 0.3× the tower face width and about 0.3× the turret height. It sits in a carved limestone surround.
  - Above the arch is a carved panel, then two tall paired mullioned windows spanning about 2 stories, then a round medallion in the parapet.
  - The granite is mottled brown-mauve (about `#7d6157`) with heavy pale limestone quoins (`#d8d0c0`). It is less red than `#A0574A`.
- **What to change in the code:**
  - Wings: use a plain rectangle instead of `battlemented()`.
  - Roof: make it a band with vertical gable ends (not the hipped trapezoid) and add 3 chimneys (0.15 × 0.5) per wing.
  - Wing windows: change from `'pointed'` to rectangles about 0.28 × 0.4, in 10 columns.
  - Arch: change `arch(x, 0.02, 0.95, 1.6)` to a pointed Tudor arch about 0.75 wide × 1.0 tall.
  - Tower windows: replace the dark 0.64 × 0.72 rectangle and the 3 pointed windows with two 0.35 × 0.9 windows side by side.
  - Turrets: make them 0.5 wide with chamfered (octagon-suggesting) edges and tops at about 4.4. Add two shorter rear turrets behind at z − 0.03.
  - Granite color: about `#7d6157`, with the limestone trim kept.

## grahamChapel: Graham Chapel

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/c/cb/GrahamChapel.jpg ([page](https://commons.wikimedia.org/wiki/File:GrahamChapel.jpg))
  - https://upload.wikimedia.org/wikipedia/commons/d/da/Graham_Chapel.jpg
- **What the photos show:**
  - The front gable is **low-pitched (about 30°)** and its raking edge is **battlemented**. A crocketed pinnacle sits at the apex.
  - Two massive **octagonal corner towers**, each about 0.2× the facade width, rise to about 1.2× the gable apex. Each ends in an open lantern stage with mini-pinnacles and a finial. Pale limestone quoins run up their corners in a zig-zag.
  - The great window is a broad four-centred arch with dense tracery. It is about 0.55× the facade width and about 0.3× the facade height, and its sill sits at about 0.4× the facade height.
  - Below it is a limestone porch frame with a Tudor-arched wooden door (about `#6b3a20`).
  - The face is taller than it is wide: the eave is about 1.4× the width between the towers.
  - The side nave has buttresses topped by many small spirelets.
  - The granite is red-brown rubble.
- **What to change in the code:**
  - Face: make it about 2.0 wide with eaves at 2.8 and the apex at 3.4 (currently 2.6 wide, 2.2 eaves, 3.7 apex). Crenellate the two raking edges.
  - Corner pinnacles: replace the 0.24-wide pinnacles with 0.45-wide towers rising to about 4.1, with a narrower lantern (0.32 wide, 0.5 tall) and a spire tip.
  - Window: make it wider and lower, about 1.1 wide × 1.1 tall at y 1.1.
  - Door: change the round-headed door to a pointed one.

## tivoli: Tivoli Theatre

- Photo: https://upload.wikimedia.org/wikipedia/commons/c/c3/Tivoli_delmar.jpg ([page](https://commons.wikimedia.org/wiki/File:Tivoli_delmar.jpg)). The marquee titles date it to about 2007, before the 2008 sign replica, so the replica's exact match is UNVERIFIED.
- **What the photo shows:**
  - A **4-story** buff terra-cotta building (about `#dcc79b` in sun): a tall ground-floor storefront plus 3 floors of paired rectangular windows.
  - Dark brown brick spandrel bands between the floors (about `#5b3d2c`).
  - A **large semicircular ornamented crest (a shell or fan)** rising above the cornice over the sign bay.
  - The blade sign is a **maroon "keyhole" shape** (about `#7a2a2e`): a round disc top about 1.5× the shaft width, a narrow shaft, and a notched pointed foot. It has a dark green border and cream letters outlined in neon. It spans from above the marquee to near the crest.
  - The marquee is a **full-width horizontal box**: a maroon frame holding 3–4 white letter boards, with bulbs around each board and along the underside.
- **What to change in the code:**
  - Facade: make it 2.6 × 3.3 with 3 rows of window pairs and the brown bands.
  - Crest: add a half-disc at the cornice (r ≈ 0.5), offset to the sign side.
  - Sign: build it as a keyhole (disc r 0.28 on top of a 0.36 × 1.6 shaft), maroon with a green outline instead of red-on-cream.
  - Marquee: make it span the facade width (about 2.6) at y 0.9–1.35, with 3 cream boards.

## moonrise: Moonrise Hotel

- Photos:
  - https://moonrisehotel.com/wp-content/uploads/2025/04/Moonrise-Hotel-exterior-at-night-on-the-Delmar-Loop-in-St-Louis-1024x768.jpg (official site https://moonrisehotel.com/)
  - https://upload.wikimedia.org/wikipedia/commons/3/31/Moonrise-hotel-joe-edwards.jpg (300 px)
- **What the photos show:**
  - The body is **tan/beige stucco**, not brick: about `#cdb79a`, with lighter cream horizontal bands at each floor. It is about 7–8 stories.
  - A taller **square tan pylon** at the corner carries the moon **directly on its top**, with no thin mast.
  - The moon is a **3D gray-white cratered sphere** (about `#d9d6cc`) roughly the pylon's width, about 0.12× the building height.
  - A vertical **blue neon "MOONRISE Hotel" blade sign** (art-deco, tapered to a point) hangs on the pylon.
  - Glass stair towers are topped by cyan-lit glass boxes (about `#5fd0d0`).
  - A 2-story brick restaurant with a dark hipped roof sits in front at the corner.
- **What to change in the code:**
  - Color: `#8A4536` becomes `#cdb79a` with cream band strips every 0.55.
  - Mast: replace the 0.08 × 0.85 mast with a 0.55-wide pylon rising 0.8 above the roof.
  - Moon: make it a disc about r 0.35–0.45 (exaggeration is fine) colored `#d9d6cc` with gray craters, sitting on the pylon.
  - Add a narrow blue blade sign.
  - Add 1–2 glass-strip towers with cyan caps.

## trolley: Loop Trolley

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/1/14/Loop_Trolley_car_001_eastbound_on_Delmar_Blvd_near_Limit_Ave%2C_December_2018.jpg
  - https://upload.wikimedia.org/wikipedia/commons/0/0e/Loop_Trolley_2022.jpg ([page](https://commons.wikimedia.org/wiki/File:Loop_Trolley_2022.jpg))
- **What the photos show:**
  - Power comes from a **single-arm pantograph** (a dark Z-shaped frame) on the roof. **There is no trolley pole.**
  - Livery:
    - Car 001: deep red lower body (about `#a3202c`) with cream upper panels and window frames.
    - Car 002: royal blue (about `#2a5aa0`) with cream.
  - The roof is gray with rounded ends, a raised **clerestory** carrying a row of small amber transom windows, and a "LOOP TROLLEY" destination box at each end.
  - The sides are straight, not bulging, with about 10 tall windows (wood frames, slightly arched tops) and doors near the ends.
  - Underneath is a dark skirt over two 4-wheel trucks; the wheels are small and mostly hidden.
- **What to change in the code:**
  - Remove the 1.25 pole at rotation 0.5. Add a pantograph: two thin bars forming a "Z", about 0.5 tall, with a 0.4-wide collector bar under the wire.
  - Body: use straight sides with only slightly rounded ends, colored `#a3202c` with a cream band at 0.62–1.05.
  - Windows: increase from 6 to about 10 openings (0.16 × 0.3).
  - Roof: add a clerestory strip (1.7 × 0.12) above it.
  - Wheels: replace the 2 big wheels with 4 small ones (r 0.08) under a dark skirt.

## walkOfFame: St. Louis Walk of Fame

- Photo: https://upload.wikimedia.org/wikipedia/commons/a/a9/Tina_Turner_star_on_the_St._Louis_Walk_of_Fame_in_University_City%2C_Missouri.jpg
- **What the photo shows:** brass five-point stars with the name in raised letters, set flush in an aggregate sidewalk. Each has a rectangular dark bronze plaque below it.
- **What to change in the code:** this is mostly right. The color is a slightly greener brass, about `#b9a85a`. Optionally add a 0.18 × 0.1 dark plaque (`#5a5040`) beside each star.

## artHill: Saint Louis Art Museum and the statue of Saint Louis

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/0/04/Saint_Louis_Art_Museum_%28SLAM%29.jpg (north front)
  - https://upload.wikimedia.org/wikipedia/commons/d/d1/Grand_Basin_in_Forest_Park_-_panoramio.jpg (from the Grand Basin)
  - https://upload.wikimedia.org/wikipedia/commons/5/56/Apotheosis-of-saint-louis-side-view.jpg and https://upload.wikimedia.org/wikipedia/commons/a/af/King_louis_statue_tonemapped.jpg (statue)
- **What the museum photos show:**
  - The central pavilion is a **hexastyle Corinthian portico** (6 columns between solid end piers), with an entablature and an attic. The top is a **low triangular pediment (about 15°)** containing a **large semicircular thermal window** with mullions. This resolves the research note's UNVERIFIED item.
  - Six statues stand along the cornice in front of the attic.
  - The pediment apex is about 2× the wing height. The center is about 1.2× as wide as it is tall.
  - The wings are **blind limestone walls** (almost no windows) with a band of square lattice grilles and roundels near the top.
  - End pavilions are slightly taller, with one arched window each and low tan hipped skylight roofs.
  - The stone is pale gray (about `#cfcabd`).
- **What the statue photos show:**
  - The horse walks with **one foreleg raised high and bent**, and wears a caparison (drapery).
  - The king wears a crown. His right arm is **raised high, holding the sword vertically, hilt up, like a cross**.
  - His long cloak sweeps back over the rump.
  - The bronze is dark brown (about `#4b3d32`). The pedestal is a **pale stone classical plinth** with a cornice, not dark gray.
- **What to change in the code:**
  - Center top: remove the flat 1.7 × 0.5 attic box and the 6 spikes. Add a pediment triangle (base 2.8, rise 0.4) with a semicircular hole (r 0.55).
  - Columns: replace the 7 slits with 6 column cuts.
  - Statues: set 6 small statue bumps at y ≈ 3.4.
  - Wings: remove the arched windows and add a row of small square holes near the top. Add end blocks 0.15 taller with one arched window each.
  - Statue: raise one front leg (bend it at the knee), rotate the sword to vertical above the raised hand, and add a cloak polygon down the horse's back.
  - Plinth color: `#8E8378` becomes about `#c9c3b5`.
  - Hill: make it a long, gentle, straight-ish slope rather than a domed mound.

## grandBasin: Emerson Grand Basin

- Photo: https://upload.wikimedia.org/wikipedia/commons/d/d1/Grand_Basin_in_Forest_Park_-_panoramio.jpg
- **What the photo shows:**
  - A flat rectangular pool edged by a low stone coping wall, with a balustraded landing at the corner.
  - Fountains come in **groups**: one tall central jet, about 3× the height of the surrounding ring of short jets. At least 3 groups are visible, with different tall-jet heights.
  - The water is steel blue-gray (about `#7f97a3`).
  - The Art Hill lawn rises directly behind the pool.
- **What to change in the code:**
  - Visibility: the basin is barely visible in screenshot 09 (trees cover it). Bring it forward or clear the trees.
  - Shape: replace the wavy top with a flat water line plus a pale coping strip 0.08 tall (`#d6cfc0`).
  - Jets: replace the 5 equal plumes with 3 groups, each a 1.2-tall center jet flanked by 4 jets about 0.4 tall.

## pavilion: World's Fair Pavilion

- Photos:
  - https://www.stlouis-mo.gov/government/departments/parks/media/images/worlds-fair-pavilion-forest-park-1280px.jpg ([City parks page](https://www.stlouis-mo.gov/government/departments/parks/parks/Worlds-Fair-Pavilion.cfm))
  - https://upload.wikimedia.org/wikipedia/commons/5/5c/Rest_House%2C_World%27s_Fair_Pavilion%2C_Forest_Park_%28NBY_434542%29.jpg (historic postcard)
- **What the photos show:**
  - Two square towers, each rising to about 2× the arcade eave height. Each has an **open belvedere** with arched openings at the top, a small round oculus, and recessed vertical panels.
  - Each tower is capped by a **low hipped red-tile roof with wide eaves** and a small finial, not a steep pyramid.
  - Between the towers runs an arcade of **about 6–7 round arches** on chunky square piers. The arcade is about 1.4× the tower height long.
  - The arcade has a low hipped red-tile roof with deep eaves on maroon-painted brackets (about `#7a2e2e`).
  - The stucco is light gray-cream (about `#e4dfd2`), and the tile is red-brown (about `#a84a32`).
- **What to change in the code:**
  - Tower caps: replace the 0.76-wide, 0.55-tall pyramids with low hips: base 0.9, rise 0.22, with 0.15 of overhang past the tower.
  - Towers: cut an arched opening (0.3 × 0.4) near each tower top.
  - Arcade: lengthen it from 2.1 to about 4.0 and use 7 arches.
  - Arcade roof: replace the 0.18 tile strip with a hipped roof (base 4.3, rise 0.3) and small bracket ticks.

## jewelBox: Jewel Box

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/b/b8/St_Louis_Jewel_Box_Feb_2026.jpg ([page](https://commons.wikimedia.org/wiki/File:St_Louis_Jewel_Box_Feb_2026.jpg), end elevation)
  - https://upload.wikimedia.org/wikipedia/commons/a/a4/Jewel_Box._Forest_Park%2C_St._Louis._Mo_%2863708%29.jpg
- **What the photos show:**
  - The end elevation is a **tall central glass nave**, about 60% of the width, with **narrow** stepped shoulders. From the photo, the tier heights are about 0.6, 0.73, 0.87 and 1.0 of full height, and the steps shrink toward the top.
  - Overall it is about as tall as it is wide (sources give 55 ft wide and 50 ft high).
  - The glass is **tall vertical panes with thin verdigris-green mullions** (about `#7fb8a0`), with horizontal transoms only every quarter of the height.
  - It sits on a rough limestone plinth (about 0.08 of the height).
  - A **cream Art Deco limestone entrance block** (about `#e5c8a3`) stands centered at the end. It is about 0.4 of the total height, with fluted pilasters and octagonal medallions.
- **What to change in the code:**
  - Current problem: the render reads as an office building (screenshot 11), with small window holes in a solid frame and a wide shallow ziggurat.
  - Tiers: use `[[1.6,1.9],[1.45,2.3],[1.3,2.75],[0.95,3.2]]`.
  - Panes: cut tall panes (0.14 × 0.65) so the frame becomes thin mullions, and make the frame green.
  - Base: add a 0.25 stone plinth.
  - Entrance: add a 1.4 × 1.3 cream deco block in front, with 4 vertical flutes.

## unionStation: Union Station

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/2/23/St._Louis_Union_Station_%26_The_Aloe_Plaza_%281983%29.jpg
  - https://upload.wikimedia.org/wikipedia/commons/8/89/St._Louis_Union_Station%2C_Market_Street%2C_St._Louis%2C_MO_-_53050963215.jpg
- **What the photos show:**
  - **The layout is asymmetric.** The clock tower stands at the west (left) end of the headhouse, not in the center.
  - The tower is about 3× the wall height, with a shaft about 6× taller than it is wide.
  - The tower has, from top to bottom:
    - a gold-tipped spire
    - a steep red-tile pyramid roof about 1.3× the shaft width tall, with small dormers
    - small corner pinnacles at the belfry
    - a belfry stage with arched openings
    - clock faces just below the belfry.
  - The headhouse has **very tall, steep red-tile hipped roofs**, about 0.7× the wall height, with stepped-gable dormers.
  - A **round corner turret with a conical red roof** sits right of the tower.
  - Ground-floor openings are round-arched.
  - The stone is gray limestone (about `#b7b0a4`), and the roof is red-orange tile (about `#b25a3c`).
- **What to change in the code:**
  - Visibility: the station is not visible in screenshot 12. Check what covers the mid layer at 4600–4700.
  - Layout: put the tower at the left end. Run a single headhouse to the right, about 4.5 wide × 1.7 tall, with a 1.2-tall steep hipped roof (not the 0.45 trapezoid).
  - Turret: add a round turret (0.8 wide) with a cone 1.1 tall.
  - Tower top: put the clock at about 0.8 of the shaft height, then a belfry with 2 arched holes, then the pyramid, then a spire.

## metSquare: One Metropolitan Square

- Photo: https://upload.wikimedia.org/wikipedia/commons/5/50/One_metropolitan_square_St._Louis.jpg ([page](https://commons.wikimedia.org/wiki/File:One_metropolitan_square_St._Louis.jpg))
- **What the photo shows:**
  - The crown is a **short truncated hip roof in verdigris copper** (about `#8cc4b0`) with **pointed gables/peaks at the corners**, a flat top, and a small parapet. It is only about 5% of the tower's height, not a tall stepped pyramid.
  - The shaft has **two setbacks**, at about 1/3 and 2/3 of its height, with dark glass recesses at the chamfered corners. The upper recesses end in pointed-arch shapes under the crown.
  - The granite is pinkish tan (about `#a48e7c`), not pale `#C8BBA8`.
- **What to change in the code:**
  - Crown: replace the 2.3-tall stepped pyramid with a 0.5-tall trapezoid (2.0 → 1.4 wide) with two 0.3 triangular peaks at its ends.
  - Setbacks: narrow the shaft by 0.12 per side at y 2.8 and again at y 5.6.
  - Corner strips: add dark glass strips (`#3a4048`) at the shaft edges.
  - Visibility: the crown is out of frame or unreadable in screenshot 13.

## eagleton: Thomas F. Eagleton U.S. Courthouse

- Photo: https://upload.wikimedia.org/wikipedia/commons/9/96/Thomas_F._Eagleton_U.S._Courthouse_%282014%29.png ([page](https://commons.wikimedia.org/wiki/File:Thomas_F._Eagleton_U.S._Courthouse_(2014).png))
- **What the photo shows:**
  - The tower is **pale cream limestone** (about `#e8e0d2`) with a central vertical strip of dark glass. Its shoulders finish in a colonnaded top story.
  - The center rises into a **cylindrical colonnaded drum**, about 0.55× the tower width and 2–3 stories tall.
  - The drum is capped by a **very shallow gray-blue metal dome** (about `#8e9aa6`) with a rise of about 0.25× its width.
  - The tower is about 2.4× taller than it is wide in this view.
- **What to change in the code:**
  - Color: `#56657A` becomes `#e8e0d2` (it is not a dark tower).
  - Drum: replace the 1.4 × 0.35 block with a 1.1 × 0.7 drum cut with vertical slits.
  - Dome: change `dome(x, 7.75, 0.6, 0.7)` (green, taller than a hemisphere) to about `dome(x, 8.1, 0.58, 0.28)` in `#8e9aa6`.

## stadium: Busch Stadium

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/9/9c/Busch_Stadium_facade%2C_St._Louis_Cardinals_baseball.jpg
  - https://upload.wikimedia.org/wikipedia/commons/b/bd/BuschStadium_2006-05-30.jpg
- **What the photos show:**
  - Red brick is **VERIFIED**.
  - The facade is **tall square brick piers or towers with flat tops**, each with a tall round-arched glazed opening.
  - Between the piers is **dark green-black exposed steel**: deck frames, a railing band, and a **steel arch truss** spanning the gate. This is the Eads-inspired Gate 3.
  - A red script "St. Louis Cardinals" sign sits on top.
  - The light towers are **open steel lattice masts** with rectangular light banks.
  - There is no curved bowl roofline.
- **What to change in the code:**
  - Roofline: replace the quadratic bowl top with a flat-topped elevation:
    - 4–5 brick piers (0.9 wide × 2.4 tall) with arched holes
    - dark steel infill (`#2b302e`) at 1.8 tall, with 2 horizontal deck lines
    - a 0.08-thick steel arch spanning one bay.
  - Light towers: turn them into lattice cuts (two rails plus zig-zag) topped by a 0.64 × 0.4 light bank.
  - Visibility: the stadium is not visible in screenshot 14.

## oldCourthouse: Old Courthouse

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/b/b4/Old_Saint_Louis_Courthouse_-_Saint_Louis%2C_Missouri_-_March_31%2C_2014.jpg (aerial)
  - https://upload.wikimedia.org/wikipedia/commons/b/b9/St_Louis_Gateway_Arch.jpg (elevation, cropped and measured)
- **What the photos show:**
  - The walls are **white** (about `#efede6`), and the roofs are low dark gray metal (about `#5a5760`).
  - The front has a 2-story **hexastyle portico** with a pediment, flanked by **pedimented end wings** on recessed links.
  - The dome assembly is **tall**:
    - a plain lower drum, then a colonnaded upper drum with arched windows. Together they are about 1.6× the body cornice height.
    - a band of round oculi.
    - a ribbed copper dome (about `#6fb5a3`) with a rise of about 0.55× its width and about 1× the body height.
    - a white balustraded lantern with arched windows, about 1× the body height.
    - a green cap and a **gold ball finial**.
  - The dome top is about 4× the body cornice height, and the finial is about 5×.
  - The drum width is about equal to the portico width.
- **What to change in the code:**
  - Proportions: the render's dome top (3.35) is only about 2× the body (1.7).
  - Body: shrink it to about 1.2 tall.
  - Dome assembly: build a 2-tier drum (1.5 wide, 1.9 tall total), then the dome (rx 0.75, ry 0.85, with about 7 visible ribs), then a lantern (0.35 × 0.8 with arched holes), then a gold disc finial.
  - Wings: add pediments over both end wings.
  - Walls: change `#E6DCC8` to near-white.

## gatewayArch: Gateway Arch

- Photo: https://upload.wikimedia.org/wikipedia/commons/b/b9/St_Louis_Gateway_Arch.jpg ([page](https://commons.wikimedia.org/wiki/File:St_Louis_Gateway_Arch.jpg))
- Curve source: [Wikipedia](https://en.wikipedia.org/wiki/Gateway_Arch) gives the centroid as h(x) = f_c − A(cosh(Cx/L) − 1), with **C = 3.0022**, f_c = 625.09 ft and L = 299.22 ft. The legs are equilateral triangles, 54 ft per side at the base and 17 ft at the top.
- **What the photo shows:** the legs run nearly straight and steep near the ground, and the top is a rounded crown. The taper is clearly visible.
- **What to change in the code:**
  - Shape constant: the code uses `cosh(1.6 * u)`, which makes the curve too parabolic. Change it to `Math.cosh(3.0 * u)` and `Math.cosh(3.0) - 1`.
  - Width = height and the 3:1 taper are already right.
  - The apex is clipped by the top of the frame in screenshot 16.

## eadsBridge: Eads Bridge

- Photos:
  - https://upload.wikimedia.org/wikipedia/commons/4/4b/Eads_Bridge_2025b.jpg ([page](https://commons.wikimedia.org/wiki/File:Eads_Bridge_2025b.jpg))
  - https://upload.wikimedia.org/wikipedia/commons/6/6d/Eads_Bridge_panorama_20090119.jpg
- **What the photos show:**
  - The three arches are **deep braced ribs**: an upper and a lower chord with X-lattice between them, about 0.04× the span deep.
  - The spandrel is filled with **dense vertical posts and diagonals**, about 12 per span.
  - There are **two decks**: the road on top, and MetroLink running through the truss below.
  - The masonry piers are massive, tan-gray granite, about 0.12× the span wide.
  - On the St. Louis side there is a large stone abutment with round-arched approach openings.
  - Crown rise is about 0.13× the span. The deck sits about 0.19× the span above the springing.
  - The steel is near-black (about `#2f3236`).
- **What to change in the code:**
  - Ribs: make each one two parallel `band` ribs 0.12 apart with zig-zag lattice between.
  - Posts: increase from 7 to 12 per span and add diagonals.
  - Lower deck: add a thin second deck line about 0.3 below the top deck.
  - Deck height: raise the deck so it sits about 1.05 above the springing.
  - Abutment: add a stone abutment at the left with 2 arched holes.

---

## Resolving the UNVERIFIED items in st-louis-locations.md

| Item | Result |
|---|---|
| Clock Tower material and cap | Resolved: it is a green cast-iron post clock with "1853" and a WU face, not a brick tower. |
| South 40 gables and dormers | Verified: steep gray slate gables, dormers, and diamond brickwork. |
| Bear's Den, low pavilion | False: it is inside 5-story Zetcher House (former South 40 House). |
| Brookings tower height | Measured: the turrets are about 2.2× the wing eave. |
| Brookings turret battlements | Verified: crenellated octagonal turrets. |
| Graham Chapel height | Measured: towers about 1.2× the gable apex. The gable is low and battlemented. |
| Moonrise story count | About 7–8 stories, seen in the official photo. |
| Pageant gabled frontage and clay tile | Not supported: the official photo ([moonrisehotel.com](https://moonrisehotel.com/wp-content/uploads/2025/04/Exterior-Pageant-768x512.jpg)) shows a flat-topped 3-story brick block with a big round-arched central parapet, a vertical "PAGEANT" blade and a neon marquee. |
| Trolley livery | Verified: car 001 is red and cream, car 002 is blue and cream. It uses a pantograph, not a pole. |
| SLAM arched window | Verified: a thermal window in the pediment attic. |
| Apotheosis horse pose | Verified: walking, with a foreleg raised. The sword is held vertically, hilt up. |
| Pavilion tower height | Measured: about 2× the arcade eave. |
| Planetarium | Not checked (it is not drawn). Still UNVERIFIED. |
| Met Square crown | Verified: a short copper hip with corner peaks and a flat top, not a pointed stepped pyramid. |
| Eagleton domed top | Verified: a shallow gray dome on a colonnaded drum. The tower is pale cream. |
| Busch red brick | Verified. |
| Old Courthouse portico and columns, wall color | Verified: a hexastyle portico and white walls. |
| Union Station tower details | Verified: corner pinnacles, a steep tile pyramid and a spire. The tower is at the west end. |
