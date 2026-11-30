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
        "Mostly Java and Kotlin. I've published two Spring Boot libraries to Maven Central and spent over two years on Team Temporal, working on Minecraft mods with more than 24 million downloads between them.",
};

export const about = {
    intro:
        "I'm Maksym, a software engineer at Allegro, based in Poznań. Before that I spent over two years on Team Temporal, maintaining Temporal API and Extra Compat, two Minecraft projects with more than 12 million downloads each. I've also written two Spring Boot libraries, JPyxie and Conditionals Spring Boot, and published both on Maven Central.",
    facts: [
        { label: "Based in", value: "Poznań, Poland" },
        { label: "Works at", value: "Allegro" },
        { label: "Studying", value: "Computer Science at West Pomeranian University of Technology" },
        { label: "Main stack", value: "Java, Kotlin, Spring Boot" },
    ],
    stats: [
        { value: 24, suffix: "M+", label: "downloads across Temporal API and Extra Compat" },
        { value: 10, suffix: "×", label: "less boilerplate with Temporal API" },
        { value: 2, suffix: "", label: "libraries on Maven Central" },
        { value: 30, suffix: "+", label: "students taught at Young Coder School" },
    ],
};

export type ProjectLink = { label: string; href: string };

export type ProjectVisual =
    | { kind: "image"; src: string; alt: string }
    | { kind: "code"; file: string; code: string; alt: string };

export type Project = {
    slug: string;
    title: string;
    category: string;
    period: string;
    tagline: string;
    description: string;
    highlights: string[];
    metric?: { value: string; label: string };
    stack: string[];
    links: ProjectLink[];
    visual: ProjectVisual;
};

export const projects: Project[] = [
    {
        slug: "jpyxie",
        title: "JPyxie",
        category: "Library",
        period: "Maven Central",
        tagline: "Run Python scripts from Java.",
        description:
            "A library for running Python scripts inside Java applications. You choose how a script runs: GraalVM, JEP, Jython, a separate process, or a remote call over REST or gRPC.",
        highlights: [
            "A single PythonProcessor with six interchangeable execution strategies.",
            "Published on Maven Central, with CI/CD and integration tests on Testcontainers.",
        ],
        metric: { value: "6", label: "execution strategies" },
        stack: ["Java", "Spring Boot", "Jackson", "GraalVM", "GraalPy", "JEP", "Jython", "Python", "Docker", "Maven", "JUnit", "REST", "gRPC"],
        links: [
            { label: "GitHub", href: "https://github.com/maksymuimanov/jpyxie" },
            { label: "Maven Central", href: "https://central.sonatype.com/artifact/io.github.w4t3rcs/spring-boot-python-executor-starter" },
        ],
        visual: { kind: "image", src: jpyxieImage, alt: "JPyxie logo" },
    },
    {
        slug: "temporal-api",
        title: "Temporal API",
        category: "Minecraft framework",
        period: "2023–2025",
        tagline: "Less boilerplate for Minecraft mods.",
        description:
            "A framework for Minecraft mod developers. It replaces repetitive setup code with annotations and adds its own event-handling system.",
        highlights: [
            "Cut boilerplate by about 10× and made development roughly 3× faster.",
            "Led a large refactor that shortened release cycles by 40%.",
            "Wrote and maintained the project wiki.",
        ],
        metric: { value: "12M+", label: "downloads" },
        stack: ["Java", "Minecraft", "NeoForge", "Forge", "Guava", "Apache Commons", "Gradle"],
        links: [
            { label: "GitHub", href: "https://github.com/maksymuimanov/Temporal-API" },
            { label: "CurseForge", href: "https://www.curseforge.com/minecraft/mc-mods/temporal-api" },
            { label: "Wiki", href: "https://github.com/maksymuimanov/Temporal-API/wiki" },
        ],
        visual: { kind: "image", src: temporalApiImage, alt: "Temporal API icon: a pixel-art graph on a wooden frame" },
    },
    {
        slug: "extra-compat",
        title: "Extra Compat",
        category: "Minecraft mod",
        period: "2023–2025",
        tagline: "Makes other Minecraft mods work together.",
        description:
            "A Minecraft mod that adds compatibility between other mods. About half of its features started as suggestions from players.",
        highlights: [
            "Downloads grew 10× after we shipped the features players had asked for.",
            "Built on Temporal API.",
            "Maintained with the rest of Team Temporal.",
        ],
        metric: { value: "12M+", label: "downloads" },
        stack: ["Java", "Minecraft", "NeoForge", "Forge", "Temporal API", "Gradle"],
        links: [
            { label: "GitHub", href: "https://github.com/CyberRat7/Extra_Compat" },
            { label: "CurseForge", href: "https://www.curseforge.com/minecraft/mc-mods/extra-compat" },
        ],
        visual: { kind: "image", src: extraCompatImage, alt: "Extra Compat icon: a pixel-art treasure chest" },
    },
    {
        slug: "conditionals-spring-boot",
        title: "Conditionals Spring Boot",
        category: "Library",
        period: "Maven Central",
        tagline: "More @Conditional annotations for Spring Boot.",
        description:
            "Adds more @Conditional annotations to Spring Boot: property conditions checked by type, plus ones like @ConditionalOnOs and @ConditionalOnPortAvailable.",
        highlights: [
            "Property conditions for chars, numbers, strings, collections, maps, durations and enums.",
            "Conditions on the runtime environment, such as the operating system or whether a port is free.",
            "Published on Maven Central.",
        ],
        stack: ["Java", "Spring Boot", "Maven"],
        links: [
            { label: "GitHub", href: "https://github.com/maksymuimanov/conditionals-spring-boot" },
            { label: "Maven Central", href: "https://central.sonatype.com/artifact/io.github.maksymuimanov/conditionals-spring-boot" },
        ],
        visual: {
            kind: "code",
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
            "Led Temporal API and Extra Compat, two projects with 12M+ downloads each.",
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
