// Recipe database.
// Add recipes with the in-app Recipe Builder (copy the JSON it produces) or ask Claude Code to add one.
// Keep the file as `const RECIPES_META = {...}; const RECIPES_DB = [...]` (parsed as JSON by tools).
// Last updated: 2026-12-19

const RECIPES_META = {
  "lastUpdated": "2026-12-19",
  "count": 10
};

const RECIPES_DB = [
  {
    "id": "lentil-vegetable-soup",
    "name": "Lentil Vegetable Soup",
    "servings": 6,
    "prepTime": "15 min",
    "cookTime": "35 min",
    "tags": [
      "soup",
      "high-protein",
      "meal-prep"
    ],
    "ingredients": [
      {
        "name": "Brown lentils (dry)",
        "amount": "1 cup",
        "foodId": "lentils-boiled",
        "oxalateMg": 4,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Carrots, diced",
        "amount": "2 medium",
        "foodId": null,
        "oxalateMg": 4,
        "oxalateSource": "estimated"
      },
      {
        "name": "Broccoli florets",
        "amount": "2 cups",
        "foodId": "broccoli",
        "oxalateMg": 4,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Onion, diced",
        "amount": "1 medium",
        "foodId": null,
        "oxalateMg": 3,
        "oxalateSource": "estimated"
      },
      {
        "name": "Garlic, minced",
        "amount": "4 cloves",
        "foodId": null,
        "oxalateMg": 0.5,
        "oxalateSource": "estimated"
      },
      {
        "name": "Vegetable broth",
        "amount": "6 cups",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Olive oil",
        "amount": "2 tbsp",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Cumin",
        "amount": "1 tsp",
        "foodId": null,
        "oxalateMg": 0.5,
        "oxalateSource": "estimated"
      },
      {
        "name": "Salt and pepper",
        "amount": "to taste",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      }
    ],
    "instructions": [
      "Heat olive oil in a large pot over medium heat. Sauté onion until softened, about 4 minutes.",
      "Add garlic and cumin, cook for 30 seconds until fragrant.",
      "Add lentils, carrots, and vegetable broth. Bring to a boil, then reduce to a simmer.",
      "Cook for 20 minutes until lentils are nearly tender.",
      "Add broccoli florets and cook for another 8–10 minutes until everything is tender.",
      "Season with salt and pepper. Serve hot."
    ],
    "nutrition": {
      "calories": 245,
      "protein": 15,
      "fat": 5,
      "carbs": 38,
      "fiber": 12,
      "calcium": 62
    },
    "totalOxalateMg": 16,
    "oxalatePerServing": 2.7,
    "riskLevel": "LOW",
    "oxalateNotes": [
      "Very low oxalate per serving.",
      "Largest source: lentils. They’re well within a safe range when spread across 6 servings.",
      "Boiling lentils reduces oxalate further."
    ],
    "source": "original",
    "sourceUrl": null,
    "dateAdded": "2026-04-01"
  },
  {
    "id": "chickpea-kale-stir-fry",
    "name": "Chickpea & Kale Stir-Fry",
    "servings": 4,
    "prepTime": "10 min",
    "cookTime": "15 min",
    "tags": [
      "quick",
      "high-protein",
      "high-calcium"
    ],
    "ingredients": [
      {
        "name": "Chickpeas (cooked or canned, drained)",
        "amount": "1.5 cups",
        "foodId": "chickpeas",
        "oxalateMg": 9,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Kale, chopped",
        "amount": "4 cups",
        "foodId": "kale",
        "oxalateMg": 4,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Red bell pepper, sliced",
        "amount": "1 large",
        "foodId": null,
        "oxalateMg": 2,
        "oxalateSource": "estimated"
      },
      {
        "name": "Garlic, minced",
        "amount": "3 cloves",
        "foodId": null,
        "oxalateMg": 0.4,
        "oxalateSource": "estimated"
      },
      {
        "name": "Soy sauce (low sodium)",
        "amount": "2 tbsp",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Sesame oil",
        "amount": "1 tbsp",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Rice vinegar",
        "amount": "1 tbsp",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Red pepper flakes",
        "amount": "pinch",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      }
    ],
    "instructions": [
      "Heat sesame oil in a large skillet or wok over medium-high heat.",
      "Add chickpeas and cook for 3–4 minutes until they start to crisp slightly.",
      "Add bell pepper and garlic, stir-fry for 2 minutes.",
      "Add kale in batches, stirring until wilted, about 3–4 minutes.",
      "Drizzle with soy sauce and rice vinegar, toss to coat.",
      "Sprinkle with red pepper flakes and serve over rice."
    ],
    "nutrition": {
      "calories": 210,
      "protein": 11,
      "fat": 6,
      "carbs": 30,
      "fiber": 8,
      "calcium": 115
    },
    "totalOxalateMg": 15.4,
    "oxalatePerServing": 3.9,
    "riskLevel": "LOW",
    "oxalateNotes": [
      "Low oxalate, with excellent calcium from kale (41% absorption).",
      "Chickpeas are one of the safest legume options at 6 mg per cup cooked."
    ],
    "source": "original",
    "sourceUrl": null,
    "dateAdded": "2026-04-01"
  },
  {
    "id": "tofu-bok-choy-rice-bowl",
    "name": "Tofu & Bok Choy Rice Bowl",
    "servings": 4,
    "prepTime": "15 min",
    "cookTime": "20 min",
    "tags": [
      "bowl",
      "high-calcium",
      "high-protein"
    ],
    "ingredients": [
      {
        "name": "Calcium-set firm tofu, cubed",
        "amount": "14 oz block",
        "foodId": "soft-tofu-calcium-set",
        "oxalateMg": 21,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Bok choy, chopped",
        "amount": "4 cups",
        "foodId": "bok-choy",
        "oxalateMg": 2,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "White rice (cooked)",
        "amount": "3 cups",
        "foodId": "white-rice-long-grain",
        "oxalateMg": 3,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Soy sauce",
        "amount": "3 tbsp",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Sesame oil",
        "amount": "1 tbsp",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Rice vinegar",
        "amount": "1 tbsp",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Fresh ginger, grated",
        "amount": "1 tbsp",
        "foodId": null,
        "oxalateMg": 1,
        "oxalateSource": "estimated"
      },
      {
        "name": "Garlic, minced",
        "amount": "2 cloves",
        "foodId": null,
        "oxalateMg": 0.3,
        "oxalateSource": "estimated"
      },
      {
        "name": "Sesame seeds",
        "amount": "1 tbsp",
        "foodId": null,
        "oxalateMg": 1,
        "oxalateSource": "estimated"
      }
    ],
    "instructions": [
      "Press tofu for 10 minutes, then cut into 1-inch cubes.",
      "Heat sesame oil in a large skillet over medium-high heat. Add tofu and cook 3–4 minutes per side until golden.",
      "Remove tofu and set aside. In the same pan, add garlic and ginger, cook 30 seconds.",
      "Add bok choy and stir-fry for 2–3 minutes until stems are tender-crisp.",
      "Mix soy sauce and rice vinegar, pour over bok choy.",
      "Serve tofu and bok choy over rice. Sprinkle with sesame seeds."
    ],
    "nutrition": {
      "calories": 340,
      "protein": 18,
      "fat": 12,
      "carbs": 42,
      "fiber": 3,
      "calcium": 320
    },
    "totalOxalateMg": 28.3,
    "oxalatePerServing": 7.1,
    "riskLevel": "LOW",
    "oxalateNotes": [
      "Moderate total oxalate, but safe per serving.",
      "Largest source: tofu. Calcium-set tofu also provides excellent calcium, which binds oxalate in the gut.",
      "Bok choy adds another 85 mg of absorbable calcium per cup.",
      "This is an ideal calcium-with-meals bowl."
    ],
    "source": "original",
    "sourceUrl": null,
    "dateAdded": "2026-04-01"
  },
  {
    "id": "silken-tofu-lemon-juice",
    "name": "Silken Tofu with Lemon Juice (Steamed)",
    "servings": 5,
    "prepTime": "12 hours (soak)",
    "cookTime": "35 min",
    "tags": [
      "tofu-making",
      "from-scratch",
      "high-protein",
      "basics"
    ],
    "ingredients": [
      {
        "name": "Dried soybeans",
        "amount": "1¼ cups (225g)",
        "foodId": null,
        "oxalateMg": 60,
        "oxalateSource": "estimated"
      },
      {
        "name": "Water (for blending)",
        "amount": "5 cups (1200ml)",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Lemon juice",
        "amount": "1 tbsp + 2 tsp (25ml)",
        "foodId": null,
        "oxalateMg": 0.5,
        "oxalateSource": "estimated"
      }
    ],
    "instructions": [
      "Soak dried soybeans in the fridge for about 12 hours until fully hydrated (beans will triple in size). Drain and discard soaking water.",
      "Blend soaked beans with 5 cups fresh water until well pureed — about 25 seconds in a high-speed blender, or 1–1.5 minutes in a conventional blender.",
      "Strain through a nut milk bag or cheesecloth into a large pot, squeezing the pulp (okara) until very dry. Save okara for other recipes if desired.",
      "Bring soy milk to a boil over high heat, stirring regularly to prevent scorching. Reduce to a simmer and cook for 10 minutes. You should have about 5 cups of soy milk.",
      "Let soy milk cool to room temperature (use an ice bath to speed this up). Strain once more to remove any bits of skin (yuba).",
      "Ready your steamer — get water boiling, then reduce to medium-high for steady steam.",
      "Measure 1 tsp lemon juice per cup of soy milk into heat-proof containers. Pour soy milk directly into containers over the lemon juice. The milk will start to curdle immediately.",
      "Steam containers for 10 minutes. Remove from heat and let rest for 10 minutes to firm up.",
      "Serve hot, or let cool and refrigerate for up to 3 days."
    ],
    "nutrition": {
      "calories": 60,
      "protein": 6,
      "fat": 3,
      "carbs": 3,
      "fiber": 2,
      "calcium": 25
    },
    "totalOxalateMg": 60,
    "oxalatePerServing": 12,
    "riskLevel": "MODERATE",
    "oxalateNotes": [
      "Moderate oxalate from soybeans.",
      "About 40–60% of soybean oxalate transfers to the milk. The rest stays in the okara pulp.",
      "Calcium: minimal, since lemon juice doesn’t add any. Pair this tofu with a calcium-rich side to bind oxalate in the gut.",
      "Texture: tofu made with lemon juice is more curdled and chunky than the gypsum versions."
    ],
    "source": "Mary's Test Kitchen",
    "sourceUrl": "https://www.marystestkitchen.com/diy-silken-tofu-soy-beans-lemon-juice/",
    "dateAdded": "2026-04-03"
  },
  {
    "id": "silken-tofu-gypsum-firm",
    "name": "Firm Silken Tofu with Gypsum (Steamed)",
    "servings": 5,
    "prepTime": "12 hours (soak)",
    "cookTime": "40 min",
    "tags": [
      "tofu-making",
      "from-scratch",
      "high-protein",
      "high-calcium",
      "basics"
    ],
    "ingredients": [
      {
        "name": "Dried soybeans",
        "amount": "1¼ cups (225g)",
        "foodId": null,
        "oxalateMg": 60,
        "oxalateSource": "estimated"
      },
      {
        "name": "Water (for blending)",
        "amount": "5 cups (1200ml)",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Food-grade gypsum (calcium sulfate)",
        "amount": "1¼ tsp, firmly packed",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      }
    ],
    "instructions": [
      "Soak dried soybeans in the fridge for about 12 hours until fully hydrated (beans will triple in size). Drain and discard soaking water.",
      "Blend soaked beans with 5 cups (1200ml) fresh water until very smooth — 25–30 seconds in a high-speed blender, or 1–2 minutes in a conventional blender.",
      "Strain through a nut milk bag into a large pot, squeezing the pulp (okara) until very dry.",
      "Heat soy milk over medium heat, stirring constantly and scraping the bottom to prevent scorching. Bring to a gentle simmer and cook for 15–20 minutes. Stir any yuba (skin) back into the milk.",
      "Strain once more to remove any bits. Adjust final volume back to 1200ml with hot water if needed.",
      "Cool soy milk to room temperature or colder (ice bath speeds this up).",
      "Dissolve 1¼ tsp firmly packed gypsum in 1–2 tbsp water. Stir dissolved gypsum directly into the cooled soy milk. (Ratio: ¼ tsp packed gypsum per cup of soy milk.)",
      "Pour mixture into heat-proof containers. Place in steamer over boiling water.",
      "Steam for 15 minutes, covered. Remove and let cool slightly before serving or refrigerating.",
      "Keeps in the fridge for up to 3 days. Will weep slightly and firm up more as it sits."
    ],
    "nutrition": {
      "calories": 60,
      "protein": 6,
      "fat": 3,
      "carbs": 3,
      "fiber": 2,
      "calcium": 280
    },
    "totalOxalateMg": 60,
    "oxalatePerServing": 12,
    "riskLevel": "MODERATE",
    "oxalateNotes": [
      "Moderate oxalate from soybeans.",
      "Calcium: gypsum (calcium sulfate) adds ~280 mg per serving. That’s excellent for stone formers, since calcium binds oxalate in the gut.",
      "The calcium-to-oxalate ratio makes this a much better choice than the lemon juice version for kidney stone prevention.",
      "Texture: gypsum produces a smoother, more cohesive tofu than lemon juice.",
      "Source: adapted from Mary’s Test Kitchen GDL recipe. Gypsum replaces GDL as the coagulant.",
      "Method: steaming is recommended for gypsum. Pour-over is unreliable with gypsum at home."
    ],
    "source": "Mary's Test Kitchen (adapted: gypsum replaces GDL)",
    "sourceUrl": "https://www.marystestkitchen.com/how-to-make-silken-tofu-easier-firmer-with-gdl-pour-over-vs-steaming-methods/",
    "dateAdded": "2026-04-03"
  },
  {
    "id": "silken-tofu-gypsum-soft",
    "name": "Soft Silken Tofu with Gypsum (Dessert-Style)",
    "servings": 5,
    "prepTime": "12 hours (soak)",
    "cookTime": "40 min",
    "tags": [
      "tofu-making",
      "from-scratch",
      "high-calcium",
      "dessert",
      "basics"
    ],
    "ingredients": [
      {
        "name": "Dried soybeans",
        "amount": "¾ cup (130g)",
        "foodId": null,
        "oxalateMg": 35,
        "oxalateSource": "estimated"
      },
      {
        "name": "Water (for blending)",
        "amount": "5 cups (1200ml)",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Food-grade gypsum (calcium sulfate)",
        "amount": "1¼ tsp, firmly packed",
        "foodId": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      }
    ],
    "instructions": [
      "Soak dried soybeans in the fridge for about 12 hours until fully hydrated. Drain and discard soaking water.",
      "Blend soaked beans with 5 cups (1200ml) fresh water until very smooth — 25–30 seconds in a high-speed blender, or 1–2 minutes in a conventional blender.",
      "Strain through a nut milk bag into a large pot, squeezing the pulp (okara) until very dry.",
      "Heat soy milk over medium heat, stirring constantly and scraping the bottom. Bring to a gentle simmer and cook for 15–20 minutes. Stir any yuba back in.",
      "Strain once more. Adjust final volume to 1200ml with hot water if needed.",
      "Cool soy milk to room temperature or colder.",
      "Dissolve 1¼ tsp firmly packed gypsum in 1–2 tbsp water. Stir dissolved gypsum directly into the cooled soy milk.",
      "Pour into heat-proof containers. Steam over boiling water for 15 minutes, covered.",
      "Remove and cool slightly. This version is jiggly and delicate — handle gently.",
      "Serve as dessert tofu (doufu fa) with ginger brown sugar syrup, condensed milk, or simple syrup. Keeps in the fridge for up to 3 days."
    ],
    "nutrition": {
      "calories": 35,
      "protein": 3.5,
      "fat": 1.7,
      "carbs": 1.7,
      "fiber": 1,
      "calcium": 280
    },
    "totalOxalateMg": 35,
    "oxalatePerServing": 7,
    "riskLevel": "LOW",
    "oxalateNotes": [
      "Lower oxalate than the firm version, because it uses fewer soybeans (130g vs 225g).",
      "Calcium: still the full benefit from the gypsum coagulant (~280 mg/serving).",
      "Texture: this thin soy milk version produces a jiggly, delicate tofu, ideal for Chinese-style desserts (doufu fa). It weeps more than the firm version.",
      "Source: adapted from Mary’s Test Kitchen GDL recipe. Gypsum replaces GDL, and the steaming method is used (recommended for gypsum reliability)."
    ],
    "source": "Mary's Test Kitchen (adapted: gypsum replaces GDL)",
    "sourceUrl": "https://www.marystestkitchen.com/how-to-make-silken-tofu-easier-firmer-with-gdl-pour-over-vs-steaming-methods/",
    "dateAdded": "2026-04-03"
  },
  {
    "id": "medium-tofu-pressed-gypsum",
    "name": "Medium Tofu, Pot-Curdled and Pressed (Gypsum)",
    "servings": 4,
    "prepTime": "12 hours (soak)",
    "cookTime": "45 min + 15 min press",
    "tags": [
      "tofu-making",
      "from-scratch",
      "high-protein",
      "high-calcium",
      "basics"
    ],
    "ingredients": [
      {
        "name": "Dried soybeans",
        "amount": "6 oz (170 g), a scant 1 cup",
        "qty": 170,
        "unit": "g",
        "foodId": null,
        "harvardId": null,
        "grams": 170,
        "oxalateMg": 45,
        "oxalateSource": "estimated"
      },
      {
        "name": "Water (for the soy milk)",
        "amount": "8 cups (2 L)",
        "qty": 8,
        "unit": "cup",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Food-grade gypsum (calcium sulfate)",
        "amount": "1½ tsp, packed",
        "qty": 1.5,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Water (for the coagulant)",
        "amount": "½ cup (120 ml)",
        "qty": 0.5,
        "unit": "cup",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Or, in place of gypsum: food-grade calcium chloride",
        "amount": "1¼ tsp",
        "qty": 1.25,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      }
    ],
    "notes": [
      "This is the classic block method. You curdle hot soy milk in the pot, then press the curds. The texture is even. Makes one block of about 1 lb (450 g).",
      "Gypsum and calcium sulfate are the same coagulant. Tofu made with it is the tofu sold as calcium-set. Buy food grade, labelled calcium sulfate dihydrate. Plaster of Paris is a different form, so skip it.",
      "Calcium chloride is a different calcium coagulant. It dissolves fully and acts faster than gypsum, more like nigari, and it can leave a slightly bitter taste. Gypsum is the easier one to control and tastes cleaner. Andrea Nguyen's recipe doesn't cover calcium chloride. The 1¼ tsp amount is from The Book of Tofu, for the milk from 1 cup of soybeans, as quoted by a secondary source. Treat it as a starting point.",
      "Both coagulants add calcium to the tofu."
    ],
    "instructions": [
      "Soak the soybeans in plenty of water for 8 to 12 hours, until they triple in size. Drain and rinse. Discard the soaking water.",
      "Blend the beans with 8 cups (2 L) of fresh water until very smooth. Work in batches.",
      "Strain through a nut milk bag or muslin into a large pot. Squeeze the pulp (okara) until it's dry.",
      "Bring the milk to a boil over medium-high heat. Stir often and scrape the bottom so it doesn't scorch. Watch for foam. Lower the heat and simmer for 10 minutes. Skim off any foam and skin.",
      "Turn off the heat and wait 2 to 3 minutes. Stir the gypsum into ½ cup (120 ml) of water. Gypsum settles fast, so stir it again right before each addition.",
      "Stir the milk back and forth 6 to 8 times. While it's moving, pour in one third of the gypsum mixture. Stir a few more times, then hold the spatula upright in the centre until the milk stops moving. Lift it out.",
      "Sprinkle another third of the gypsum mixture over the surface. Cover the pot and wait 3 minutes.",
      "Sprinkle on the last third. Stir only the top layer gently for about 20 seconds. Cover and wait 6 minutes. With calcium chloride, wait 3 minutes.",
      "Check the pot. You want white curds in pale yellow whey. If the liquid is still milky, stir gently, cover, and wait a few more minutes.",
      "Line a tofu mold or a small colander with damp muslin and set it over a tray or in the sink. Ladle off as much whey as you can. Then ladle the curds into the mold gently. Fold the cloth over the top and add the lid or a small plate.",
      "Press. For medium tofu, use 1 lb (450 g) for 15 minutes. For medium-firm, use 1½ to 2 lb (700 to 900 g) for 15 minutes. Halfway through, check that the weight sits evenly.",
      "Lower the mold into cold water for about 5 minutes to firm up the block. Unwrap it and lift it out.",
      "Eat it once it's cool. To store, cover with water in an airtight container and refrigerate for up to a week. Change the water every other day."
    ],
    "nutrition": {
      "calories": 86,
      "protein": 9,
      "fat": 5.4,
      "carbs": 2,
      "fiber": 0.3,
      "calcium": 300
    },
    "nutritionSource": "estimated",
    "totalOxalateMg": 45,
    "oxalatePerServing": 11.3,
    "riskLevel": "MODERATE",
    "oxalateNotes": [
      "Estimate. Nobody has measured homemade tofu made this way.",
      "Basis: the 45 mg total is on the same basis as this site’s steamed tofu recipes, about 0.27 mg per gram of dried soybeans.",
      "Cross-check: the Harvard 2023 table has soft tofu at 10.6 mg per 3.5 oz (measured), which works out to about 48 mg for a 450 g block. OHF has tofu lower, at 8 mg per ½ cup.",
      "Calcium: gypsum adds calcium, and calcium eaten in the same meal binds oxalate in the gut.",
      "Nutrition: approximate, from USDA values for regular tofu made with calcium sulfate. Calcium varies with how much gypsum stays in the curd."
    ],
    "source": "Adapted from Andrea Nguyen (Asian Tofu)",
    "sourceUrl": "https://www.foodrepublic.com/2018/03/16/homemade-tofu/",
    "dateAdded": "2026-12-19"
  },
  {
    "id": "medium-tofu-steamed-pressed-gypsum",
    "name": "Medium Tofu, Steam-Set Then Pressed (Gypsum)",
    "servings": 4,
    "prepTime": "12 hours (soak)",
    "cookTime": "50 min + 20 to 30 min press",
    "tags": [
      "tofu-making",
      "from-scratch",
      "high-protein",
      "high-calcium",
      "basics"
    ],
    "ingredients": [
      {
        "name": "Dried soybeans",
        "amount": "1¼ cups (225 g)",
        "qty": 225,
        "unit": "g",
        "foodId": null,
        "harvardId": null,
        "grams": 225,
        "oxalateMg": 60,
        "oxalateSource": "estimated"
      },
      {
        "name": "Water (for the soy milk)",
        "amount": "5 cups (1200 ml)",
        "qty": 5,
        "unit": "cup",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Food-grade gypsum (calcium sulfate)",
        "amount": "1¼ tsp, firmly packed",
        "qty": 1.25,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      }
    ],
    "notes": [
      "This version starts as the Firm Silken Tofu with Gypsum (Steamed) recipe on this site. You then break up the hot tofu and press it. The block is softer and less even than pot-curdled tofu. Makes roughly 14 oz (400 g). The yield is an estimate.",
      "This is an experiment that joins two published methods. No source has it as one tested recipe. The steamed set is from Mary's Test Kitchen. The break-and-press step is from Preserved in Oakland, adapted from Hodo Soy Foods, where hot milk is poured onto gypsum and isn't steamed. Mary's Test Kitchen advises against pressing silken tofu, because a steamed gel holds its water tightly and less whey drains out. The press weights and times here are starting points.",
      "Gypsum and calcium sulfate are the same coagulant. Buy food grade, labelled calcium sulfate dihydrate.",
      "Use gypsum for this version. It acts slowly, so the milk sets as one piece in the steamer. Calcium chloride acts faster and is harder to control, and no source used here has a tested amount for a steamed set. To try calcium chloride, use the pot-curdled recipe."
    ],
    "instructions": [
      "Soak the soybeans in the fridge for about 12 hours, until they triple in size. Drain and rinse. Discard the soaking water.",
      "Blend the beans with 5 cups (1200 ml) of fresh water until very smooth.",
      "Strain through a nut milk bag into a large pot. Squeeze the pulp (okara) until it's dry.",
      "Bring the milk to a boil, stirring often and scraping the bottom so it doesn't scorch. Simmer for 10 to 20 minutes.",
      "Cool the milk to room temperature. An ice bath speeds this up. Hot milk curdles as soon as gypsum goes in.",
      "Put the gypsum in a wide, shallow, heat-proof dish. Ceramic is safer than glass. Stir in a little of the milk until the gypsum dissolves, then stir in the rest. A shallow layer sets faster and is easier to break up.",
      "Steam, covered, over medium-high heat until the tofu sets. Allow about 15 minutes, or about 8 minutes for each inch (2.5 cm) of depth. It's ready when it jiggles like custard and no liquid milk is left in the centre.",
      "While the tofu is hot, break it into large spoonfuls with a spoon. Let it sit for 5 minutes so the whey starts to separate.",
      "Line a tofu mold or a small colander with damp muslin and set it over a tray or in the sink. Lift the curds in with a slotted spoon. Fold the cloth over the top and add the lid or a small plate.",
      "Press with 2 lb (900 g) for 20 minutes, then check the block. For a firmer block, go up to 3 lb (1.4 kg) and press for 10 more minutes. Preserved uses 3 to 5 lb for about 20 minutes on pour-set tofu.",
      "Lower the block into cold water and leave it for about an hour to firm up.",
      "Store covered with water in the fridge. Change the water daily and use the tofu within 3 days."
    ],
    "nutrition": {
      "calories": 76,
      "protein": 8,
      "fat": 4.8,
      "carbs": 1.9,
      "fiber": 0.3,
      "calcium": 300
    },
    "nutritionSource": "estimated",
    "totalOxalateMg": 60,
    "oxalatePerServing": 15,
    "riskLevel": "MODERATE",
    "oxalateNotes": [
      "Estimate. Nobody has measured homemade tofu made this way.",
      "Basis: the 60 mg total matches this site’s steamed firm silken recipe, which uses the same beans. No oxalate is subtracted for the whey that drains off.",
      "Cross-check: the Harvard 2023 table has soft tofu at 10.6 mg per 3.5 oz (measured), which works out to about 42 mg for a 400 g block. OHF has tofu lower, at 8 mg per ½ cup.",
      "Calcium: gypsum adds calcium, and calcium eaten in the same meal binds oxalate in the gut.",
      "Nutrition: approximate, from USDA values for regular tofu made with calcium sulfate."
    ],
    "source": "Adapted from Mary's Test Kitchen and Preserved (Hodo Soy Foods)",
    "sourceUrl": "https://www.marystestkitchen.com/diy-silken-tofu-soy-beans-lemon-juice/",
    "dateAdded": "2026-12-19"
  },
  {
    "id": "tofu-lentil-meatballs-pineapple-chili",
    "name": "Slow-Cooker Tofu-Lentil Meatballs with Pineapple-Chili Glaze",
    "servings": 7,
    "prepTime": "40 min, plus freezing the tofu",
    "cookTime": "1 hr",
    "tags": [
      "appetizer",
      "oil-free",
      "slow-cooker",
      "high-protein",
      "holiday"
    ],
    "ingredients": [
      {
        "name": "Medium-firm calcium-set tofu (frozen, thawed, squeezed, crumbled)",
        "amount": "350 g (12 oz)",
        "qty": 350,
        "unit": "g",
        "foodId": "soft-tofu-calcium-set",
        "harvardId": null,
        "grams": 350,
        "oxalateMg": 37.1,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Brown or green lentils (cooked, drained)",
        "amount": "1 cup",
        "qty": 1,
        "unit": "cup",
        "foodId": "lentils-boiled",
        "harvardId": null,
        "grams": 198,
        "oxalateMg": 4.8,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Ground flaxseed (stirred into 5 tbsp water)",
        "amount": "2 tbsp",
        "qty": 2,
        "unit": "tbsp",
        "foodId": "flaxseeds",
        "harvardId": null,
        "grams": 14,
        "oxalateMg": 0.4,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Small onion, finely minced",
        "amount": "1",
        "qty": 1,
        "unit": "each",
        "foodId": null,
        "harvardId": "h409",
        "grams": null,
        "oxalateMg": 2.1,
        "oxalateSource": "HARVARD"
      },
      {
        "name": "Garlic cloves, finely minced",
        "amount": "6",
        "qty": 6,
        "unit": "serving",
        "foodId": "garlic-raw",
        "harvardId": null,
        "grams": 18,
        "oxalateMg": 1.8,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Chili powder",
        "amount": "1 tsp",
        "qty": 1,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 8,
        "oxalateSource": "manual"
      },
      {
        "name": "White pepper",
        "amount": "½ tsp",
        "qty": 0.5,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0.5,
        "oxalateSource": "manual"
      },
      {
        "name": "Dried ground sage",
        "amount": "1 tsp",
        "qty": 1,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 4,
        "oxalateSource": "manual"
      },
      {
        "name": "Dried thyme",
        "amount": "1 tsp",
        "qty": 1,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 3,
        "oxalateSource": "manual"
      },
      {
        "name": "Cayenne (optional)",
        "amount": "¼ tsp",
        "qty": 0.25,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 1.5,
        "oxalateSource": "manual"
      },
      {
        "name": "Fresh rosemary, minced",
        "amount": "2 tbsp",
        "qty": 2,
        "unit": "tbsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 8,
        "oxalateSource": "manual"
      },
      {
        "name": "Soy sauce",
        "amount": "2 tbsp",
        "qty": 2,
        "unit": "tbsp",
        "foodId": "soy-sauce",
        "harvardId": null,
        "grams": 32,
        "oxalateMg": 5.8,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Bouillon powder (no published oxalate value)",
        "amount": "2 tbsp",
        "qty": 2,
        "unit": "tbsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Chickpea flour",
        "amount": "½ cup",
        "qty": 0.5,
        "unit": "cup",
        "foodId": null,
        "harvardId": null,
        "grams": 46,
        "oxalateMg": 4.6,
        "oxalateSource": "manual"
      },
      {
        "name": "Unsweetened pineapple juice",
        "amount": "1 cup",
        "qty": 8,
        "unit": "oz",
        "foodId": "juice-pineapple",
        "harvardId": null,
        "grams": 251,
        "oxalateMg": 2.5,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Crushed pineapple (canned in juice and drained, or fresh)",
        "amount": "1 cup",
        "qty": 1,
        "unit": "cup",
        "foodId": "pineapple",
        "harvardId": null,
        "grams": 166,
        "oxalateMg": 10.4,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Chili garlic sauce or hot sauce (no published value for chili garlic sauce)",
        "amount": "2–4 tbsp",
        "qty": 2,
        "unit": "tbsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      }
    ],
    "notes": [
      "To try: swap dried mushroom crumbles for the tofu or the lentils. Add them in step 4 with 1 cup of water, and cook until the pan is dry.",
      "Peach jam option: use 1 cup of peach jam in place of the pineapple juice and crushed pineapple. Thin it with ¼ cup of water and 1 tbsp of vinegar, and skip the simmering. The sauce is then about 9 mg of oxalate in place of 13 mg.",
      "Pineapple: use crushed pineapple canned in juice, or fresh. Pineapple canned in heavy syrup has about twice the oxalate.",
      "Changes from the original: no oil; tofu and lentils in place of TVP; chickpea flour in place of vital wheat gluten; sage, thyme, and white pepper in place of cumin, fennel, and black pepper; a pineapple glaze in place of cranberry sauce.",
      "Not kitchen-tested yet. Bake two test meatballs before you roll the whole batch."
    ],
    "instructions": [
      "Freeze the tofu in its package, then thaw it. Freeze and thaw it once more if you have time. Squeeze out as much water as you can, then crumble the tofu small.",
      "Stir the ground flaxseed into 5 tbsp of water. Set it aside to thicken.",
      "Cook the onion and garlic in a dry pan over medium heat for 3 to 5 minutes. Add water a tablespoon at a time when they stick. Stir in the chili powder, white pepper, sage, thyme, and cayenne for the last minute.",
      "Add the tofu, rosemary, soy sauce, and bouillon powder. Cook 8 to 10 minutes, until the pan is dry and the crumbles start to brown. Take the pan off the heat and cool the mixture until you can handle it.",
      "Mash the lentils roughly with a fork. Add the lentils, flax mixture, and chickpea flour to the pan. Knead by hand until a pressed handful holds. If the mix is crumbly, pulse a third of it in a food processor. If it’s wet, add chickpea flour a tablespoon at a time.",
      "Heat the oven to 350°F (175°C). Line a large baking pan with parchment. Roll the mix into firm balls of 1 to 2 tbsp each, about 21 in all.",
      "Bake 20 minutes, turn the meatballs, then bake 15 to 20 minutes more, until they’re firm and browned. Rest them 10 minutes.",
      "While the meatballs bake, simmer the pineapple juice and crushed pineapple in a wide pan over medium heat for 15 to 20 minutes, until the mixture is thick and jammy.",
      "Pour the glaze into a slow cooker and stir in the chili garlic sauce or hot sauce. Heat on LOW for about 10 minutes.",
      "Fold the meatballs gently into the glaze. Cover and heat 10 minutes more, then hold on WARM to serve."
    ],
    "nutrition": {
      "calories": 141,
      "protein": 8.9,
      "fat": 3.4,
      "carbs": 20.4,
      "fiber": 4.3,
      "calcium": 130
    },
    "nutritionSource": "estimated",
    "totalOxalateMg": 94.5,
    "oxalatePerServing": 13.5,
    "riskLevel": "MODERATE",
    "oxalateNotes": [
      "About 13.5 mg per serving of 3 meatballs.",
      "Largest source: tofu, at about 37 mg per batch. It’s calcium-set, so the calcium arrives with the oxalate.",
      "Tofu basis: the Harvard soft tofu value (10.6 mg per 100 g). OHF lists tofu at 8 mg per 100 g, and no one has published a value for medium-firm tofu.",
      "Glaze: about 13 mg. The juice is 2.5 mg per cup at the Harvard measured value (1.9 mg per 6 oz). The crushed pineapple is 10.4 mg per cup at the Harvard value (5.2 mg per ½ cup, calculated, not measured).",
      "Other pineapple values: OHF has pineapple at 7 mg per ½ cup. Pineapple canned in heavy syrup is 11.9 mg per ½ cup (Harvard, measured).",
      "Simmering removes water, not oxalate.",
      "OHF values: the spices, rosemary, and chickpea flour (pages updated July 2026).",
      "Not counted: bouillon powder and chili garlic sauce have no published values. OHF lists Tabasco-style hot sauce at 3 mg per 100 g.",
      "Mushroom option: OHF has dried mushrooms at 76 mg per 100 g dry.",
      "Peach jam option: 8 mg per cup at the Harvard measured value for jams (0.5 mg per tbsp), plus 1 mg for the vinegar (OHF).",
      "Nutrition: an estimate from the ingredients with known weights."
    ],
    "source": "Plant Power Couple (adapted: oil-free, low oxalate, no TVP)",
    "sourceUrl": "https://www.plantpowercouple.com/recipes/vegan-cranberry-meatballs/",
    "dateAdded": "2026-12-19"
  },
  {
    "id": "chipotle-red-pepper-sunflower-yogurt-dip",
    "name": "Chipotle Red Pepper Sunflower Yogurt Dip (Cultured)",
    "servings": 16,
    "prepTime": "20 min, plus 12 to 24 hours to culture and 4 hours to chill",
    "cookTime": "15 min",
    "tags": [
      "dip",
      "oil-free",
      "cultured",
      "nut-free",
      "snack"
    ],
    "ingredients": [
      {
        "name": "Raw hulled sunflower seeds, unsalted",
        "amount": "1½ cups",
        "qty": 1.5,
        "unit": "cup",
        "foodId": "sunflower-seeds-dried",
        "harvardId": null,
        "grams": 192,
        "oxalateMg": 17.4,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Cool water (for blending, plus more by the tablespoon)",
        "amount": "½ cup",
        "qty": 0.5,
        "unit": "cup",
        "foodId": null,
        "harvardId": null,
        "grams": 120,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Dairy-free probiotic capsules (no published oxalate value)",
        "amount": "2",
        "qty": 2,
        "unit": "each",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "estimated"
      },
      {
        "name": "Roasted red pepper (1 medium, or ½ cup sliced), peeled, no oil, patted dry",
        "amount": "75 g",
        "qty": 75,
        "unit": "g",
        "foodId": null,
        "harvardId": null,
        "grams": 75,
        "oxalateMg": 15,
        "oxalateSource": "manual"
      },
      {
        "name": "Lemon juice",
        "amount": "2 tbsp",
        "qty": 2,
        "unit": "tbsp",
        "foodId": "lemons",
        "harvardId": null,
        "grams": 31,
        "oxalateMg": 1.8,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Nutritional yeast",
        "amount": "1 tbsp",
        "qty": 1,
        "unit": "tbsp",
        "foodId": "nutritional-yeast",
        "harvardId": null,
        "grams": 5,
        "oxalateMg": 1,
        "oxalateSource": "FOODS_DB"
      },
      {
        "name": "Onion powder",
        "amount": "1 tsp",
        "qty": 1,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 2,
        "oxalateSource": "manual"
      },
      {
        "name": "Chipotle powder",
        "amount": "½ to 1 tsp",
        "qty": 1,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 3,
        "oxalateSource": "manual"
      },
      {
        "name": "Fine sea salt",
        "amount": "½ tsp",
        "qty": 0.5,
        "unit": "tsp",
        "foodId": null,
        "harvardId": null,
        "grams": null,
        "oxalateMg": 0,
        "oxalateSource": "manual"
      }
    ],
    "notes": [
      "Yield: about 2 cups. A serving is 2 tbsp, the same as the serving on the Cocojune label.",
      "Seeds: buy raw, hulled, unsalted sunflower seeds. Roasted seeds are often roasted in oil.",
      "Roasted pepper: buy a jar packed in water with no oil on the label, and rinse the pepper. Or broil a whole red pepper for about 15 minutes, turning it, until the skin is black all over. Steam it in a covered bowl for 10 minutes, then peel and seed it.",
      "Blender: use a high-speed blender with a tamper. A food processor works too, and the dip comes out coarser.",
      "Starter option: use 2 tbsp of plain, unsweetened plant yogurt with live cultures in place of the capsules.",
      "No-culture option: skip steps 3 and 4 and use 3 tbsp of lemon juice.",
      "What to expect: the paste is beige-grey before the pepper goes in. After culturing it smells sour, like yogurt. Throw it out if it smells rotten or has fuzzy or pink spots.",
      "Sodium: about 75 mg per serving from the salt. The Cocojune label has 90 mg.",
      "Changes from the product: sunflower seeds in place of coconut yogurt, and no tapioca.",
      "Not kitchen-tested yet. The water amount and the culturing time are starting points."
    ],
    "instructions": [
      "Simmer the sunflower seeds in plenty of water for 15 minutes. Drain them, rinse them under cold water until they’re cool, and drain them well.",
      "Blend the seeds with ½ cup of cool water for 2 to 3 minutes, until the paste is completely smooth. Scrape the sides often. Add more water a tablespoon at a time, and only when the blades stall. Stop when the paste is as thick as hummus. Cool the paste if it’s warmer than your hand.",
      "Scrape the paste into a clean glass bowl or jar. Open the probiotic capsules, stir in the powder, and throw away the shells.",
      "Cover the bowl with a clean cloth or a loose lid. Leave it at warm room temperature for 12 to 24 hours, until the paste smells tangy and has a few air pockets. Taste at 12 hours, and stop when you like the tang.",
      "Pat the roasted pepper very dry. Blend the pepper, lemon juice, nutritional yeast, onion powder, chipotle, and salt into the cultured paste until smooth. Start with ½ tsp of chipotle and add more to taste.",
      "Chill the dip in a covered container for at least 4 hours. It thickens as it cools. Keep it in the fridge and eat it within 5 days."
    ],
    "nutrition": {
      "calories": 73,
      "protein": 2.7,
      "fat": 6.2,
      "carbs": 2.9,
      "fiber": 1.2,
      "calcium": 10
    },
    "nutritionSource": "computed",
    "totalOxalateMg": 40.2,
    "oxalatePerServing": 2.5,
    "riskLevel": "LOW",
    "oxalateNotes": [
      "About 2.5 mg per 2-tbsp serving, and about 40 mg for the whole batch.",
      "Largest source: sunflower seeds, at 17.4 mg per batch. The basis is the Harvard measured value for dried kernels (2.9 mg per ¼ cup).",
      "Other sunflower value: OHF has sunflower seeds, raw or roasted, at 30 mg per 100 g (9 mg per ¼ cup). On that value the seeds are about 58 mg, the batch is about 80 mg, and a serving is about 5 mg. A serving is LOW on both values.",
      "Roasted pepper: 15 mg, from the OHF value for cooked peppers (19 mg per 100 g). Harvard has raw red pepper at 2.2 mg per 2 rings (calculated, not measured), which is about 8 mg for the same weight.",
      "OHF values: onion powder (2 mg per tsp), chipotle (3 mg per tsp), and salt (0 mg), from pages updated July 2026.",
      "Nutritional yeast: an estimate. No one has published an assay.",
      "Not counted: probiotic powder and plant yogurt have no published values.",
      "No-culture option: the extra tablespoon of lemon juice adds 0.9 mg to the batch (Harvard, calculated).",
      "Calcium: low, at about 10 mg per serving. Eat the dip with a calcium source at the same meal.",
      "Nutrition: computed from the seeds, pepper, lemon juice, and nutritional yeast. Fat is about 6 g per serving, all of it from the whole seeds. The Cocojune label has 4 g."
    ],
    "source": "Original, modelled on the ingredient list of Cocojune Organic Chipotle Yogurt Dip (oil-free, low oxalate, sunflower seed base)",
    "sourceUrl": null,
    "dateAdded": "2026-12-19"
  }
];
