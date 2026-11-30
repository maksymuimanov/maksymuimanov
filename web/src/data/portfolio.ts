import jpyxieImage from "@/assets/jpyxie.svg";
import temporalApiImage from "@/assets/temporalapi.png";
import extraCompatImage from "@/assets/extracompat.png";

/**
 * Every piece of portfolio content lives here, so the copy can be edited
 * without touching any component.
 */

export const profile = {
    name: "Maksym Uimanov",
    firstName: "Maksym",
    lastName: "Uimanov",
    location: "Poznań, Poland",
    timeZone: "Europe/Warsaw",
    email: "uimanovmaks@gmail.com",
    /** Current position, shown in the nav status pill, hero, About and Contact. */
    current: {
        title: "Software Engineer",
        company: "Allegro",
        since: "October 2026",
    },
    statusNote: "I'm not looking for a new job, but I'm always happy to talk about code or open source.",
} as const;

export type SocialLink = { label: string; handle: string; href: string };

export const socials: SocialLink[] = [
    { label: "GitHub", handle: "maksymuimanov", href: "https://github.com/maksymuimanov" },
    { label: "LinkedIn", handle: "in/maksymuimanov", href: "https://www.linkedin.com/in/maksymuimanov/" },
    { label: "Stack Overflow", handle: "users/20921101", href: "https://stackoverflow.com/users/20921101" },
    { label: "Ko-fi", handle: "w4t3rcs", href: "https://ko-fi.com/w4t3rcs" },
];

