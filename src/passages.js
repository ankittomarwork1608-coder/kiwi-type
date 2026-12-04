export const PASSAGE_GROUPS = [
  {
    id: 'story',
    title: 'Story (Narrative)',
    variants: [
      'The old brass streetlamp flickered twice as Maya unlocked the bookshop door. Rain tapped softly against the glass while she set a fresh sheet of paper into the quiet typewriter on the oak counter, ready to write the opening line before sunrise.',
      'Halfway up the misty ridge, Leo spotted a glowing lantern beside the stone trail. He checked his compass, tightened his pack straps, and stepped forward into the cool mountain air where every footstep echoed like a steady drumbeat.',
      'At midnight, the harbor clock struck twelve and the last ferry pulled away from Pier 4. Nora watched the neon reflections ripple across the dark water, knowing the envelope in her coat pocket held the map they had searched for all summer.',
      'Inside the quiet observatory, glass lenses caught the first silver light of dawn. Arjun adjusted the brass dials with practiced patience, logging each star coordinate into his leather notebook before the morning clouds rolled across the valley.',
      'A stray orange cat sat calmly on the station bench as the express train hissed to a stop. Clara adjusted her satchel, stepped onto the platform, and smiled as the autumn wind carried the warm scent of roasted chestnuts down the street.',
      'Every Friday evening, the corner bakery turned off its neon sign and left a warm loaf on the porch for the night watchman. Nobody ever spoke about the arrangement, yet the tin lantern always glowed a little brighter after nine.'
    ]
  },
  {
    id: 'focus-flow',
    title: 'Focused Practice',
    variants: [
      'Steady rhythm beats raw speed. Keep your eyes on the next word and let accuracy lead.',
      'Calm hands and even breathing turn tricky sentences into effortless flow across the keyboard.',
      'Notice each slip without rushing. Smooth recovery keeps both your accuracy and confidence high.',
      'Good posture and light keystrokes prevent fatigue so your pace stays consistent from start to finish.',
      'Treat every word as a clean beat. When your cadence settles, speed rises without extra effort.',
      'Focus on landing each letter cleanly rather than chasing the clock on every single line.'
    ]
  },
  {
    id: 'short-warmup',
    title: 'Quick Warmup (Short)',
    variants: [
      'Small daily habits compound into lasting skill.',
      'Sharp focus turns every keystroke into progress.',
      'Light fingers move faster than heavy force.',
      'Clean accuracy today builds effortless speed tomorrow.',
      'Keep your eyes ahead and trust the home row.',
      'One calm minute of practice sets the tone.'
    ]
  },
  {
    id: 'debug-mindset',
    title: 'Debugging Mindset',
    variants: [
      'Read the error message twice, check your assumptions once, and test the smallest change first.',
      'Reproduce the bug reliably before editing code, then verify the fix with a clean test case.',
      'When a layout breaks unexpectedly, inspect the simplest state change that happened right before it.',
      'Isolate one variable at a time so every test run teaches you something concrete about the system.',
      'Logs tell the truth about what actually executed, while guesses only describe what we hoped happened.',
      'A five-minute check of inputs and edge cases often saves an hour of chasing phantom symptoms.'
    ]
  },
  {
    id: 'numbers-punct',
    title: 'Mixed Symbols & Case',
    variants: [
      'Version 2.4 shipped at 9:15 AM! Check logs #12 and #18 before Friday, December 4.',
      'Order #4092-B confirmed for 14:30 UTC; verify SKU [AX-77] and notify Team Lead.',
      'Release v3.10 passed 98.5% of checks! Review Ticket #84 & Milestone "Launch" today.',
      'Flight EK-204 departs Gate B7 at 06:45 AM; confirm Seat 14A & Baggage Tag #991.',
      'Server Node-03 reached 99.95% uptime in Q4! Alert ops@team.io if CPU > 85%.',
      'Lab Sample #518-K recorded 24.6 C at 11:05 PM; archive under Folder [2026-Q4].'
    ]
  },
  {
    id: 'clean-code',
    title: 'Readable Code',
    variants: [
      'Clear names and short functions help teammates understand intent without guessing.',
      'Extract shared logic early so edge cases stay handled in one reliable place.',
      'Comments should explain why a tricky decision exists, not repeat what the code already says.',
      'Small, predictable modules are easier to test, refactor, and hand off under tight deadlines.',
      'Return early from guard clauses to keep the main execution path shallow and easy to follow.',
      'Consistent formatting removes visual noise so reviewers can focus on correctness and edge cases.'
    ]
  },
  {
    id: 'code-js',
    title: 'JavaScript Snippet',
    variants: [
      'const rate = total > 0 ? Math.round((hits / total) * 100) : 0; return `${rate}%`;',
      'const sorted = items.filter((x) => x.active).sort((a, b) => b.score - a.score);',
      'export function clamp(val, min, max) { return Math.min(max, Math.max(min, val)); }',
      'const avg = nums.length ? nums.reduce((acc, n) => acc + n, 0) / nums.length : 0;',
      'const byId = Object.fromEntries(users.map((u) => [u.id, u.name.trim()]));',
      'if (!cache.has(key)) { cache.set(key, computeValue(key)); } return cache.get(key);'
    ]
  },
  {
    id: 'tricky-letters',
    title: 'Tricky Letters Drill',
    variants: [
      'Quickly pack five dozen boxes with bright quartz jugs and vivid onyx lamps.',
      'Jazzy fox cubs jumped quickly over six warm velvet blankets near the plaza.',
      'Quietly waxing heavy bronze plaques kept six vivid knights busy until dusk.',
      'Zany wizards quickly mixed five jugs of bright quartz elixir by the dock.',
      'Vexed judges quickly scrutinized five dozen waxy amber bowls on the shelf.',
      'Briskly packing sixty-four velvet boxes amazed the quiet jazz quartet.'
    ]
  },
  {
    id: 'punctuation-drill',
    title: 'Punctuation & Numbers',
    variants: [
      'Sprint #3: 45% faster, 0 regressions; check docs (Section 7-B) at 10:30 AM.',
      'Budget: $1,250.50 (net); 12/04/2026 deadline — confirm items #4, #9, and #15!',
      'Port 8080 -> 3000: latency dropped from 42.8ms to 11.4ms (73% improvement).',
      'Step 1: run "npm run build" (0 errors); Step 2: verify [100%] pass rate!',
      'Metrics @ 14:00: 78 WPM, 98.4% accuracy, 0 timeouts; target >= 95.0%.',
      'Invoice #772-A: 12 units @ $19.95/each = $239.40 (tax-exempt, code: EX-09).'
    ]
  },
  {
    id: 'long-endurance',
    title: 'Endurance Paragraph (Long)',
    variants: [
      'Consistent practice builds muscle memory faster than rushing through easy lines. When you notice a repeated slip on a specific letter, slow down for two words, restore your cadence, and finish strong.',
      'Great typists rarely look down because their fingers remember the distance from the home row to every corner key. Trust that quiet map, keep your posture relaxed, and let accuracy carry your speed higher each week.',
      'Longer passages test whether your rhythm holds steady when sentences shift from simple words to numbers and punctuation. Breathe evenly, keep your eyes one word ahead, and maintain a clean streak to the final period.',
      'Building real speed on the keyboard is much like learning an acoustic instrument. Short daily sessions with deliberate attention to tricky finger transitions always outperform rare marathon sessions filled with hurried mistakes.',
      'Every time you catch a recurring error in your analytics dashboard, you turn a hidden habit into something you can fix. Practice that specific letter combination slowly for five lines, and watch your overall streak climb.',
      'When a passage stretches across several sentences, resist the urge to sprint through the opening line. Pace yourself like a distance runner, keep your shoulders loose, and aim for smooth transitions between every word.'
    ]
  }
];

export function pickVariantIndex(group, excludeIndex = -1) {
  if (!group || !Array.isArray(group.variants) || group.variants.length <= 1) {
    return 0;
  }
  const choices = group.variants
    .map((_, idx) => idx)
    .filter((idx) => idx !== excludeIndex);
  return choices[Math.floor(Math.random() * choices.length)] || 0;
}
