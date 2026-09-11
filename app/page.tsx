import Image from "next/image";
import Link from "next/link";

const notes = [
  ["NOW", "Rebuilding the Janitor tools while the main site is having one of its moments."],
  ["NEXT", "Accounts, saved profiles, and a less painful way to share presets."],
  ["ALWAYS", "Games, tools, and whatever problem annoyed me enough to become a project."],
];

export default function Home() {
  return <main id="main-content" className="worksite min-h-screen bg-[#0b0c0e] text-[#e9e7e2] selection:bg-[#e94b76] selection:text-white">
    <a className="skip-link" href="#projects">Skip to projects</a>
    <header className="worknav"><Link href="/" className="workmark" aria-label="Patchies home"><b>P/</b><span>PATCHIES</span></Link><nav aria-label="Main navigation"><a href="#projects">PROJECTS</a><Link href="/janitor">JANITOR TOOLS</Link><a href="https://github.com/hiironohana" target="_blank" rel="noreferrer">GITHUB ↗</a></nav></header>
    <section className="home-intro"><div className="intro-copy"><p className="eyebrow">PATCHIES / PERSONAL SITE / 2026</p><h1>I make games.<br/>Sometimes the tools escape.</h1><p className="lede">I&apos;m a programmer who spends an unreasonable amount of time on game feel, editors, animation, and fixing small inconveniences by creating much larger projects.</p><div className="intro-links"><a href="#projects">VIEW THE WORK ↓</a><Link href="/janitor">OPEN JANITOR TOOLS →</Link></div></div><aside className="desk-notes" aria-label="Current notes"><div className="desk-title"><span>DESK_NOTES.TXT</span><span>LOCAL</span></div>{notes.map(([label,copy])=><div className="desk-row" key={label}><b>{label}</b><p>{copy}</p></div>)}</aside></section>
    <section id="projects" className="project-index"><header><span>SELECTED WORK</span><span>02 ITEMS</span></header>
      <Link href="/janitor" className="index-project"><div className="project-no">01</div><div className="project-copy"><small>WEB TOOL / ACTIVE</small><h2>Janitor Tools</h2><p>A visual profile editor built around Janitor&apos;s actual limits: import, edit, inspect, recover, validate, and export one usable About Me block.</p><span>OPEN TOOLBOX →</span></div><div className="project-terminal" aria-hidden="true"><div><i/>profile.css <b>VALID</b></div><code>.profile-about-me {'{'}</code><code>  color: #f2e7dc;</code><code>  border: 1px solid #c53c55;</code><code>{'}'}</code><em>semantic targets / no mystery hashes</em></div></Link>
      <Link href="/sans-simulator" className="index-project"><div className="project-no">02</div><div className="project-copy"><small>BROWSER GAME / PLAYABLE</small><h2>Sans Simulator</h2><p>A small Undertale-inspired boss fight with bones, blasters, touch controls, sound, and peer-to-peer lobbies.</p><span>PLAY IT →</span></div><div className="sans-shot"><Image src="/Images/sans_face_high_res.png" alt="Sans in the browser simulator" fill sizes="(min-width: 900px) 34vw, 100vw" className="object-cover object-top"/></div></Link>
    </section>
    <section className="about-strip"><p>Ten-plus years of Roblox Studio, then C++, Python, Luau, React, and whichever other tool gets the idea out of my head.</p><p>I care about timing, feedback, readable interfaces, and software that doesn&apos;t make you fight it.</p></section>
    <footer className="workfooter"><span>© {new Date().getFullYear()} PATCHIES</span><span>BUILT BY HAND, SLEEP SCHEDULE NOT INCLUDED</span></footer>
  </main>;
}
