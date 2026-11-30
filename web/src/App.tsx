import { MotionConfig } from "motion/react";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StatusBar } from "@/components/layout/StatusBar";
import { Hero } from "@/components/hero/Hero";
import { Work } from "@/components/sections/Work";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Stack } from "@/components/sections/Stack";
import { Contact } from "@/components/sections/Contact";

function App() {
    return (
        <ThemeProvider>
            <MotionConfig reducedMotion="user">
                <a
                    href="#work"
                    className="eyebrow fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-fg px-4 py-2.5 text-bg focus:translate-y-0"
                >
                    Skip to content
                </a>
                <div className="guides" aria-hidden="true">
                    {Array.from({ length: 6 }, (_, i) => (
                        <span key={i} className={i >= 4 ? "hidden lg:block" : undefined} />
                    ))}
                </div>
                <Navbar />
                <main className="relative z-[1]">
                    <Hero />
                    <Work />
                    <About />
                    <Experience />
                    <Stack />
                    <Contact />
                </main>
                <Footer />
                <StatusBar />
                <div className="grain" aria-hidden="true" />
            </MotionConfig>
        </ThemeProvider>
    );
}

export default App;
