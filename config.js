// ─────────────────────────────────────────────────────────────
//  Date Night config — edit this file to change the site.
//
//  Flow: password → welcome → each objective shown one at a time
//  (tap Next) → a list page with every objective to check off.
//  Once the list has been reached, later visits open straight to it.
//
//  Each item needs a unique `id`. Progress is saved in your
//  browser by id, so changing an id resets that item.
//
//  Item fields:
//    id          (required) unique string, e.g. "picnic"
//    title       (required) what to do
//    emoji       (optional) shown big at the top of the page
//    category    (optional) small label above the title
//    description (optional) a line or two of detail
//    link        (optional) URL for a place, recipe, ticket page…
// ─────────────────────────────────────────────────────────────

window.DATE_NIGHT_CONFIG = {
  // Password screen shown before anything else. Each browser remembers
  // the password once it's entered correctly. Capital letters and spaces
  // at the start or end don't matter.
  // NOTE: this is a playful gate, not real security: anyone who views
  // the page source (or the public GitHub repo) can see this password.
  // Changing it makes every device ask again.
  lock: {
    password: "08152024",
    title: "Welcome",
    message: "Enter our anniversary date to continue (MMDDYYYY)",
    button: "Unlock",
  },

  // First page you see after unlocking
  welcome: {
    title: "Your mission, should you choose to accept it (you must)",
    message: "Complete all of the objectives by the end of the night. Or else",
    startButton: "Begin",
  },

  // The page listing every objective (after the one-at-a-time reveal)
  list: {
    title: "All objectives",
    message: "Check them off as you go.",
  },

  // Shown at the top of the list once every objective is checked off
  finale: {
    title: "Mission accomplished 💕",
    message: "We did them all.",
  },

  // Opens automatically when the last objective is checked off
  congrats: {
    title: "Congratulations! 🎉",
    message: "You completed every objective… and won a prize!",
    button: "Claim your prize →",
  },

  // The prize page (after the congrats page)
  prize: {
    text: "me :)",
  },

  items: [
    {
      id: "christmas-colors",
      title: "Wear Christmas colors",
      emoji: "🎄",
    },
    {
      id: "keep-warm",
      title: "Find something to keep you warm in the winter",
      emoji: "🧣",
      description: "A sweater? A scarf?",
    },
    {
      id: "something-shiny",
      title: "Find something shiny",
      emoji: "💎",
      description: "Jewelry?",
    },
    {
      id: "sweet-treat",
      title: "Find a sweet treat",
      emoji: "🍪",
    },
    {
      id: "under-25",
      title: "Find one item under $25 that you would never buy for yourself",
      emoji: "🏷️",
    },
    {
      id: "three-trees",
      title: "Take a picture together at 3 Christmas trees",
      emoji: "📸",
    },
    {
      id: "seasonal-drinks",
      title: "Take a picture of us with 2 seasonal drinks at a bar",
      emoji: "🍹",
    },
    {
      id: "hair-skin-care",
      title: "Get some kind of haircare or skincare product",
      emoji: "🧴",
    },
  ],
};
