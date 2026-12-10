# SnakeKit / 뱀 탐험대

Child-focused Korean offline illustrated snake encyclopedia. Version 1.1: 24 living taxa, original stylized color/pattern illustrations (not accurate identification artwork or real photos), searchable Korean/English/scientific names, habitat and family-group filters, local favorites, fact quizzes and safety education. No ads, network permission, analytics, account, external links or child data collection. Local favorites are stored only in WebView localStorage. Group filters are educational groupings rather than full phylogenetic taxonomy. Korean common names may vary; scientific names are included. Source URLs are displayed as text in detail view for adult reference. Source facts paraphrased, no source photos copied. Real photo licensing, content expansion, accessibility and real-device checks remain pending. Not a field identification or handling guide.

## 1.1 exploration update

Name-ranked search fixes the first CI failure. Adds four sand boas, four other living taxa, six tail feature cards, six morph concept illustrations, two extinct snakes and length comparisons. King cobra entry refers to the traditionally broad species complex. Fossil lengths are estimates; arbitrary comparator examples are labeled. No real photos yet; illustrations remain simplified. Source references are provided for adult verification. No ads or network. Device validation pending.

## 1.2

100 living taxa: 24 detailed entries and 76 basic taxonomic entries checked against Reptile Database genus lists (Eryx, Acanthophis, Crotalus, Hydrophis). Basic entries deliberately omit unverified species-specific distribution and morphology; Korean labels may be descriptive or scientific epithets. Quiz uses 24 detailed entries only. Collection and favorites stored locally. Eight-entry favorite-snake tournament. Native Korean offline TTS only, if installed; no network voices. Actual speech and UI require device testing. Photos optional via separately verified build pipeline; ordinary APK contains no photo files until a verified pack is supplied.

## 1.3

Adds level badges based on unique quiz discoveries, six curated photo candidates, four tail movement concept animations, explicitly synthetic warning-sound demonstrations, three source-backed living-species length examples and two dated conservation entries. Reduced-motion preference is honored; sound is user initiated, short, low volume and stops on navigation. Photo and extended catalog builds verify external data; ordinary 100-entry APK remains independent of external data fetches. Device/UI testing still required.

