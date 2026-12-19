export const site = {
  name: "WhileTrueTech",
  // Replace with your real inbox before launch: ".example" addresses never deliver.
  email: "hello@whiletruetech.example",
  description:
    "A tech company from Mauritania, working remotely. We build apps, secure systems, design interfaces and automate workflows.",
};

// Each point is also a file in the terminal: [label, file name, one-line detail].
export const services = [
  {
    view: "apps",
    title: "Apps and websites",
    body: "From a first landing page to a full mobile product. We plan it, build it and keep it running.",
    points: [
      ["Websites and web apps", "websites.md", "Company sites and web apps that load fast on any device."],
      ["Android and iOS apps", "mobile.md", "Mobile apps, from the first screen to the store listing."],
      ["APIs, dashboards and integrations", "integrations.md", "The plumbing that lets your systems talk to each other."],
    ],
    command: "build app",
  },
  {
    view: "security",
    title: "Security",
    body: "We find the weak points before someone else does, then help you close them.",
    points: [
      ["Security reviews and testing", "reviews.md", "We look for the gaps and explain each one in plain words."],
      ["Server and account hardening", "hardening.md", "Tighter settings, safer sign-in, fewer open doors."],
      ["Help after something has gone wrong", "incidents.md", "Lock it down, find the cause, close it."],
    ],
    command: "scan",
  },
  {
    view: "design",
    title: "Design",
    body: "Interfaces and identities that look sharp and stay easy to use.",
    points: [
      ["Product and interface design", "interfaces.md", "Screens you can click through before any code is written."],
      ["Logos and brand identity", "brand.md", "A mark, colours and type that belong together."],
      ["Design systems", "system.md", "Reusable parts so new screens stay consistent."],
    ],
    command: "design",
  },
  {
    view: "workflow",
    title: "Workflow and automation",
    body: "We take repetitive work off your team and connect the tools you already use.",
    points: [
      ["Process automation", "automation.md", "The boring steps run by themselves."],
      ["Tool setup and migration", "migration.md", "Move to better tools without losing anything on the way."],
      ["Internal tools for your team", "internal.md", "Small apps made for how your team actually works."],
    ],
    command: "automate",
  },
] as const;
