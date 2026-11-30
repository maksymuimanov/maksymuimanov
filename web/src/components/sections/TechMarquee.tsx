import type { ComponentType, CSSProperties } from "react";
// Deep imports: the package root re-exports every devicon (~9 MB), which defeats tree-shaking.
import ApachekafkaOriginalIcon from "@devicon/react/apachekafka/original";
import DockerPlainIcon from "@devicon/react/docker/plain";
import HibernatePlainIcon from "@devicon/react/hibernate/plain";
import JavaPlainIcon from "@devicon/react/java/plain";
import KotlinPlainIcon from "@devicon/react/kotlin/plain";
import KubernetesPlainIcon from "@devicon/react/kubernetes/plain";
import MongodbPlainIcon from "@devicon/react/mongodb/plain";
import MysqlOriginalIcon from "@devicon/react/mysql/original";
import PostgresqlPlainIcon from "@devicon/react/postgresql/plain";
import RabbitmqOriginalIcon from "@devicon/react/rabbitmq/original";
import ReactOriginalIcon from "@devicon/react/react/original";
import RedisPlainIcon from "@devicon/react/redis/plain";
import SpringOriginalIcon from "@devicon/react/spring/original";
import TypescriptPlainIcon from "@devicon/react/typescript/plain";

type IconProps = { size?: string | number; color?: string; className?: string };

const TECH: { name: string; Icon: ComponentType<IconProps> }[] = [
    { name: "Java", Icon: JavaPlainIcon },
    { name: "Kotlin", Icon: KotlinPlainIcon },
    { name: "Spring", Icon: SpringOriginalIcon },
    { name: "Hibernate", Icon: HibernatePlainIcon },
    { name: "PostgreSQL", Icon: PostgresqlPlainIcon },
    { name: "MySQL", Icon: MysqlOriginalIcon },
    { name: "MongoDB", Icon: MongodbPlainIcon },
    { name: "Redis", Icon: RedisPlainIcon },
    { name: "Kafka", Icon: ApachekafkaOriginalIcon },
    { name: "RabbitMQ", Icon: RabbitmqOriginalIcon },
    { name: "Docker", Icon: DockerPlainIcon },
    { name: "Kubernetes", Icon: KubernetesPlainIcon },
    { name: "TypeScript", Icon: TypescriptPlainIcon },
    { name: "React", Icon: ReactOriginalIcon },
];

/** Infinite tech-logo band (kept from the original site), now monochrome and labelled. */
export function TechMarquee({ reverse = false }: { reverse?: boolean }) {
    const track = (hidden: boolean) => (
        <ul
            aria-hidden={hidden || undefined}
            className="flex shrink-0 animate-marquee items-center gap-[var(--gap)] pr-[var(--gap)] group-hover:[animation-play-state:paused]"
            style={{ animationDirection: reverse ? "reverse" : "normal" }}
        >
            {TECH.map(({ name, Icon }) => (
                <li key={name} className="flex items-center gap-4 text-fg">
                    <Icon size="44" color="currentColor" className="shrink-0 opacity-80" />
                    <span className="font-display text-[clamp(1.75rem,3.2vw,3rem)] font-semibold tracking-[-0.04em] whitespace-nowrap">
                        {name}
                    </span>
                    {/* A single "pixel" as separator, echoing the 16×16 mascot. */}
                    <span aria-hidden="true" className="ml-[calc(var(--gap)-1rem)] size-2 bg-accent" />
                </li>
            ))}
        </ul>
    );

    return (
        <div
            className="group flex overflow-hidden border-y border-line py-7 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]"
            style={{ "--gap": "3.5rem", "--duration": "55s" } as CSSProperties}
        >
            <span className="sr-only">Core technologies: {TECH.map((t) => t.name).join(", ")}</span>
            {track(true)}
            {track(true)}
        </div>
    );
}
