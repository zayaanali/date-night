// ─────────────────────────────────────────────────────────────
//  Date Night config — edit this file to change the list.
//
//  Each item needs a unique `id`. Checkmarks are saved in your
//  browser by id, so changing an id resets that item's checkmark.
//
//  Item fields:
//    id          (required) unique string, e.g. "picnic"
//    title       (required) what to do
//    category    (optional) must match one of `categories` below
//    emoji       (optional) shown next to the title
//    description (optional) a line of detail
//    link        (optional) URL for a place, recipe, ticket page…
// ─────────────────────────────────────────────────────────────

window.DATE_NIGHT_CONFIG = {
  title: "Our Date Night List",
  subtitle: "Things we're going to do together",

  categories: ["Food", "Outdoors", "At Home", "Adventure"],

  items: [
    {
      id: "cook-pasta",
      title: "Make fresh pasta from scratch",
      category: "Food",
      emoji: "🍝",
      description: "No store-bought noodles allowed.",
    },
    {
      id: "new-cuisine",
      title: "Try a cuisine neither of us has had",
      category: "Food",
      emoji: "🥟",
    },
    {
      id: "sunset-picnic",
      title: "Sunset picnic",
      category: "Outdoors",
      emoji: "🧺",
      description: "Bring a blanket and something sparkling.",
    },
    {
      id: "stargazing",
      title: "Go stargazing away from the city",
      category: "Outdoors",
      emoji: "✨",
    },
    {
      id: "movie-marathon",
      title: "Blanket fort movie marathon",
      category: "At Home",
      emoji: "🎬",
    },
    {
      id: "paint-night",
      title: "Paint portraits of each other",
      category: "At Home",
      emoji: "🎨",
      description: "Judging is strictly forbidden.",
    },
    {
      id: "escape-room",
      title: "Beat an escape room",
      category: "Adventure",
      emoji: "🔐",
    },
    {
      id: "day-trip",
      title: "Spontaneous day trip",
      category: "Adventure",
      emoji: "🚗",
      description: "Pick a direction and just drive.",
    },
  ],
};
