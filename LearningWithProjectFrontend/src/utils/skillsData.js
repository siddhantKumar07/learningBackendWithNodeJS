export const CS_SKILLS = [
  // Programming Languages
  "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "Go", "Rust", "PHP",
  "Ruby", "Swift", "Kotlin", "Dart", "Scala", "R", "SQL", "HTML", "CSS", "Bash", "Shell",
  "Solidity", "Elixir", "Haskell", "Lua", "MATLAB", "Assembly",

  // Frontend Frameworks & Libraries
  "React", "Next.js", "Vue.js", "Nuxt.js", "Angular", "Svelte", "SvelteKit", "Redux",
  "Tailwind CSS", "Bootstrap", "Material UI", "Chakra UI", "DaisyUI", "Framer Motion",
  "Three.js", "Vite", "Webpack", "jQuery", "WebSockets", "GraphQL", "PWA",

  // Backend & APIs
  "Node.js", "Express.js", "NestJS", "FastAPI", "Django", "Flask", "Spring Boot",
  "ASP.NET Core", "Ruby on Rails", "Laravel", "Koa", "Socket.IO", "REST API",
  "gRPC", "Apollo GraphQL", "Microservices", "Celery", "Kafka", "RabbitMQ",

  // Databases & Storage
  "MongoDB", "PostgreSQL", "MySQL", "SQLite", "Redis", "Firebase", "Supabase",
  "Cassandra", "DynamoDB", "Elasticsearch", "Neo4j", "Prisma", "Mongoose",
  "TypeORM", "Sequelize",

  // Cloud & DevOps
  "Docker", "Kubernetes", "AWS", "Google Cloud", "Microsoft Azure", "Terraform",
  "CI/CD", "GitHub Actions", "GitLab CI", "Linux", "Nginx", "Apache", "Ansible",
  "Prometheus", "Grafana", "Vercel", "Netlify", "Render", "Cloudflare",

  // AI & Data Science
  "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Scikit-Learn",
  "Pandas", "NumPy", "OpenCV", "NLP", "Computer Vision", "LLMs", "LangChain",
  "Hugging Face", "Generative AI", "Data Analysis", "Data Visualization",

  // Mobile App Development
  "React Native", "Flutter", "Android", "iOS", "Expo", "SwiftUI",

  // Cybersecurity & Systems
  "Cybersecurity", "Penetration Testing", "Cryptography", "Network Security",
  "Operating Systems", "Computer Networks", "Distributed Systems", "Ethical Hacking",

  // Testing & Quality
  "Jest", "Mocha", "Cypress", "Playwright", "Selenium", "Unit Testing",

  // Tools & Methodologies
  "Git", "GitHub", "GitLab", "Agile", "Scrum", "Jira", "Figma", "Postman"
];

// Deduplicate and sort alphabetically
export const SORTED_CS_SKILLS = Array.from(new Set(CS_SKILLS)).sort((a, b) =>
  a.localeCompare(b, undefined, { sensitivity: "base" })
);