The extended photo workflow generates 400 additional basic entries at build time using GBIF Backbone Taxonomy (CC BY 4.0, https://doi.org/10.15468/39omei). Only accepted species of selected snake genera are included, exact scientific name duplicates excluded. Newly imported entries do not claim venom, appearance, distribution or conservation details. The generated dataset can change with upstream taxonomy; the workflow fails rather than padding if fewer than 400 valid entries are available. Standard APK is the 100-entry edition. Extended photo APK is a separately labeled artifact. The photo pipeline checks license, timestamp, file type, size and integrity before packaging. No device internet required.

## 1.3 build correction

The initial GBIF match returned no qualifying genera. The importer now uses an explicit backbone checklist search, exact accepted genus name, expected snake family, Animalia/Chordata, and numeric key, with diagnostic logging. Species still require accepted names in the same backbone and matching family and genus. The photo workflow independently builds base and extended editions so a catalog failure cannot cancel the 100-entry photo APK. All six configured photos must pass verification; no silent substitution.

## 1.4 Snake Maker

Separate fictional snake creator, with live procedural SVG illustration, length/girth, four head shapes, six tails, six patterns, four backgrounds, body/pattern/eye colors, six morph-inspired presets, optional tail movement respecting reduced-motion preference, and 30 locally saved designs. Create/edit/delete (confirmation on delete), validated configuration, no account, sharing, external requests, or actual species claims. Existing 100/500 catalog and six-photo pipelines unchanged. Name is entered locally and is not transmitted. Test coverage includes normalization, invalid options, lengths, storage round-trip, edits, duplicates and capacity. Actual rendering, animation and local retention require device validation.

## 1.5 imaginary snake playground

Select any locally saved fictional snake or the built-in design, explore land or water using touch or direction buttons, adjust simulated speed, pause and reset. Canvas renders the selected colors, head, tail, pattern, length and thickness with a bounded trail animation. No real animal behavior, speed or swimming claim; this is an explicitly fictional toy. Stops animation when navigating away or hiding the app, never auto-resumes after hiding. No network or new permissions. Regression tests for deterministic movement, bounds, time step, speed, terrain and trail. On-device usability still requires validation.

## 1.6 fictional hunting playground

Existing saved snake designs, land/water, speed, touch and directional controls remain. Adds manual and automatic hunting, five fictional food types, tap or random hiding, proximity discovery, bounded patrol, capture animation, session count, fullness and rest. No actual animal care claims, permissions, network or changes to saved designs. Device and CI verification required.

## 1.7 chase challenge

Revealed prey move and flee at different speeds, frog hops, manual timed strike and automatic pursuit, non-graphic lunge and score effects, combo and five-prey missions, three difficulty levels. Existing offline designs and catalog remain. Device checks pending.

## 1.8 expanded licensed photo collection

Attempts every catalog taxon by scientific name. Preserves six pinned Commons files. Adds exact-species research-grade iNaturalist photos from its open-data host, with a conservative exact-category/title Commons fallback. Only CC0/CC BY/CC BY-SA JPEG files with attribution; no guessed or other-species substitutions. Files and coverage manifest stay in APK assets; no runtime network. Counts and missing IDs reported; owner-approved installable preview requires at least 249/500 (or 50/100 for the base edition); all missing photos remain explicitly marked. GBIF human-observation records provide an additional exact-species licensed-photo fallback. Full coverage is still a target, not a claim. Automatic checks do not guarantee every photograph is visually suitable or correctly identified; adult visual review remains required. No changes to stored designs.

## 1.9 anatomy lab

Offline educational procedural 3D geometry projected onto Canvas, four generalized snake models (cobra, python, rattlesnake, sea snake), six views (skin, muscle, skeleton, organs, teeth/venom glands, translucent overview), drag/pinch and sliders, selectable hotspots, jaw and swallowing-path animations. Simplified illustrative proportions and rib counts are not species-specific anatomical measurements. No blood, dissection instructions, new permissions, dependencies, storage changes or external assets. Reduced motion supported; animation stops on leaving or hiding. CI and device visual checks pending. Existing catalog and playground retained.

## 1.9.1 cleaner anatomy view

Numbered anatomy overlays are hidden by default on opening the lab. An accessible checkbox switch enables or disables them; named part controls always work. No invisible touch targets when disabled. No change to anatomy data, photo catalog, permissions, or signing. Device visual validation pending.

## 2.0 face studio

Home and maker entry, four fictional face presets, configurable outline, pupils, nose, horns, mouth, teeth, tongue, hood, scales and colors. Touch drawing with symmetric strokes, brush width/color, ink-only eraser, undo and confirmed clear. Bounded vector strokes (40 x 100 points per face), validated colors and options, saved as optional field in existing maker record; old records unchanged. Maker and playground share a locally rasterized face, cached per selection for gameplay. No network, dependencies, external image data, permissions or signing changes. CI and physical touch/visual testing pending.

## 2.0 single download edition

Owner requested removal of the separate 100-species edition. The photo workflow now always expands the 100-entry seed to 500 unique species, fetches verified photos, tests and uploads one extended APK. Photo collection rejects other catalog sizes and retains the 249 verified-photo minimum. The generic Android workflow delegates SnakeKit entirely to its 500-species workflow and does not assemble a seed APK/AAB. The unchanged Factory required checks still build and validate every app: the build CLI first prepares SnakeKit's 500-species catalog, so even its internal build is 500 species. Gradle preBuild rejects any catalog other than 500 unique species. The source seed remains for deterministic unit tests only; historical artifacts are not deleted. The sole download artifact is snakekit-500-OFFLINE-PHOTO-APK. No release/signing changes. Actual photo counts depend on upstream availability.


## Persistent offline photo assets

The `snakekit-photo-assets` branch is the durable store; its `snakekit-photo-store/` directory contains the catalog, photo metadata, JPEG files and coverage report. Initial migration restores the previously distributed 279-photo APK from run 48214948026 before any additional collection. The collection workflow imports the recovered snapshot, commits it first, then searches only missing species. Existing IDs/photos are not replaced; license, attribution, scientific name, hash and source uniqueness are validated. The APK workflow reads the stored catalog and images without contacting photo providers. During initial migration only, a missing snapshot can be reconstructed from that same pinned APK; if neither is available, the build fails rather than silently collecting again. Collection can run separately from Actions; a successful collection on main triggers an APK build. The existing 249-photo preview floor is unchanged, and 500/500 remains the completeness target. Actual Android display and full coverage still require verification.
