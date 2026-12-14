// Landing page content. Images: put files in src/assets/ and import them here,
// e.g.  import python from "../assets/python-bootcamp.jpg";  then  image: python
// While image is null, a placeholder is shown.

export const navLinks = [
  { label: "Explore Skills", href: "#categories" },
  { label: "How it works", href: "#how" },
  { label: "Opportunities", href: "#opportunities" },
  { label: "Portfolios", href: "#portfolios" },
];

export const heroCards = [
  { badges: ["Free", "Online"], title: "Free Python Bootcamp", meta: "Tunde Adebayo · Univ. of Lagos", image: null },
  { badges: ["Paid", "3 slots left"], title: "Beginner UI/UX Training", meta: "Amara Okafor · Univ. of Manchester", image: null },
];

export const heroPortfolio = {
  name: "Mei Lin · National Univ. of Singapore",
  meta: "Teaching AI Automation & Custom LLM Workflows",
  avatar: null,
};

export const trustPoints = [
  { icon: "globe", text: "140+ universities worldwide" },
  { icon: "message", text: "Direct peer messaging" },
  { icon: "plus", text: "Any custom skill supported" },
];

export const howItWorks = [
  { icon: "contact", title: "Create your profile", text: "Build a portfolio-grade page with your institution, projects, certifications, and shareable URL." },
  { icon: "megaphone", title: "Showcase what you know", text: "Publish any skill, bootcamp, or mentoring offer—even niche or emerging skills you define yourself." },
  { icon: "search", title: "Discover people & classes", text: "Filter by free or paid, online or in-person, location, institution, or custom skill keywords." },
  { icon: "messages", title: "Connect directly", text: "Send a direct message to discuss schedules, pricing, or collaboration terms privately." },
];

export const categories = [
  "Technology", "Design", "Business", "Media & Photography", "Writing",
  "Marketing", "Finance", "Engineering", "Fashion & Creative Arts", "Education",
];

export const listings = [
  { badges: ["Free", "Online"], title: "Free Python Bootcamp", meta: "20 participant cap · Beginner friendly · 4 weeks", author: "Tunde Adebayo", image: null },
  { badges: ["Paid", "Physical"], title: "Beginner UI/UX Design Training", meta: "3 available slots · Manchester · Figma & Systems", author: "Amara Okafor", image: null },
  { badges: ["Negotiable", "1-on-1"], title: "Private Photography Lessons", meta: "Flexible schedule · Lighting & Portraiture", author: "Liam Novak", image: null },
  { badges: ["Paid", "Custom Skill"], title: "Agricultural Drone Mapping", meta: "5 slots · Hybrid · GIS & Flight Planning", author: "Bram Vermeer", image: null },
];

export const portfolios = [
  { name: "Tunde Adebayo", school: "University of Lagos · B.Sc. Computer Science", bio: "Backend engineer building student fintech APIs and teaching beginner Python cohorts.", tags: ["Python", "FastAPI", "PostgreSQL"], avatar: null },
  { name: "Amara Okafor", school: "University of Manchester · M.Sc. HCI", bio: "Product designer focused on accessible design systems, Figma prototyping, and UX research.", tags: ["UI/UX Design", "Figma", "Design Systems"], avatar: null },
  { name: "Mei Lin", school: "National Univ. of Singapore · B.Eng. Data Science", bio: "Automating research pipelines and mentoring students in practical AI Automation.", tags: ["AI Automation", "Python", "n8n"], avatar: null },
];

export const benefits = [
  "Showcase your abilities with a shareable portfolio URL",
  "Find people who can teach you practical skills",
  "Discover free bootcamps and paid workshops",
  "Find collaborators and prospective clients",
];

export const footerLinks = [
  { label: "About", to: "/p/about" },
  { label: "Explore Skills", to: "/signin" },
  { label: "Community Guidelines", to: "/p/community-guidelines" },
  { label: "Privacy Policy", to: "/p/privacy-policy" },
  { label: "Terms", to: "/p/terms" },
  { label: "Contact", to: "/p/contact" },
];
