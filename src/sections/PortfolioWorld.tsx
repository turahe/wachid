import { useEffect, useRef } from 'react'
import { mountScrollWorld, type SwHandle, type SwSection } from '@/scroll-world/mountScrollWorld'

const STILLS = '/scroll-world/stills'
const VID = '/scroll-world/vid'

export default function PortfolioWorld() {
  const ref = useRef<HTMLDivElement | null>(null)
  const handleRef = useRef<SwHandle | null>(null)

  useEffect(() => {
    if (!ref.current) return
    const slug = (name: string) => ({
      still: `${STILLS}/still_${name}.png`,
      stillMobile: `${STILLS}/still_${name}-m.png`,
      clip: `${VID}/${name}.mp4`,
      clipMobile: `${VID}/${name}-m.mp4`,
    })

    const sections: SwSection[] = [
      {
        id: 'terminal',
        label: 'Terminal',
        accent: '#F59E0B',
        eyebrow: '01 / Network',
        title: 'Systems start at a prompt.',
        body:
          "A blinking cursor, a whoami, a directory. Everything that ships begins when someone sits down and types. There's no dashboard without the terminal.",
        tags: ['Linux', 'zsh', 'SSH', 'tmux'],
        scroll: 1.6,
        linger: 0.4,
        ...slug('01_terminal'),
      },
      {
        id: 'code',
        label: 'Code → System',
        accent: '#00C8E8',
        eyebrow: '02 / Code',
        title: 'From function call to fleet.',
        body:
          'A typed function becomes a request becomes a message on a queue becomes a job running three hundred miles away. The stack is the story — and I write every layer of it.',
        tags: ['TypeScript', 'Go', 'Rust', 'Caches', 'Queues'],
        scroll: 1.5,
        linger: 0.45,
        ...slug('02_code_to_system'),
      },
      {
        id: 'architecture',
        label: 'Architecture',
        accent: '#8B5CF6',
        eyebrow: '03 / Architecture',
        title: 'Every arrow is a decision.',
        body:
          'Clients, gateways, services, workers, caches, queues, databases. Lines on a whiteboard until they carry production traffic. I draw the lines that don\'t wake anyone up at 3am.',
        tags: ['Distributed systems', 'Event-driven', 'SLOs', 'Fault tolerance'],
        scroll: 1.5,
        linger: 0.5,
        ...slug('03_architecture'),
      },
      {
        id: 'infra',
        label: 'Infrastructure',
        accent: '#F59E0B',
        eyebrow: '04 / Infrastructure',
        title: 'What never breaks when you sleep.',
        body:
          'Racks, networks, observability, redundant failover. The invisible layer nobody thanks you for — until it saves the launch. I build it, and I wake up rested.',
        tags: ['Kubernetes', 'Terraform', 'Observability', 'CI/CD'],
        scroll: 1.55,
        linger: 0.45,
        ...slug('04_invisible_infra'),
      },
      {
        id: 'ai',
        label: 'AI Engineering',
        accent: '#00C8E8',
        eyebrow: '05 / AI Engineering',
        title: 'Model → inference → product.',
        body:
          'GPU clusters, inference nodes, vector DBs, retrieval flows. I don\'t just train or prompt — I close the loop from model weights to a user-visible feature that scales.',
        tags: ['RAG', 'Vector DBs', 'Inference', 'GPU orchestration'],
        scroll: 1.6,
        linger: 0.5,
        ...slug('05_ai_engineer'),
      },
      {
        id: 'projects',
        label: 'Projects',
        accent: '#22C55E',
        eyebrow: '06 / Projects',
        title: 'Delivered, in production.',
        body:
          'Three case studies of work that shipped real traffic, real uptime, real cost savings. Every card links to code, writeups, and measurable outcomes.',
        tags: ['Case studies', 'OSS', 'Shipped'],
        scroll: 1.6,
        linger: 0.4,
        ...slug('06_projects'),
      },
      {
        id: 'contact',
        label: 'Contact',
        accent: '#8B5CF6',
        eyebrow: '07 / Contact',
        title: 'Looking for builders.',
        body:
          'If you\'re staffing a senior systems role or shipping hard infrastructure, the inbox is open. No cold pitches. No recruiters with spreadsheets.',
        tags: ['Hiring managers', 'Staff-level roles', 'Portfolio reviews'],
        scroll: 1.7,
        linger: 0.55,
        cta: {
          primary: { label: 'Email me', href: 'mailto:wachid@outlook.com' },
        },
        ...slug('07_contact'),
      },
    ]

    const connectors = [
      `${VID}/conn_01_02.mp4`,
      `${VID}/conn_02_03.mp4`,
      `${VID}/conn_03_04.mp4`,
      `${VID}/conn_04_05.mp4`,
      `${VID}/conn_05_06.mp4`,
      `${VID}/conn_06_07.mp4`,
    ]
    const connectorsMobile = [
      `${VID}/conn_01_02-m.mp4`,
      `${VID}/conn_02_03-m.mp4`,
      `${VID}/conn_03_04-m.mp4`,
      `${VID}/conn_04_05-m.mp4`,
      `${VID}/conn_05_06-m.mp4`,
      `${VID}/conn_06_07-m.mp4`,
    ]

    handleRef.current = mountScrollWorld(ref.current, {
      brand: { name: 'Nur Wachid', href: '#/world' },
      cta: { label: 'Email me', href: 'mailto:wachid@outlook.com' },
      extraLinks: [{ label: 'Blog', href: '/blog' }],
      hint: 'scroll to fly through',
      nav: true,
      atmosphere: true,
      diveScroll: 1.3,
      connScroll: 0.95,
      crossfade: 0.14,
      sections,
      connectors,
      connectorsMobile,
    })

    return () => {
      handleRef.current?.destroy()
      handleRef.current = null
    }
  }, [])

  return (
    <div className="min-h-screen bg-[var(--color-bg,#050505)] text-[var(--color-text,#F5F5F5)]">
      <a
        href="#sw-top"
        className="sr-only font-display focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-[var(--color-text,#F5F5F5)] focus:px-3 focus:py-2 focus:text-[var(--color-bg,#050505)]"
      >
        Skip to content
      </a>
      <div id="sw-top" ref={ref} className="w-full" />
    </div>
  )
}