export const navigation = [
    { id: "work", label: "Work" },
    { id: "about", label: "About" },
    { id: "experience", label: "Experience" },
    { id: "stack", label: "Stack" },
    { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof navigation)[number]["id"];

export const hero = {
    summary:
        "Mostly Java and Kotlin. I've published two Spring Boot libraries to Maven Central and spent over two years on Team Temporal, working on Minecraft mods with more than 31 million downloads between them.",
};

export const about = {
    intro:
        "I'm Maksym, a software engineer at Allegro, based in Poznań. Before that I spent over two years on Team Temporal, maintaining Temporal API and Extra Compat, two Minecraft projects with more than 31 million downloads combined. I've also written two Spring Boot libraries, JPyxie and Conditionals Spring Boot, and published both on Maven Central.",
    facts: [
        { label: "Based in", value: "Poznań, Poland" },
        { label: "Works at", value: "Allegro" },
        { label: "Studying", value: "Computer Science at West Pomeranian University of Technology" },
        { label: "Main stack", value: "Java, Kotlin, Spring Boot" },
    ],
    stats: [
        { value: 31, suffix: "M+", label: "downloads across Temporal API and Extra Compat" },
        { value: 10, suffix: "×", label: "less boilerplate with Temporal API" },
        { value: 2, suffix: "", label: "libraries on Maven Central" },
        { value: 30, suffix: "+", label: "students taught at Young Coder School" },
    ],
};

export type ProjectLink = { label: string; href: string };

/**
 * Architecture diagrams are drawn in a 600 × 380 coordinate space.
 * Only real components of each project appear in them.
 */
export type DiagramNode = {
    id: string;
    label: string;
    detail?: string;
    /** Rows listed inside the node (sub-components). */
    items?: string[];
    x: number;
    y: number;
    w: number;
    h: number;
    kind?: "core" | "external";
};

export type Diagram = {
    nodes: DiagramNode[];
    edges: [from: string, to: string][];
    caption: string;
};

export type Project = {
    slug: string;
    title: string;
    category: string;
    period: string;
    tagline: string;
    problem: string;
    approach: string;
    highlights: string[];
    metric?: { value: string; label: string };
    stack: string[];
    links: ProjectLink[];
    icon?: { src: string; alt: string };
    diagram: Diagram;
    /** Real usage of the project, shown as a second tab next to the diagram. */
    code?: { file: string; code: string; alt: string };
};

export const projects: Project[] = [
    {
        slug: "jpyxie",
        title: "JPyxie",
        category: "Library",
        period: "Maven Central",
        tagline: "Run Python scripts from Java.",
        problem:
            "A Java application that needs Python has to pick one way to run it (GraalPy, JEP, Jython, a separate process or a remote service) and integrate it on its own.",
        approach:
            "One PythonProcessor API in front of six interchangeable execution strategies, so the runtime can change without touching the calling code.",
        highlights: [
            "Six strategies: GraalVM/GraalPy, JEP, Jython, Process API, REST and gRPC.",
            "Published on Maven Central, with CI/CD and integration tests on Testcontainers.",
        ],
        metric: { value: "6", label: "execution strategies" },
        stack: ["Java", "Spring Boot", "Jackson", "GraalVM", "GraalPy", "JEP", "Jython", "Python", "Docker", "Maven", "JUnit", "REST", "gRPC"],
        links: [
            { label: "GitHub", href: "https://github.com/maksymuimanov/jpyxie" },
            { label: "Maven Central", href: "https://central.sonatype.com/artifact/io.github.w4t3rcs/spring-boot-python-executor-starter" },
        ],
        icon: { src: jpyxieImage, alt: "JPyxie logo" },
        diagram: {
            caption: "One processor, six interchangeable ways to execute Python.",
            nodes: [
                { id: "app", label: "Java app", detail: "Spring Boot", x: 8, y: 158, w: 128, h: 64, kind: "external" },
                { id: "processor", label: "PythonProcessor", detail: "single API", x: 196, y: 150, w: 168, h: 80, kind: "core" },
                { id: "graal", label: "GraalVM / GraalPy", x: 424, y: 12, w: 168, h: 40 },
                { id: "jep", label: "JEP", x: 424, y: 77, w: 168, h: 40 },
                { id: "jython", label: "Jython", x: 424, y: 142, w: 168, h: 40 },
                { id: "process", label: "Process API", x: 424, y: 207, w: 168, h: 40 },
                { id: "rest", label: "REST", x: 424, y: 272, w: 168, h: 40 },
                { id: "grpc", label: "gRPC", x: 424, y: 328, w: 168, h: 40 },
            ],
            edges: [
                ["app", "processor"],
                ["processor", "graal"],
                ["processor", "jep"],
                ["processor", "jython"],
                ["processor", "process"],
                ["processor", "rest"],
                ["processor", "grpc"],
            ],
        },
    },
    {
        slug: "temporal-api",
        title: "Temporal API",
        category: "Minecraft framework",
        period: "2023–2025",
        tagline: "Less boilerplate for Minecraft mods.",
        problem: "Minecraft mod development involves a lot of repetitive setup code.",
        approach:
            "A framework that sits between mod code and the mod loader, with annotation-based processing and its own event-handling system.",
        highlights: [
            "Cut boilerplate by about 10× and made development roughly 3× faster.",
            "Led a large refactor that shortened release cycles by 40%.",
            "Wrote and maintained the project wiki.",
        ],
        metric: { value: "16M+", label: "downloads" },
        stack: ["Java", "Minecraft", "NeoForge", "Forge", "Guava", "Apache Commons", "Gradle"],
        links: [
            { label: "GitHub", href: "https://github.com/maksymuimanov/Temporal-API" },
            { label: "CurseForge", href: "https://www.curseforge.com/minecraft/mc-mods/temporal-api" },
            { label: "Wiki", href: "https://github.com/maksymuimanov/Temporal-API/wiki" },
        ],
        icon: { src: temporalApiImage, alt: "Temporal API icon: a pixel-art graph on a wooden frame" },
        diagram: {
            caption: "Mods talk to the framework; the framework talks to the loader.",
            nodes: [
                { id: "mod", label: "Mod code", detail: "annotated classes", x: 8, y: 64, w: 140, h: 60, kind: "external" },
                { id: "extra", label: "Extra Compat", detail: "built on it", x: 8, y: 256, w: 140, h: 60, kind: "external" },
                {
                    id: "temporal",
                    label: "Temporal API",
                    items: ["annotation processing", "event handling"],
                    x: 210,
                    y: 112,
                    w: 180,
                    h: 156,
                    kind: "core",
                },
                { id: "loader", label: "Forge / NeoForge", detail: "mod loader", x: 448, y: 112, w: 144, h: 60 },
                { id: "game", label: "Minecraft", x: 448, y: 268, w: 144, h: 48 },
            ],
            edges: [
                ["mod", "temporal"],
                ["extra", "temporal"],
                ["temporal", "loader"],
                ["loader", "game"],
            ],
        },
    },
    {
        slug: "extra-compat",
        title: "Extra Compat",
        category: "Minecraft mod",
        period: "2023–2025",
        tagline: "Makes other Minecraft mods work together.",
        problem: "Many Minecraft mods don't work well together out of the box.",
        approach:
            "A dedicated compatibility mod built on Temporal API. About half of its features started as suggestions from players.",
        highlights: [
            "Downloads grew 10× after we shipped the features players had asked for.",
            "Built on Temporal API.",
            "Maintained with the rest of Team Temporal.",
        ],
        metric: { value: "15M+", label: "downloads" },
        stack: ["Java", "Minecraft", "NeoForge", "Forge", "Temporal API", "Gradle"],
        links: [
            { label: "GitHub", href: "https://github.com/CyberRat7/Extra_Compat" },
            { label: "CurseForge", href: "https://www.curseforge.com/minecraft/mc-mods/extra-compat" },
        ],
        icon: { src: extraCompatImage, alt: "Extra Compat icon: a pixel-art treasure chest" },
        diagram: {
            caption: "A compatibility layer between mods, built on the team's own framework.",
            nodes: [
                { id: "a", label: "Mod A", x: 8, y: 72, w: 116, h: 44, kind: "external" },
                { id: "b", label: "Mod B", x: 8, y: 168, w: 116, h: 44, kind: "external" },
                { id: "c", label: "Mod C", x: 8, y: 264, w: 116, h: 44, kind: "external" },
                { id: "players", label: "Player suggestions", detail: "≈ half of the features", x: 196, y: 8, w: 188, h: 56, kind: "external" },
                { id: "compat", label: "Extra Compat", items: ["compatibility features"], x: 196, y: 140, w: 188, h: 100, kind: "core" },
                { id: "temporal", label: "Temporal API", x: 448, y: 152, w: 144, h: 48 },
                { id: "loader", label: "Forge / NeoForge", x: 448, y: 284, w: 144, h: 48 },
            ],
            edges: [
                ["a", "compat"],
                ["b", "compat"],
                ["c", "compat"],
                ["players", "compat"],
                ["compat", "temporal"],
                ["temporal", "loader"],
            ],
        },
    },
    {
        slug: "conditionals-spring-boot",
        title: "Conditionals Spring Boot",
        category: "Library",
        period: "Maven Central",
        tagline: "More @Conditional annotations for Spring Boot.",
        problem:
            "Spring Boot's @ConditionalOnProperty compares values as strings, and there are no built-in conditions for things like the operating system or a free port.",
        approach:
            "Extra @Conditional annotations: property conditions checked by type, plus conditions on the runtime environment.",
        highlights: [
            "Property conditions for chars, numbers, strings, collections, maps, durations and enums.",
            "Environment conditions such as @ConditionalOnOs and @ConditionalOnPortAvailable.",
            "Published on Maven Central.",
        ],
        stack: ["Java", "Spring Boot", "Maven"],
        links: [
            { label: "GitHub", href: "https://github.com/maksymuimanov/conditionals-spring-boot" },
            { label: "Maven Central", href: "https://central.sonatype.com/artifact/io.github.maksymuimanov/conditionals-spring-boot" },
        ],
        diagram: {
            caption: "Spring checks every condition while building the context. The bean is registered only if all of them match.",
            nodes: [
                { id: "bean", label: "@Bean method", x: 208, y: 8, w: 188, h: 44, kind: "external" },
                { id: "props", label: "application.properties", x: 8, y: 120, w: 156, h: 52, kind: "external" },
                { id: "env", label: "Runtime environment", detail: "OS, ports", x: 8, y: 236, w: 156, h: 60, kind: "external" },
                {
                    id: "conditions",
                    label: "Conditions",
                    items: ["@ConditionalOnOs", "@ConditionalOnPortAvailable", "@ConditionalOn…Property"],
                    x: 196,
                    y: 112,
                    w: 212,
                    h: 188,
                    kind: "core",
                },
                { id: "registered", label: "Bean registered", detail: "all match", x: 452, y: 128, w: 140, h: 56 },
                { id: "skipped", label: "Bean skipped", detail: "any fails", x: 452, y: 236, w: 140, h: 56 },
            ],
            edges: [
                ["bean", "conditions"],
                ["props", "conditions"],
                ["env", "conditions"],
                ["conditions", "registered"],
                ["conditions", "skipped"],
            ],
        },
        code: {
            file: "Config.java",
            alt: "Java configuration class using Conditionals Spring Boot annotations",
            code: `@Configuration
public class Config {

    @Bean
    @ConditionalOnOs({"windows", "linux", "mac"})
    @ConditionalOnPortAvailable(8080)
    @ConditionalOnIntegerProperty(
        name = "app.int", havingValue = 1)
    @ConditionalOnDurationProperty(
        name = "app.duration", havingValue = "1s")
    @ConditionalOnEnumProperty(
        name = "app.enum", havingValue = "march",
        enumType = Month.class)
    public String conditionals() {
        return "conditionals-spring-boot";
    }
}`,
        },
    },
];

export type Experience = {
    period: string;
    role: string;
    org: string;
    context?: string;
    points: string[];
    stack?: string[];
};

export const experience: Experience[] = [
    {
        period: "2026.10–now",
        role: "Software Engineer",
        org: "Allegro",
        points: [],
    },
    {
        period: "2023.06–2025.10",
        role: "Open Source Java Developer",
        org: "Team Temporal",
        context: "Minecraft modding team",
        points: [
            "Led Temporal API (16M+ downloads) and Extra Compat (15M+ downloads).",
            "Designed Temporal API's modular framework, which cut boilerplate by 10× and made development about 3× faster.",
            "Shipped the Extra Compat features players had asked for, after which its downloads grew 10×.",
            "Led a major refactor that shortened release cycles by 40%.",
            "Wrote and maintained the project wiki.",
        ],
        stack: ["Java", "Forge", "NeoForge", "Gradle", "Guava", "Apache Commons", "Minecraft API", "Git"],
    },
    {
        period: "2025.02–2025.05",
        role: "Java Backend Developer",
        org: "Handmade Shop",
        context: "Part-time, internship team project",
        points: [
            "Reworked about 60% of the backend and cut boilerplate by roughly 30%.",
            "Implemented JWT authentication.",
            "Fixed 20+ critical bugs and performance issues.",
            "Worked in a 5-person Agile team: sprint planning, 15+ code reviews and automated tests.",
        ],
        stack: ["Java", "Spring Boot", "Spring Security", "JWT", "Hibernate", "PostgreSQL", "Flyway", "MapStruct", "Swagger", "Docker", "Maven"],
    },
    {
        period: "2024.12–2025.02",
        role: "Java & Math Tutor",
        org: "Young Coder School",
        context: "Part-time",
        points: [
            "Taught interactive Java lessons to students aged 5 to 16.",
            "Guided 30+ students through their first coding projects.",
            "Switched to project-based lessons, which raised assignment completion by 25%.",
        ],
    },
    {
        period: "2025.10–now",
        role: "Computer Science student",
        org: "West Pomeranian University of Technology",
        context: "Szczecin",
        points: [],
    },
];

export const certificates = [
    "HackNation PL 2026",
    "HackNation PL 2025",
    "Career Essentials in GitHub (Professional Certificate)",
    "Docker Foundations (Professional Certificate)",
    "Running Spring Boot in Production",
    "Test-Driven Development in Spring Boot with JUnit and Mockito",
    "Spring 6: Spring Security",
];

/** CEFR levels map onto a 6-step meter (A1 … C2). */
export const languages = [
    { name: "Ukrainian", level: "C2" },
    { name: "Russian", level: "C2" },
    { name: "Polish", level: "C1" },
    { name: "English", level: "B2" },
] as const;

export const skills: { group: string; items: string[] }[] = [
    {
        group: "Backend",
        items: ["Java 25+", "Kotlin", "Spring Framework", "Spring Boot", "WebFlux", "Spring Cloud", "Spring Security", "OAuth 2.0", "JWT", "Keycloak", "Jakarta EE", "Hibernate", "JDBC", "Flyway", "Liquibase", "MapStruct"],
    },
    { group: "Data", items: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "Google BigQuery"] },
    { group: "Messaging", items: ["Kafka", "RabbitMQ", "ActiveMQ", "JMS"] },
    { group: "Testing", items: ["JUnit", "Mockito", "Spock", "Testcontainers", "WireMock", "Rest Assured"] },
    {
        group: "DevOps & Cloud",
        items: ["Docker", "Kubernetes", "GCP", "GitHub Actions", "Prometheus", "Grafana", "ELK"],
    },
    { group: "Frontend", items: ["TypeScript", "React", "Tailwind CSS", "shadcn/ui", "HTML", "CSS"] },
    {
        group: "Practice",
        items: ["REST", "gRPC", "GraphQL", "WebSocket", "Microservices", "SOLID", "GoF patterns", "TDD", "Clean Code", "OpenAPI"],
    },
];
