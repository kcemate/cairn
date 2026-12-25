(() => {
  'use strict';

  const STORAGE_KEY = 'gt-v4-sunlit';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 14; // r=14 => ~87.96

  // =========================================================================
  // Module 1 Curriculum — First Principles (5 Crisp Single-Story PDF Stones)
  // =========================================================================

  const FP_SESSIONS = [
    {
      id: 'fp-late-morning',
      module: 'first-principles',
      step: 1,
      title: 'Ask Why Until You Hit the Bottom',
      scenario: 'Late for Work Every Morning',
      domain: 'Personal',
      hook: 'Dig past "I need a louder alarm" to a five-second fix.',
      icon: 'clock',
      story:
        'You arrive late to work three mornings a week. Buying a louder alarm clock or blaming your personality has not changed a thing.',
      tool: 'whys',
      whys: [
        { tag: 'Problem', text: 'Late for work three mornings a week' },
        { tag: 'Why #1', text: 'I leave the front door ten minutes late' },
        { tag: 'Why #2', text: 'I spend ten minutes hunting for keys, wallet, and badge' },
        { tag: 'Root cause', text: 'Keys and badge have no fixed spot when I walk home' }
      ],
      blocks: [
        {
          id: 'lm-1',
          text: "I'm just naturally disorganized—that's simply part of my personality.",
          kind: 'habit',
          tone: 'coral',
          aha: 'Labels feel true—like "I am bad at maths" after one bad test at age 12—but they are unchecked assumptions.'
        },
        {
          id: 'lm-2',
          text: 'Buying a louder alarm clock or waking up 30 minutes earlier will solve it.',
          kind: 'habit',
          tone: 'butter',
          aha: 'Fixing the surface symptom just gives you thirty extra minutes to lose your keys.'
        },
        {
          id: 'lm-3',
          text: 'I actually lose eight to ten minutes each morning hunting for keys, wallet, and badge.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground. Only count something as a fact if you can verify it yourself.'
        },
        {
          id: 'lm-4',
          text: 'Every busy adult has chaotic mornings—there is no simple fix.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Assuming "everyone deals with this" stops you from testing a tiny fix right by the door.'
        },
        {
          id: 'lm-5',
          text: 'My keys, wallet, and badge have no single landing spot when I walk inside.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground. Stop asking "why?" the moment you hit something you can change directly.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Set three louder alarms 30 minutes earlier and try harder to rush out the door',
          sub: 'Push harder on willpower without fixing the bottleneck.',
          correct: false,
          feedback: 'Waking up earlier does not give your keys a home—you still hunt for them groggier.'
        },
        {
          id: 'b',
          title: 'Put one bowl right beside the front door and drop keys, wallet, and badge in it the second you walk home',
          sub: 'Removes the exact root cause in five seconds a day.',
          correct: true
        },
        {
          id: 'c',
          title: 'Download a morning-routine app and build a 12-step weekday checklist',
          sub: 'Add a complex system on top of a simple friction.',
          correct: false,
          feedback: 'A 12-step app adds more work when one bowl solves the real cause directly.'
        }
      ],
      takeaway:
        'When a problem keeps happening, ask "why?" until you hit one concrete thing you can change directly.'
    },
    {
      id: 'fp-friday-report',
      module: 'first-principles',
      step: 2,
      title: 'Compare It to the Minimum',
      scenario: 'The 10-Page Friday Report',
      domain: 'Work',
      hook: 'Three hours every Friday for three numbers your boss checks.',
      icon: 'compass',
      story:
        'Every Friday afternoon you spend over three hours writing and formatting a 10-page team report—even though your manager only checks three numbers on page one.',
      blocks: [
        {
          id: 'fr-1',
          text: 'The Friday update must be a 10-page report because the person before me built it that way.',
          kind: 'habit',
          tone: 'coral',
          aha: "Like cutting both ends off a ham because Grandmother's pan was too small three generations ago—inherited limits outlive their reason."
        },
        {
          id: 'fr-2',
          text: 'Asking "why do we still write ten pages?" will make me look lazy or naive.',
          kind: 'habit',
          tone: 'butter',
          aha: 'Expect to feel awkward asking the basic question—and notice how often nobody actually has an answer.'
        },
        {
          id: 'fr-3',
          text: 'My manager only uses three numbers on page one to make Monday decisions.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground. Look at what actually does the real job, not what fills the page.'
        },
        {
          id: 'fr-4',
          text: 'Longer, denser reports prove I am working hard and understand every detail.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Feynman’s rule: extra pages and fancy wording often hide clarity instead of proving understanding.'
        },
        {
          id: 'fr-5',
          text: 'Pulling those three checked numbers and two short notes takes twenty minutes.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground. Now you have the true minimum to compare against your three-hour routine.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Keep all ten pages, but build a faster template to trim writing time from three hours to two',
          sub: 'Optimize the inherited format.',
          correct: false,
          feedback: 'Making nine unread pages faster still wastes two hours every Friday.'
        },
        {
          id: 'b',
          title: 'Ask your manager if a 20-minute, 3-number summary covers what they need—and drop the nine unused pages',
          sub: 'Matches the smallest version that still does the job.',
          correct: true
        },
        {
          id: 'c',
          title: 'Quietly stop sending the report next Friday without mentioning it',
          sub: 'Drop the output without checking the real need.',
          correct: false,
          feedback: 'Your manager still genuinely needs those three numbers—keep the minimum, drop the padding.'
        }
      ],
      takeaway:
        'For anything eating hours every week, find the smallest version that still does the job—then ask why you are doing more.'
    },
    {
      id: 'fp-mark-fit',
      module: 'first-principles',
      step: 3,
      title: 'Rebuild From Solid Ground',
      scenario: 'Mark\'s "No Time to Get Fit"',
      domain: 'Personal',
      hook: 'Six hours a week at the gym vs. one hour at home.',
      icon: 'bolt',
      story:
        'Mark says he has no time to get fit. When he pictures getting fit, he sees driving to a gym, changing, working out for an hour, and showering—six hours a week he does not have.',
      blocks: [
        {
          id: 'mf-1',
          text: 'Getting fit requires a gym membership, a commute, and one-hour workouts four days a week.',
          kind: 'habit',
          tone: 'butter',
          aha: 'Mark copied the standard gym package (~6 hours/week), then concluded getting fit was impossible.'
        },
        {
          id: 'mf-2',
          text: 'Muscles grow stronger from progressive resistance—they do not know whether you are in a gym or at home.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground. Aristotle’s first principle: question every belief except the physical facts at the bottom.'
        },
        {
          id: 'mf-3',
          text: 'A 20-minute home workout is too short to count as real fitness.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Your body responds to consistent resistance and effort, not commute time or monthly fees.'
        },
        {
          id: 'mf-4',
          text: 'Your heart gets stronger whenever you push steady effort a few times each week.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground. Once you have the real facts, design your answer from them alone.'
        },
        {
          id: 'mf-5',
          text: 'It is better to wait until next quarter when work slows down and six gym hours open up.',
          kind: 'habit',
          tone: 'peach',
          aha: 'Waiting for six free hours guarantees doing zero movement all season.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Join a 24-hour gym closer to the office and promise to wake up at 5 AM four days a week',
          sub: 'Keep the 6-hour package and try to force it in.',
          correct: false,
          feedback: 'Squeezing a 6-hour routine into a full week usually snaps by week three.'
        },
        {
          id: 'b',
          title: 'Rebuild from the facts: 20 minutes of progressive bodyweight strength at home, 3 times a week (1 hour total)',
          sub: 'What Mark did—turning a 6-hour barrier into a 1-hour habit.',
          correct: true
        },
        {
          id: 'c',
          title: 'Book an expensive personal trainer once a month so at least one workout feels intense',
          sub: 'Trade steady repetition for one big session.',
          correct: false,
          feedback: 'Muscles and cardio respond to weekly repetition, not one brutal hour a month.'
        }
      ],
      takeaway:
        'Strip a "no time" problem down to physical facts, then rebuild from scratch—Mark turned a 6-hour obstacle into 1 hour a week at home.'
    },
    {
      id: 'fp-sara-course',
      module: 'first-principles',
      step: 4,
      title: 'Find the Real Goal',
      scenario: "Sara's $40,000 Course",
      domain: 'Work',
      hook: 'A two-year marketing degree vs. proof she can win customers.',
      icon: 'scale',
      story:
        'Sara works in customer service and wants to switch into marketing. She assumes she needs to borrow $40,000 and spend two years earning a marketing qualification first.',
      blocks: [
        {
          id: 'sc-1',
          text: 'To move from customer service into marketing, I need a $40,000, two-year qualification first.',
          kind: 'habit',
          tone: 'coral',
          aha: 'People do not want a drill—they want a hole in the wall. A $40,000 degree is just one expensive drill.'
        },
        {
          id: 'sc-2',
          text: 'Hiring managers actually want proof that I can bring real customers through the door.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground. Always state the real goal without naming any specific degree or tool.'
        },
        {
          id: 'sc-3',
          text: 'Every job listing mentions a degree, so no manager will interview me without one.',
          kind: 'habit',
          tone: 'butter',
          aha: 'Job listings copy standard templates—concrete, measured customer results jump straight past checklists.'
        },
        {
          id: 'sc-4',
          text: 'A local business would gladly let me run a small, real marketing campaign for free.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground. Real clicks, real leads, and measured results beat classroom case studies.'
        },
        {
          id: 'sc-5',
          text: 'Taking out loans for two years of classes is the safest, most respectable route.',
          kind: 'habit',
          tone: 'peach',
          aha: 'Copying the respectable route can cost $40,000 and two years before you even prove you enjoy the work.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Take a student loan for the two-year marketing qualification so her resume looks traditional',
          sub: 'Buy the most expensive drill on the shelf.',
          correct: false,
          feedback: 'You spend $40,000 and two years without yet having a single live campaign result.'
        },
        {
          id: 'b',
          title: 'Spend six months collecting five online badges before talking to any real business',
          sub: 'Swap one set of certificates for another.',
          correct: false,
          feedback: 'Certificates still lack what hiring managers actually care about: proof you won real customers.'
        },
        {
          id: 'c',
          title: 'Run a free marketing campaign for a local business, measure the customers it brings in, and bring that proof to interviews',
          sub: 'What Sara did—hitting the real goal directly at almost zero cost.',
          correct: true
        }
      ],
      takeaway:
        'Write down the real goal without naming a tool. Sara skipped a $40,000 course by bringing proof she could win real customers.'
    },
    {
      id: 'fp-cake-test',
      module: 'first-principles',
      step: 5,
      title: 'Test Before You Trust It',
      scenario: 'The $30 Home Cake Plan',
      domain: 'Work',
      hook: 'Check the one risky belief cheaply before quitting your job.',
      icon: 'sun',
      story:
        'Friends rave about your homemade cakes, and you are tempted to quit your job and rent a kitchen to sell them for $30 each. First check the 3 Gates—then peel the plan.',
      tool: 'gates',
      gates: [
        { id: 'stuck', label: 'Stuck on usual answers', reason: 'Standard bakery leases cost far too much to copy blindly.' },
        { id: 'big', label: 'Big & hard to undo', reason: 'Quitting a steady paycheck and signing a lease is expensive to reverse.' },
        { id: 'copied', label: 'Everyone copies without knowing why', reason: 'Many food founders build a brand and storefront before proving buyers will pay $30.' }
      ],
      blocks: [
        {
          id: 'ct-1',
          text: 'Friends love my cakes for free, so local strangers will gladly pay $30 each.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Compliments from friends are free. Real strangers paying $30 is the untested belief your whole plan depends on.'
        },
        {
          id: 'ct-2',
          text: 'To launch properly, I need to quit my job, rent a kitchen, and print full packaging first.',
          kind: 'habit',
          tone: 'butter',
          aha: 'Like Elon Musk splitting a rocket into raw materials (~2% of the price), separate essential costs from borrowed overhead.'
        },
        {
          id: 'ct-3',
          text: 'My entire business plan fails if local shoppers will not actually pay $30 for a cake.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground. Find the single belief your plan rests on most—and test that one first.'
        },
        {
          id: 'ct-4',
          text: 'Selling from a small weekend market table looks amateur compared to a real storefront.',
          kind: 'habit',
          tone: 'coral',
          aha: 'A cheap weekend test protects your paycheck; a polished storefront built on a guess risks everything.'
        },
        {
          id: 'ct-5',
          text: 'I can bake twenty cakes and test real $30 sales at a weekend market for under $150.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground. One Saturday of real strangers handing over $30 beats six months of guessing.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Quit your job, sign a commercial kitchen lease, and launch with paid ads next month',
          sub: 'Bet everything before testing the core belief.',
          correct: false,
          feedback: 'If shoppers hesitate at $30, you are locked into rent with no paycheck.'
        },
        {
          id: 'b',
          title: 'Post a poll to 50 friends asking if they would theoretically buy a $30 cake',
          sub: 'Gather polite opinions instead of real behavior.',
          correct: false,
          feedback: 'Friends say yes in polls far more easily than strangers pull out $30 cash.'
        },
        {
          id: 'c',
          title: 'Bake a small batch and test real $30 sales at a weekend market a few Saturdays before quitting your job',
          sub: 'Proves the riskiest belief cheaply while keeping your safety net.',
          correct: true
        }
      ],
      takeaway:
        'Find the one belief your new plan depends on most, and test it in a small, cheap way before you commit.'
    }
  ];

  // =========================================================================
  // Module 2 Curriculum — Second-Order Thinking (5 Single-Story Stones)
  // =========================================================================

  // =========================================================================
  // Module 1B Curriculum — First Principles Part 2: Mastery (5 Iconic Stones)
  // =========================================================================

  const FP2_SESSIONS = [
    {
      id: 'fp2-wright-number',
      module: 'first-principles-part-2',
      step: 1,
      title: 'Check the Source, Not the Crowd',
      scenario: "The Wright Brothers' 140-Year Number",
      domain: 'Work',
      hook: 'Every textbook copied a 1759 number—until a 6-foot wooden wind tunnel proved it wrong.',
      icon: 'compass',
      story:
        'In 1901, Wilbur and Orville Wright built a glider using the same lift formula every engineer trusted. It lifted only a third as much as the books promised—because every book had copied John Smeaton’s 1759 number for 140 years.',
      tool: 'frhg',
      frhgClaims: [
        {
          id: 'c1',
          text: 'Moving air pushes on a flat wing at Smeaton’s printed 1759 number—every textbook cites it.',
          answer: 'G',
          note: 'Guess (G)! A printed number copied for 140 years feels like a fact until you measure it yourself.'
        },
        {
          id: 'c2',
          text: 'A day has twenty-four hours—no schedule can add a twenty-fifth.',
          answer: 'F',
          note: 'Checked Fact (F)! Nature fixes this—you work around it, not against it.'
        },
        {
          id: 'c3',
          text: 'Ten colleagues told me the contract requires a two-year minimum, though I have not read it.',
          answer: 'G',
          note: 'Guess (G)! Hearing the same claim from ten people is still one source until you read the actual text.'
        },
        {
          id: 'c4',
          text: 'You read Clause 4 of the written contract yourself: it requires 30 days’ notice, not 90.',
          answer: 'R',
          note: 'Written Rule (R)! Because you read the exact wording yourself, you know what it truly requires.'
        }
      ],
      blocks: [
        {
          id: 'wb-1',
          text: 'If ten experts and every printed textbook repeat the same lift number, it must be true.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Hearing the same claim from ten people is not checking—all ten may have heard it from the same 1759 source.'
        },
        {
          id: 'wb-2',
          text: 'Our glider barely lifted because building aeroplanes simply takes a massive government budget.',
          kind: 'habit',
          tone: 'butter',
          aha: 'Jumping to a copied excuse ("it costs too much") hides the broken number inside the formula.'
        },
        {
          id: 'wb-3',
          text: 'Field measurements on our 1901 glider show actual lift is far below the published table.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground (F). Direct measurements you took yourself outrank 140 years of copied print.'
        },
        {
          id: 'wb-4',
          text: 'Wait until university professors publish a revised aerodynamics textbook before trying again.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Copying waits for permission. Checking goes straight to the source.'
        },
        {
          id: 'wb-5',
          text: 'A six-foot wooden box with a fan can test 200 small model wings in one autumn for almost nothing.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground (F). The Wrights built their own wind tunnel, got true numbers, and flew in 1903.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Ask ten more veteran glider builders which printed lift table they rely on',
          sub: 'Survey the crowd to build confidence in the standard formula.',
          correct: false,
          feedback: 'All ten may have read the same printed source. Crowd agreement is not a check.'
        },
        {
          id: 'b',
          title: 'Build a cheap six-foot wind tunnel, measure 200 model wings yourself, and redesign from your own numbers',
          sub: 'Go straight to the physical source instead of trusting copied print.',
          correct: true
        },
        {
          id: 'c',
          title: 'Keep the 1759 formula and simply make the glider wings twice as big to compensate',
          sub: 'Patch the symptom while leaving the wrong number untouched.',
          correct: false,
          feedback: 'Scaling up a broken assumption makes the craft heavier and harder to control.'
        }
      ],
      takeaway:
        'To check a belief, go to its source—measure it, read the document, or ask the decision-maker. Ten people repeating one source is still zero checks.'
    },
    {
      id: 'fp2-mclean-container',
      module: 'first-principles-part-2',
      step: 2,
      title: 'Strip the Solution From the Goal',
      scenario: "Malcom McLean's Shipping Container",
      domain: 'Work',
      hook: 'Cut port loading from $5.83 a ton to 16¢ by asking what the goal is actually for.',
      icon: 'stack',
      story:
        'In the 1950s, shipping lines tried to run ships faster and cheaper—yet ships still sat at docks for days while crews loaded crates one by one at $5.83 a ton. Trucking owner Malcom McLean asked a simpler question.',
      tool: 'goal',
      goalRungs: [
        {
          id: 'r0',
          tag: 'Too Early',
          text: 'Run ships more cheaply',
          note: 'Too early! "Ships" hides the standard method right inside your goal, trapping you inside old fixes.'
        },
        {
          id: 'r1',
          tag: 'Still a Method',
          text: 'Load crates onto ships faster',
          note: 'Still too narrow! You are still assuming workers must unpack and restack individual crates at the port.'
        },
        {
          id: 'r2',
          tag: 'Stop Here ✓',
          text: 'Get goods from factory to customer for less',
          sweetSpot: true,
          note: 'Real Goal ✓! It tells you exactly how to measure success—with zero method or vehicle named inside it.'
        },
        {
          id: 'r3',
          tag: 'Too Far',
          text: 'Make commerce happy and prosperous',
          note: 'Too far! Like "to be happy", it is true but gives you nothing concrete to measure or design.'
        }
      ],
      blocks: [
        {
          id: 'mc-1',
          text: 'We are in the shipping business, so our goal is to make ships faster and cheaper to run.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Check the nouns in your goal: naming "ships" locks you into the standard solution.'
        },
        {
          id: 'mc-2',
          text: 'Cargo has always been unloaded crate by crate from trucks and stacked by hand in the ship hold.',
          kind: 'habit',
          tone: 'butter',
          aha: 'A three-sign copy: everyone does it, it feels like common sense, and it is "how shipping is supposed to work".'
        },
        {
          id: 'mc-3',
          text: 'Most of the $5.83-a-ton cost and days of delay happen while handling individual crates at the port.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground (F). Splitting the cost on paper shows the biggest number is sitting right on the dock.'
        },
        {
          id: 'mc-4',
          text: 'The customer only cares that goods arrive safely from the factory for less money—not how they are packed.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground (F). A solution-free goal frees you to pack one sealed metal box at the factory.'
        },
        {
          id: 'mc-5',
          text: 'Truck trailers belong on highways and ships belong at sea—mixing the two breaks industry custom.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Custom can change. Lifting the trailer box straight off its wheels onto a ship dropped loading to 16 cents a ton.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Design faster diesel engines and hire larger dock crews to load crates quicker',
          sub: 'Optimize the standard ship-running solution.',
          correct: false,
          feedback: 'Faster ships still sit idle at port paying $5.83 a ton to stack individual crates.'
        },
        {
          id: 'b',
          title: 'Pack goods into sealed metal trailer boxes at the factory and crane the whole box onto ships and trucks',
          sub: 'Stop handling items one by one—cut loading from $5.83 to 16¢ a ton.',
          correct: true
        },
        {
          id: 'c',
          title: 'Ask "what is it for?" six more times until the goal is "make customers happy"',
          sub: 'Keep zooming out until the mission sounds inspiring.',
          correct: false,
          feedback: 'Going too far gives you a slogan instead of a measurable goal you can build toward.'
        }
      ],
      takeaway:
        'Write your goal with no product, tool, or method hiding inside it—and stop at the last answer that still tells you what success looks like.'
    },
    {
      id: 'fp2-fosbury-flop',
      module: 'first-principles-part-2',
      step: 3,
      title: 'Sort Nature, Rules & Leftover Habits',
      scenario: 'Dick Fosbury & the 1968 High Jump',
      domain: 'Personal',
      hook: 'The sand pit was gone for years, yet almost everyone still jumped as if landing hurt.',
      icon: 'spark',
      story:
        'For decades, high jumpers crossed the bar feet-first or face-down so they would not injure their backs in sand pits. When thick foam mats replaced sand in the 1960s, the reason vanished—yet almost nobody changed.',
      tool: 'limit',
      limitBranches: [
        {
          id: 'gone',
          cond: 'Reason is gone',
          action: 'Drop the limit',
          note: 'Thick foam mats replaced sand pits, so landing on your back no longer hurt. Dropping the leftover habit won Olympic gold.'
        },
        {
          id: 'applies',
          cond: 'Reason still applies',
          action: 'Keep it as a fact',
          note: 'Gravity pulling you down (Nature) and taking off from one foot (Written Rule) still apply—build around them.'
        },
        {
          id: 'unknown',
          cond: 'No reason found',
          action: 'Ask, then test',
          note: 'Do not assume there is no reason! Ask the person who has been there longest: "What was the reason for doing it this way?"'
        }
      ],
      blocks: [
        {
          id: 'ff-1',
          text: 'Every serious high jumper crosses the bar face-down or feet-first—going backwards looks ridiculous.',
          kind: 'habit',
          tone: 'coral',
          aha: 'People copy what they see, not why it started. When the reason disappears, the habit marches on.'
        },
        {
          id: 'ff-2',
          text: 'Gravity pulls every jumper back down to earth after takeoff.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground (Nature). What nature fixes cannot be negotiated—your technique must work with physics.'
        },
        {
          id: 'ff-3',
          text: 'The written rulebook only requires taking off from one foot—it says nothing about which way you face.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground (Written Rule). Reading the actual wording often reveals far more freedom than custom claims.'
        },
        {
          id: 'ff-4',
          text: 'Because nobody can explain why we still jump face-down, we should throw out all safety rules immediately.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Careful! Not knowing the reason does not prove there is none. Always check why a limit exists before dropping it.'
        },
        {
          id: 'ff-5',
          text: 'Thick foam landing mats now cushion a jumper’s shoulders safely on every landing.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground (Checked Fact). The old sand-pit reason is gone—clearing backwards keeps your center of mass lower.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Keep training the classic face-down straddle harder since Olympic champions still use it',
          sub: 'Copy proven form so you do not look strange at meets.',
          correct: false,
          feedback: 'You are optimizing a leftover sand-pit habit after foam mats removed its original reason.'
        },
        {
          id: 'b',
          title: 'Take off from two feet instead to jump even higher over the bar',
          sub: 'Ignore every rule and invent from scratch.',
          correct: false,
          feedback: 'Taking off from one foot is a real written rule (R), not a habit—violating it disqualifies the jump.'
        },
        {
          id: 'c',
          title: 'Keep the one-foot written rule, drop the leftover face-down habit, and test arching backwards onto the foam mat',
          sub: 'Follow nature + written rules, drop the expired custom.',
          correct: true
        }
      ],
      takeaway:
        'If a limit is not fixed by nature, a written rule you read, or your real goal, check why it started—if the reason is gone, drop it.'
    },
    {
      id: 'fp2-ohno-therefore',
      module: 'first-principles-part-2',
      step: 4,
      title: 'Catch the Two "Why?" Traps',
      scenario: "Taiichi Ohno's Stopped Factory Machine",
      domain: 'Work',
      hook: 'Don’t stop at blaming a person or "the economy"—read your chain backwards with "therefore".',
      icon: 'clock',
      story:
        'A Toyota factory machine stops dead. Stopping at the first answer just swaps a fuse; stopping at "someone was careless" or "management is cheap" fixes nothing. Trace five levels down—then read backwards with "therefore".',
      tool: 'whys',
      showTraps: true,
      whys: [
        { tag: 'Problem', text: 'The factory machine stopped running' },
        { tag: 'Why #1', text: 'It overloaded and blew a fuse' },
        { tag: 'Why #2', text: 'A bearing was not getting enough oil' },
        { tag: 'Why #3', text: 'The oil pump shaft was worn and rattling' },
        { tag: 'Root cause', text: 'The pump had no strainer, so metal scraps got inside' }
      ],
      thereforeChain: [
        'The pump had no strainer',
        'therefore metal scraps got inside',
        'therefore the pump shaft wore down',
        'therefore the bearing ran dry and overloaded',
        'therefore the fuse blew and stopped the machine ✓'
      ],
      blocks: [
        {
          id: 'oh-1',
          text: 'The machine stopped because an operator was careless during maintenance.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Trap #1: Stopping at a person only tells you who stood closest. Ask what made the mistake possible.'
        },
        {
          id: 'oh-2',
          text: 'Machines simply wear out in a tough economy where budgets are tight—nothing we can do.',
          kind: 'habit',
          tone: 'butter',
          aha: 'Trap #2: Stopping at a cause too big to change. Back up one step and find a cause you can change.'
        },
        {
          id: 'oh-3',
          text: 'Replacing the blown fuse restarts the machine today, so the problem is solved.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Stopping at Why #1 guarantees the fuse will blow again in a few months.'
        },
        {
          id: 'oh-4',
          text: 'Inspection shows metal scraps entered the unstrained oil pump and wore down its shaft.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground (F). Concrete, verified, and directly changeable.'
        },
        {
          id: 'oh-5',
          text: 'Reading the chain backwards with "therefore" confirms each link causes the next all the way to the blown fuse.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground (F). If any "therefore" step fails to follow, that exact link is where to look again.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Reprimand the floor operator and post a "Be More Careful" reminder sign beside the machine',
          sub: 'Hold the closest person accountable.',
          correct: false,
          feedback: 'Blaming a person leaves metal scraps flowing straight into the pump.'
        },
        {
          id: 'b',
          title: 'Stock extra fuses next to the machine so technicians can swap them in two minutes',
          sub: 'Make the surface symptom faster to patch.',
          correct: false,
          feedback: 'Fast fuse swaps treat Why #1 while the worn shaft keeps destroying the pump.'
        },
        {
          id: 'c',
          title: 'Fit a simple strainer onto the oil pump so metal scraps can never enter the shaft again',
          sub: 'Fix the verified, changeable root cause confirmed by the backward "therefore" test.',
          correct: true
        }
      ],
      takeaway:
        'Never stop asking "why?" at a person or a cause too big to change—and read your answers backwards with "therefore" to catch broken links.'
    },
    {
      id: 'fp2-feynman-chain',
      module: 'first-principles-part-2',
      step: 5,
      title: 'Shorten the Chain & Design a Small Test',
      scenario: "The 35% Plan & Feynman's Ice-Water Seal",
      domain: 'Work',
      hook: 'Ten 90% steps only give a 35% chance—test your make-or-break belief small and upfront.',
      icon: 'rocket',
      story:
        'A brilliant new 10-step plan where you are 90% sure of each step only has a 35% chance of working overall. And before the 1986 Challenger launch, one clamp and a glass of iced water could have tested the most critical belief in seconds.',
      tool: 'chain',
      blocks: [
        {
          id: 'fc-1',
          text: 'Our 10-step plan is rock solid because we are 90% confident in every single step.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Chances multiply: 0.9¹⁰ is only 35%! Fewer steps beat thinking harder about ten fragile ones.'
        },
        {
          id: 'fc-2',
          text: 'Start by testing the easiest belief on our list first so the team gets a quick win.',
          kind: 'habit',
          tone: 'butter',
          aha: 'A good test targets the belief your plan depends on MOST—even when another belief is easier to test.'
        },
        {
          id: 'fc-3',
          text: 'Write down what "go ahead" and "drop the route" look like BEFORE running the test.',
          kind: 'fact',
          tone: 'peach',
          aha: 'Solid ground (F). After weeks of work, you will try to explain away a bad test unless the threshold is written upfront.'
        },
        {
          id: 'fc-4',
          text: 'Ask people whether they WOULD pay for our new idea instead of asking them to actually pay.',
          kind: 'habit',
          tone: 'coral',
          aha: 'Saying "yes, I would pay" costs nothing. Test the belief directly—like Feynman clamping rubber in iced water.'
        },
        {
          id: 'fc-5',
          text: 'Keep the standard solution face-down while drafting three routes, then compare differences before spending.',
          kind: 'fact',
          tone: 'butter',
          aha: 'Solid ground (F). Comparing differences reveals whether the standard way is habit or protecting against a real risk.'
        }
      ],
      moves: [
        {
          id: 'a',
          title: 'Keep all 10 steps and spend three extra weeks polishing the slide deck until every step feels 95% sure',
          sub: 'Think harder about a long chain without testing it in reality.',
          correct: false,
          feedback: 'A long untested chain still multiplies hidden failure modes—cut steps first and test directly.'
        },
        {
          id: 'b',
          title: 'Cut the plan to 3 steps, write pass/fail numbers upfront, and run a cheap direct test of the riskiest belief this week',
          sub: 'Shorter chain + small direct test + pre-committed fail rule.',
          correct: true
        },
        {
          id: 'c',
          title: 'Run a quick survey asking 20 friends if they like the idea, then launch the full plan if most say yes',
          sub: 'Test the easiest belief with polite opinions.',
          correct: false,
          feedback: 'Polite "yes" answers cost nothing and leave your make-or-break belief completely untested.'
        }
      ],
      takeaway:
        'Cut fragile steps, test the belief your plan depends on most in a small cheap experiment, and write down your drop-it result before you run it.'
    }
  ];

  const SO_SESSIONS = [
    {
      id: 'so-and-then-what',
      module: 'second-order',
      step: 1,
      title: 'Ask "And Then What?"',
      scenario: 'Quitting on the Spot',
      domain: 'Personal',
      hook: 'Six weeks of rent saved and a resignation email drafted.',
      icon: 'ripple',
      story:
        'After a brutal Tuesday meeting, you have six weeks of rent saved and a resignation email sitting in your drafts. One click sends it tonight.',
      decision: 'Send the resignation email tonight with six weeks of savings',
      rows: [
        {
          label: 'Row 1 · 1st Order (Tonight)',
          prompt: 'What happens straight away if you hit send tonight?',
          choices: [
            {
              text: 'Your manager apologizes right away and fixes the whole team culture',
              valence: '+',
              correct: false,
              nudge: 'Hoping a sudden quit transforms a broken team overnight is wishful thinking.'
            },
            {
              text: 'A sudden wave of relief and control after months of tension',
              valence: '+',
              correct: true,
              aha: 'First-order relief feels loud and clean tonight. Most people stop thinking right here.'
            },
            {
              text: 'Instant regret—you feel zero relief even for five minutes',
              valence: '-',
              correct: false,
              nudge: 'Actually, Day 1 usually feels great—that brief high is exactly why rushed quits feel so tempting.'
            }
          ]
        },
        {
          label: 'Row 2 · 2nd Order (Weeks & months later)',
          prompt: 'And then what? Look six to eight weeks down the road.',
          choices: [
            {
              text: 'With your track record, recruiters line up strong offers inside two weeks',
              valence: '+',
              correct: false,
              nudge: 'Even strong candidates face 2–4 month interview loops once you include scheduling and offers.'
            },
            {
              text: 'Your manager probably counter-offers once they realize you are serious',
              valence: '+',
              correct: false,
              nudge: 'Even if they counter, staying after a dramatic walkout rarely repairs trust.'
            },
            {
              text: 'The job hunt drags past six weeks and your rent cushion starts running thin',
              valence: '-',
              correct: true,
              aha: 'Garrett Hardin: ask "and then what?" at least three times before any move you cannot easily undo.'
            }
          ]
        },
        {
          label: 'Row 3 · 3rd Order (Next year)',
          prompt: 'And then what? Look at the bottom row once savings run low.',
          choices: [
            {
              text: 'You accept a worse job in a hurry just to stop the savings drain',
              valence: '-',
              correct: true,
              aha: 'Urgency strips away your bargaining power—trading one bad Tuesday for a worse year.'
            },
            {
              text: 'The pause turns into a calm sabbatical with zero financial pressure',
              valence: '+',
              correct: false,
              nudge: 'Six weeks of rent buys breathing room for a month, not a stress-free sabbatical.'
            },
            {
              text: 'You easily negotiate 30% higher pay because you can start immediately',
              valence: '+',
              correct: false,
              nudge: 'Needing a paycheck next month makes it harder—not easier—to walk away from a lowball offer.'
            }
          ]
        }
      ],
      bottomInsight:
        'Row 1 offered instant relief tonight (+). Row 3 reveals taking a worse job in a hurry (-). Judge the move by Row 3 first.',
      moves: [
        {
          id: 'a',
          title: 'Send the email tonight while the frustration is fresh so you feel respected right away',
          sub: 'Follow the immediate emotional win.',
          correct: false,
          feedback: 'You trade one afternoon of relief for months of financial pressure.'
        },
        {
          id: 'b',
          title: 'Save the draft, build a three-month cushion, and interview quietly before giving notice',
          sub: 'Protects your Row 3 leverage so you leave on your own terms.',
          correct: true
        },
        {
          id: 'c',
          title: 'Give two weeks of notice tomorrow without another offer—trusting momentum to sort it out',
          sub: 'Slightly calmer exit, same six-week runway.',
          correct: false,
          feedback: 'Two extra weeks of pay still leaves you negotiating under a tight savings clock.'
        }
      ],
      takeaway:
        'Before any move you cannot easily undo, ask "and then what?" three times—and read the bottom row first.'
    },
    {
      id: 'so-side-effects',
      module: 'second-order',
      step: 2,
      title: 'Watch the Side Effects',
      scenario: 'The Fast-Ticket Bonus',
      domain: 'Work',
      hook: 'Paying support bonuses purely for closing tickets fast.',
      icon: 'waves',
      story:
        'Customer support queues are backed up. A manager proposes a monthly cash bonus for whichever agents close tickets the fastest.',
      decision: 'Pay support bonuses strictly for fastest ticket close times',
      rows: [
        {
          label: 'Row 1 · 1st Order (This week)',
          prompt: 'What shows up on the team dashboard in week one?',
          choices: [
            {
              text: 'Agents ignore the new bonus and keep working at their exact old pace',
              valence: '-',
              correct: false,
              nudge: 'People almost always respond quickly when real money is tied to a visible number.'
            },
            {
              text: 'Every complex customer bug gets diagnosed twice as thoroughly',
              valence: '+',
              correct: false,
              nudge: 'Paying only for speed pushes people toward shorter replies, not deeper digging.'
            },
            {
              text: 'Average ticket close time drops sharply right away',
              valence: '+',
              correct: true,
              aha: 'The dashboard turns green overnight. First-order thinking declares victory here and moves on.'
            }
          ]
        },
        {
          label: 'Row 2 · 2nd Order (Next month)',
          prompt: 'And then what? What is the easiest way to win that bonus?',
          choices: [
            {
              text: 'Agents give rushed replies and mark half-solved tickets closed to stay fast',
              valence: '-',
              correct: true,
              aha: 'Just like the Cobra Effect in Delhi: when you pay for one metric, people take the easiest shortcut to hit it.'
            },
            {
              text: 'Only the most thorough troubleshooters win while quality stays untouched',
              valence: '+',
              correct: false,
              nudge: 'Thorough fixes take longer—so a pure speed rule actually penalizes your most careful agents.'
            },
            {
              text: 'Customers stop writing in because replies are so brief',
              valence: '+',
              correct: false,
              nudge: 'A brief reply that misses the real fix makes customers write back louder, not quieter.'
            }
          ]
        },
        {
          label: 'Row 3 · 3rd Order (Next quarter)',
          prompt: 'And then what? What lands on the business next quarter?',
          choices: [
            {
              text: 'Support headcount costs fall permanently with happier customers',
              valence: '+',
              correct: false,
              nudge: 'Unresolved problems boomerang straight back into the queue—costing more staff hours, not fewer.'
            },
            {
              text: 'Frustrated customers reopen tickets, flood the queue, and cancel',
              valence: '-',
              correct: true,
              aha: 'You can never do just one thing. The quick speed fix creates a bigger mess than the original backlog.'
            },
            {
              text: 'The queue settles back to normal once everyone adapts to the new pace',
              valence: '+',
              correct: false,
              nudge: 'As long as the bonus rewards closing speed alone, rushed closures keep feeding reopenings.'
            }
          ]
        }
      ],
      bottomInsight:
        'Row 1 showed faster close times (+). Row 3 reveals reopened tickets and customer churn (-). Always ask how a reward can be gamed.',
      moves: [
        {
          id: 'a',
          title: 'Raise the speed bonus and add a daily leaderboard so everyone moves even faster',
          sub: 'Double down on the metric that moved week one.',
          correct: false,
          feedback: 'Stronger pay for speed just produces even faster, emptier closures.'
        },
        {
          id: 'b',
          title: 'Reward tickets that stay solved with zero reopenings for 14 days—and fix the top recurring bug',
          sub: 'Aligns the reward with real resolution so shortcuts stop working.',
          correct: true
        },
        {
          id: 'c',
          title: 'Keep the speed bonus, but email agents a reminder to still be thorough',
          sub: 'Hope reminders outweigh the paycheck incentive.',
          correct: false,
          feedback: 'When a memo says "be thorough" but the bonus pays for speed, the bonus wins every time.'
        }
      ],
      takeaway:
        'You can never do just one thing. Before rewarding a number, ask what the easiest shortcut to hit it is—that is what people will do.'
    },
    {
      id: 'so-ten-ten-ten',
      module: 'second-order',
      step: 3,
      title: '10 Minutes, 10 Months, 10 Years',
      scenario: 'The Wedding vs. The Deadline',
      domain: 'Personal',
      hook: 'Weight the 10-year answer over tonight’s stress.',
      icon: 'horizon',
      story:
        "A major client deadline lands the exact same week as your close friend's wedding. Staying at your desk feels like the sensible call tonight.",
      decision: "Skip your close friend's wedding to stay home for the work deadline",
      tool: 'dial',
      horizons: [
        {
          id: '10m',
          label: '10 Minutes',
          valence: '+',
          valenceText: '+ Feels calm now',
          text: 'Staying home feels sensible and calm right now—no flight, no suitcase, extra hours at your laptop.'
        },
        {
          id: '10mo',
          label: '10 Months',
          valence: '-',
          valenceText: '- Quiet regret',
          text: 'Nobody at work remembers that deadline. Your close friend still remembers the empty seat.'
        },
        {
          id: '10y',
          label: '10 Years',
          valence: '-',
          valenceText: '- Lasting gap',
          text: 'The wedding photos are still on the wall—and missing that weekend is one choice you can never redo.'
        }
      ],
      rows: [
        {
          label: 'Row 1 · 1st Order (This week)',
          prompt: 'What happens straight away if you stay at your desk?',
          choices: [
            {
              text: 'Your friend immediately tells you to prioritize the slide deck instead',
              valence: '+',
              correct: false,
              nudge: 'Close friends rarely want you to skip their wedding for a routine client deck.'
            },
            {
              text: 'Zero travel hassle and extra quiet hours to polish the deliverable',
              valence: '+',
              correct: true,
              aha: 'In the next ten minutes, skipping looks calm and responsible. That short-term comfort is loud.'
            },
            {
              text: 'Your manager grants you an instant promotion for missing the wedding',
              valence: '+',
              correct: false,
              nudge: 'Working one extra weekend rarely changes a career trajectory by itself.'
            }
          ]
        },
        {
          label: 'Row 2 · 2nd Order (10 months later)',
          prompt: 'And then what? Fast-forward ten months.',
          choices: [
            {
              text: 'The team still celebrates your late-night weekend push every quarter',
              valence: '+',
              correct: false,
              nudge: 'Work emergencies fade fast once the next quarter’s goals arrive.'
            },
            {
              text: 'A quick dinner next month completely replaces being there on the day',
              valence: '+',
              correct: false,
              nudge: 'A catch-up dinner is nice, but it never puts you in the shared memory of the wedding.'
            },
            {
              text: 'The project is forgotten at work while the friendship feels noticeably cooler',
              valence: '-',
              correct: true,
              aha: 'Suzy Welch’s 10-10-10 test cuts straight through short-term work panic.'
            }
          ]
        },
        {
          label: 'Row 3 · 3rd Order (10 years later)',
          prompt: 'And then what? Look at the 10-year row.',
          choices: [
            {
              text: 'You miss a once-in-a-lifetime memory while the work week blurs into noise',
              valence: '-',
              correct: true,
              aha: 'Like "bad now, good later" choices, short-term hassle today is often the price of what matters in ten years.'
            },
            {
              text: 'Skipping that single weekend puts your career permanently years ahead',
              valence: '+',
              correct: false,
              nudge: 'Careers compound from years of steady craft, not from sacrificing milestone weekends.'
            },
            {
              text: 'Ten years out, both choices feel pretty much the same',
              valence: '+',
              correct: false,
              nudge: 'Wedding photos stay on the wall for decades; Tuesday deadlines vanish.'
            }
          ]
        }
      ],
      bottomInsight:
        'Row 1 feels calm for 10 minutes (+). Row 3 reveals a 10-year regret (-). Give the 10-year answer the most weight.',
      moves: [
        {
          id: 'a',
          title: 'Skip the wedding to keep this week calm and promise a long catch-up dinner next month',
          sub: 'Optimize for the 10-minute feeling.',
          correct: false,
          feedback: 'Ten minutes of calm costs a milestone you can never reschedule.'
        },
        {
          id: 'b',
          title: 'Front-load the work, hand off the final polish, and get on the plane to the wedding',
          sub: 'Accepts short-term scheduling friction for the 10-year payoff.',
          correct: true
        },
        {
          id: 'c',
          title: 'Fly in for two hours of the reception while answering client Slack from the table',
          sub: 'Try to split attention and stay half at work.',
          correct: false,
          feedback: 'Being glued to your phone at the table adds travel exhaustion without actually showing up.'
        }
      ],
      takeaway:
        'For any hard choice, check 10 minutes, 10 months, and 10 years—then give the 10-year answer the most weight.'
    },
    {
      id: 'so-anna-raise',
      module: 'second-order',
      step: 4,
      title: "Worked Case: Anna's +20% Raise",
      scenario: 'Manager Title vs. Hourly Rate & Craft',
      domain: 'Work',
      hook: 'Look one step past the promotion everyone applauds.',
      icon: 'scale',
      story:
        'Anna is a strong designer offered a promotion to design manager with a 20% pay raise. Everyone around her congratulates her and tells her to take it.',
      decision: 'Accept the manager promotion for +20% pay',
      rows: [
        {
          label: 'Row 1 · 1st Order (Month 1)',
          prompt: 'What does everyone celebrate right away?',
          choices: [
            {
              text: 'Bigger title, warm congratulations, and +20% higher salary on paper',
              valence: '+',
              correct: true,
              aha: 'Howard Marks’s second-level rule: when everyone agrees it is great, ask what they have not noticed yet.'
            },
            {
              text: 'More uninterrupted blocks of time for hands-on design work',
              valence: '+',
              correct: false,
              nudge: 'Management swaps maker hours for reviews, hiring, and coordination meetings.'
            },
            {
              text: 'The exact same 40-hour week—just with a bigger paycheck',
              valence: '+',
              correct: false,
              nudge: 'New manager roles almost always expand calendar hours alongside the raise.'
            }
          ]
        },
        {
          label: 'Row 2 · 2nd Order (Month 6)',
          prompt: 'And then what? Look at Anna’s actual calendar and pay stub.',
          choices: [
            {
              text: 'The extra pay buys back ten hours of free time every week',
              valence: '+',
              correct: false,
              nudge: 'After tax, the net raise shrinks while the meeting calendar expands.'
            },
            {
              text: '+10 extra hours/week in meetings (+25% hours) drops real hourly pay by 4% after tax',
              valence: '-',
              correct: true,
              aha: 'Running the real math flips the headline: +20% pay for +25% hours means earning less per hour.'
            },
            {
              text: 'Once the team settles in, management meetings drop to two hours a week',
              valence: '+',
              correct: false,
              nudge: 'Managing a growing team creates steady 1-on-1s, roadmap syncs, and reviews every week.'
            }
          ]
        },
        {
          label: 'Row 3 · 3rd Order (Year 2)',
          prompt: 'And then what? Look two years ahead at Anna’s craft.',
          choices: [
            {
              text: 'Her hands-on design portfolio gets sharper just from reviewing others',
              valence: '+',
              correct: false,
              nudge: 'Critiquing slides and schedules does not keep your own hands-on tools sharp.'
            },
            {
              text: 'Stepping back down to senior designer later is effortless with zero pay cut',
              valence: '+',
              correct: false,
              nudge: 'Returning to an individual role after two years out of the tools is much harder than it looks.'
            },
            {
              text: 'Hands-on design skills go rusty, narrowing her options if she wants craft work back',
              valence: '-',
              correct: true,
              aha: 'Two years away from the craft quietly reshapes which doors stay open later.'
            }
          ]
        }
      ],
      bottomInsight:
        'Row 1 says "+20% promotion" (+). Row 3 reveals -4% real hourly pay and rusty craft (-). Second-order thinking opens a third option.',
      moves: [
        {
          id: 'a',
          title: 'Take the manager role anyway so nobody questions her ambition',
          sub: 'Follow the crowd’s first-level script.',
          correct: false,
          feedback: 'Impressing the room in month one leads to lower hourly pay and work she enjoys less.'
        },
        {
          id: 'b',
          title: 'Turn it down flatly and stay at her exact current salary',
          sub: 'Treat it as a rigid yes-or-no choice.',
          correct: false,
          feedback: 'You do not have to choose only between the two doors handed to you.'
        },
        {
          id: 'c',
          title: 'Negotiate a senior hands-on design role with part of the raise—keeping her craft and raising real hourly pay',
          sub: 'What Anna actually did—and got approved.',
          correct: true
        }
      ],
      takeaway:
        'When everyone agrees on a move, run the Row 2 math. Often the best answer is a third option nobody put on the table.'
    },
    {
      id: 'so-tom-sale',
      module: 'second-order',
      step: 5,
      title: "Worked Case: Tom's 40% Sale",
      scenario: 'The Price Trap & Playing the Long Game',
      domain: 'Work',
      hook: 'Trace how regulars and rivals react to a steep discount.',
      icon: 'shield',
      story:
        "Winter is slow at Tom's neighborhood café. He is tempted to run a 40%-off week to pack the tables and lift cash fast.",
      decision: 'Run a 40%-off week at the café to fill slow winter tables',
      tool: 'gates',
      gates: [
        { id: 'big', label: 'Big impact', reason: 'Sets customer price expectations for the entire season.' },
        { id: 'undo', label: 'Hard to undo', reason: 'Once regulars anchor on 40% off, full price feels overpriced.' },
        { id: 'react', label: 'Others will react', reason: 'The rival café across the street can slash prices right back.' }
      ],
      rows: [
        {
          label: 'Row 1 · 1st Order (Sale week)',
          prompt: 'What happens during the 40%-off week?',
          choices: [
            {
              text: 'A lively queue out the door and a quick jump in daily sales',
              valence: '+',
              correct: true,
              aha: 'A crowded room feels like victory on Friday—until Monday full-price traffic arrives.'
            },
            {
              text: 'Deal hunters fall in love and promise to pay full price every morning',
              valence: '+',
              correct: false,
              nudge: 'Steep discounts attract shoppers hunting bargains, not full-price habits.'
            },
            {
              text: 'The café across the street stays completely unaffected and leaves prices alone',
              valence: '+',
              correct: false,
              nudge: 'A rival watching your queue wrap around the block rarely sits still.'
            }
          ]
        },
        {
          label: 'Row 2 · 2nd Order (Next month)',
          prompt: 'And then what? How do regulars and the rival café respond?',
          choices: [
            {
              text: 'Regulars pay full price again while half the bargain hunters become regulars',
              valence: '+',
              correct: false,
              nudge: 'Once regulars see 40% off, waiting for the next deal feels smart—and deal hunters move on.'
            },
            {
              text: 'Higher coffee volume lowers bean costs enough to cover the 40% cut',
              valence: '+',
              correct: false,
              nudge: 'Selling cups below healthy margin just multiplies work without building profit.'
            },
            {
              text: 'Regulars wait for the next sale, deal hunters vanish, and the rival cuts prices too',
              valence: '-',
              correct: true,
              aha: 'People react to what you do. Now both cafés earn less on the exact same neighborhood crowd.'
            }
          ]
        },
        {
          label: 'Row 3 · 3rd Order (Next year)',
          prompt: 'And then what? Look at the café a year later.',
          choices: [
            {
              text: 'A loyal neighborhood moat that nearby cafés cannot match',
              valence: '+',
              correct: false,
              nudge: 'Anyone can copy a price slash in ten minutes—deep discounts never build a moat.'
            },
            {
              text: 'Thinner margins, weaker full-price traffic, and constant pressure to discount again',
              valence: '-',
              correct: true,
              aha: 'Compare with Bezos’s 1997 long game: accept a quieter first week when every ripple builds real loyalty.'
            },
            {
              text: 'Prices bounce straight back to normal with zero memory of the sale',
              valence: '+',
              correct: false,
              nudge: 'Customers remember the lowest price they saw far longer than owners expect.'
            }
          ]
        }
      ],
      bottomInsight:
        'Row 1 showed a busy queue (+). Row 3 reveals trapped margins and rival price cuts (-). Pick a move whose slow ripples compound.',
      moves: [
        {
          id: 'a',
          title: 'Run the 40%-off week anyway and hope the café across the street stays quiet',
          sub: 'Chase the immediate winter queue.',
          correct: false,
          feedback: 'Hoping competitors will not react ignores Row 2.'
        },
        {
          id: 'b',
          title: 'Launch a buy-9-get-1 loyalty card—slower first week, but every ripple builds full-price regulars',
          sub: 'What Tom chose: every 2nd- and 3rd-order effect points the right way.',
          correct: true
        },
        {
          id: 'c',
          title: 'Run a 20%-off flash coupon every Friday—hoping regulars still pay full price Monday to Thursday',
          sub: 'Smaller discount, repeating every week.',
          correct: false,
          feedback: 'Predictable Friday coupons just train regulars to hold off until Friday—and invite the rival to copy it.'
        }
      ],
      takeaway:
        'Save second-order thinking for choices that are big, hard to undo, or trigger reactions—then build slow moves rivals cannot copy.'
    }
  ];

  // =========================================================================
  // Module 3 Curriculum — Systems Thinking (5 Crisp Single-Story PDF Stones)
  // =========================================================================

  const SYS_SESSIONS = [
    {
      id: 'sys-tom-pay-rise',
      module: 'systems-thinking',
      step: 1,
      title: 'Look Below the Event',
      scenario: "Tom's $600 Pay Rise That Vanished",
      domain: 'Personal',
      hook: 'Why a $600/month raise still left Tom with $0 saved a year later.',
      icon: 'loop',
      story:
        'Tom earned $3,000 a month and saved $0. After getting a raise to $3,600, he expected to save $600 every month—yet twelve months later his savings are still $0.',
      systemLabel: 'All income lands in one checking account and gets spent as it arrives',
      layers: [
        {
          label: 'Layer 1 · Surface Event',
          prompt: 'First, name the repeating pattern showing up above the surface.',
          choices: [
            {
              text: 'Tom simply had one unlucky month with an unexpected car repair',
              tag: 'Surface event',
              correct: false,
              nudge: 'An unlucky repair explains one month—not twelve consecutive months ending at $0.'
            },
            {
              text: 'Every single month—even after a $600 raise—his balance drops right back to $0',
              tag: 'Repeating pattern',
              correct: true,
              aha: 'When the same problem happens twice (or twelve times), stop treating it as a one-off event. Look right before it.'
            },
            {
              text: 'His employer accidentally forgot to pay the $600 raise',
              tag: 'Surface event',
              correct: false,
              nudge: 'The $3,600 arrived every payday—the puzzle is where it went afterward.'
            }
          ]
        },
        {
          label: 'Layer 2 · Hidden Loop / Structure',
          prompt: 'Dive below the waterline. What structure keeps pulling Tom back to $0?',
          choices: [
            {
              text: 'Tom has weak character and needs to feel guiltier whenever he buys dinner',
              tag: 'Willpower trap',
              correct: false,
              nudge: 'Blaming willpower misses the thermostat pulling him back to $0 every month.'
            },
            {
              text: 'A balancing loop: seeing a fuller checking account quietly raises daily spending until the balance hits $0 again',
              tag: 'Balancing loop',
              correct: true,
              aha: 'Like a thermostat holding a room at 20°C, a balancing loop pulls his account back to $0 until the setup itself changes.'
            },
            {
              text: 'Saving $600 a month is mathematically impossible on $3,600',
              tag: 'False limit',
              correct: false,
              nudge: 'Tom already lived comfortably on $3,000 a month before the raise.'
            }
          ]
        },
        {
          label: 'Layer 3 · Leverage Point',
          prompt: 'Hit the bottom of the iceberg. Where can one small push work every month on its own?',
          choices: [
            {
              text: 'Set up one automatic $600 transfer to a separate savings account on payday morning before he sees it',
              tag: 'One-time leverage',
              correct: true,
              aha: 'A true leverage point: one 5-minute setup changes the system’s flow every month without daily willpower.'
            },
            {
              text: 'Ask for another $600 raise so there is finally enough left over at month end',
              tag: 'Amounts push',
              correct: false,
              nudge: 'Without changing the structure, the exact same spending loop will absorb the next raise too.'
            },
            {
              text: 'Check his bank balance ten times a day and promise to resist treats',
              tag: 'Daily effort',
              correct: false,
              nudge: 'Daily willpower gets exhausted by Tuesday; changing the default flow works while you sleep.'
            }
          ]
        }
      ],
      leverageInsight:
        'Event: $0 saved. Structure: one shared account feeds a spending thermostat. Leverage: move $600 automatically on payday before Tom can spend it.',
      moves: [
        {
          id: 'a',
          title: 'Build a color-coded spreadsheet and try harder to track every coffee by hand',
          sub: 'Rely on daily willpower inside the same account setup.',
          correct: false,
          feedback: 'When the surrounding setup stays identical, the old spending level quietly returns.'
        },
        {
          id: 'b',
          title: 'Set up one automatic $600 transfer on payday morning into a separate savings account',
          sub: 'What Tom did—changing the flow once so it runs on autopilot.',
          correct: true
        },
        {
          id: 'c',
          title: 'Wait for one more promotion next year before starting to save',
          sub: 'Add more inflow without fixing the balancing loop.',
          correct: false,
          feedback: 'Adding more money into the exact same single-account structure produces the exact same $0 balance.'
        }
      ],
      takeaway:
        'If you keep ending up back where you started, stop pushing willpower. Find the loop pulling you back and change the setup once.'
    },
    {
      id: 'sys-credit-card-gap',
      module: 'systems-thinking',
      step: 2,
      title: 'Stop Fixes That Fail',
      scenario: 'The Month-End Credit Card Gap',
      domain: 'Personal',
      hook: 'When a quick $250 patch quietly grows into a bigger leak.',
      icon: 'waves',
      story:
        'Near the end of the month, your checking account runs $250 short. Swiping a credit card covers groceries cleanly today—yet next month the gap grows to $320.',
      systemLabel: 'Monthly cash stock drained by rising card repayments and interest',
      layers: [
        {
          label: 'Layer 1 · Surface Event',
          prompt: 'What does the quick fix look like on the day you use it?',
          choices: [
            {
              text: 'Swiping the credit card smoothly covers this week’s $250 shortfall without disruption',
              tag: 'Quick fix',
              correct: true,
              aha: 'Fixes that fail always feel smooth on Day 1—that is why it is so easy to reach for them again.'
            },
            {
              text: 'The card permanently eliminates the monthly shortfall right away',
              tag: 'Illusion',
              correct: false,
              nudge: 'A credit card moves the cost forward by 30 days with interest attached—it never removes it.'
            },
            {
              text: 'Groceries instantly cost less when paid on credit',
              tag: 'Illusion',
              correct: false,
              nudge: 'With unpaid interest, the same groceries actually end up costing more.'
            }
          ]
        },
        {
          label: 'Layer 2 · Hidden Loop / Structure',
          prompt: 'Dive below the waterline. Why did the $250 gap grow to $320 next month?',
          choices: [
            {
              text: 'A reinforcing loop: last month’s card bill plus interest adds a new outflow, making next month’s gap even wider',
              tag: 'Reinforcing loop',
              correct: true,
              aha: 'A reinforcing loop starts small then speeds up—debt feeds unpaid interest, which feeds bigger debt.'
            },
            {
              text: 'You simply forgot to check your total savings balance every single morning',
              tag: 'Stock watching',
              correct: false,
              nudge: 'Staring at the bathtub level every day does not change what flows in or out.'
            },
            {
              text: 'Next month just happened to have one extra calendar day',
              tag: 'Surface excuse',
              correct: false,
              nudge: 'One calendar day does not create an ever-widening monthly gap—the repayment loop does.'
            }
          ]
        },
        {
          label: 'Layer 3 · Leverage Point',
          prompt: 'Hit the bottom of the iceberg. How do you break a reinforcing loop early?',
          choices: [
            {
              text: 'Open a second card with a higher credit limit so you stop hitting the ceiling',
              tag: 'Bigger fix that fails',
              correct: false,
              nudge: 'A higher limit pours fuel onto the exact same reinforcing debt loop.'
            },
            {
              text: 'Cut one recurring monthly outflow right now, stop using the card to patch gaps, and build a small cash slack buffer',
              tag: 'Flow + Slack fix',
              correct: true,
              aha: 'Stop a bad reinforcing loop while it is still small—adjust the real outflows and keep planned cash slack.'
            },
            {
              text: 'Wait until the balance reaches $5,000 before taking it seriously',
              tag: 'Late action',
              correct: false,
              nudge: 'Reinforcing loops accelerate over time; stopping a $250 loop takes a fraction of the effort.'
            }
          ]
        }
      ],
      leverageInsight:
        'Event: $250 gap patched by card. Structure: repayments + interest widen next month’s outflow. Leverage: trim recurring outflows early and keep cash slack.',
      moves: [
        {
          id: 'a',
          title: 'Open a second credit card with a bigger limit so month-end gaps feel less stressful',
          sub: 'Scale up the same quick fix.',
          correct: false,
          feedback: 'If you need the same fix more and more often, the fix has become the problem.'
        },
        {
          id: 'b',
          title: 'Cancel two unused subscriptions, stop patching gaps with the card, and build a small cash slack cushion',
          sub: 'Changes the real outflow early and protects against surprises.',
          correct: true
        },
        {
          id: 'c',
          title: 'Check your checking balance five times a day without changing any monthly bills',
          sub: 'Watch the stock without changing inflows or outflows.',
          correct: false,
          feedback: 'A stock only moves when you change what flows in or out.'
        }
      ],
      takeaway:
        'Before using a quick fix, check if it makes next month worse. When a reinforcing loop starts, stop it while it is still small.'
    },
    {
      id: 'sys-kitchen-grill',
      module: 'systems-thinking',
      step: 3,
      title: 'Find the Bottleneck',
      scenario: 'The 15-Meal Kitchen Grill',
      domain: 'Work',
      hook: 'Four steps run at 40 meals/hr—one grill caps the entire restaurant.',
      icon: 'bars',
      story:
        'A busy restaurant wants to serve more dinner tables per hour. Four kitchen steps already handle 40 meals an hour, while the grill handles only 15.',
      systemLabel: '5-step dinner line: Prep (40) → Chop (40) → Grill (15) → Plate (40) → Serve (40)',
      tool: 'bottleneck',
      bars: [
        { id: 'prep', name: 'Prep', rate: 40, isBottleneck: false },
        { id: 'chop', name: 'Chop', rate: 40, isBottleneck: false },
        { id: 'grill', name: 'Grill', rate: 15, isBottleneck: true },
        { id: 'plate', name: 'Plate', rate: 40, isBottleneck: false },
        { id: 'serve', name: 'Serve', rate: 40, isBottleneck: false }
      ],
      layers: [
        {
          label: 'Layer 1 · Surface Event',
          prompt: 'What do guests and the owner notice every Friday night?',
          choices: [
            {
              text: 'Long dinner waits and stuck orders—even though almost every station works fast',
              tag: 'Surface event',
              correct: true,
              aha: 'A hardworking team can still deliver slow output when one narrow step caps the entire chain.'
            },
            {
              text: 'Nobody in the kitchen knows how to cook quickly',
              tag: 'Blame people',
              correct: false,
              nudge: 'Four of the five stations are already moving at 40 meals an hour.'
            },
            {
              text: 'Too few guests are walking through the front door',
              tag: 'Wrong symptom',
              correct: false,
              nudge: 'Demand is already there—tables are waiting on food leaving the kitchen.'
            }
          ]
        },
        {
          label: 'Layer 2 · Hidden Loop / Structure',
          prompt: 'Dive below the waterline. Why does speeding up plating or hiring faster waiters change nothing?',
          choices: [
            {
              text: 'The grill is the single 15-meal/hr bottleneck—improving any other step just piles up waiting ingredients',
              tag: 'Bottleneck',
              correct: true,
              aha: 'Improving any step other than the bottleneck is wasted work—the slowest step sets the pace for the whole system.'
            },
            {
              text: 'Faster servers actually scare diners into eating slower',
              tag: 'Distraction',
              correct: false,
              nudge: 'Servers can only carry meals that have actually come off the grill.'
            },
            {
              text: 'All five steps must always be upgraded at the exact same time to gain one extra meal',
              tag: 'Overbuilding',
              correct: false,
              nudge: 'Only the slowest step limits total output right now—focus all effort there first.'
            }
          ]
        },
        {
          label: 'Layer 3 · Leverage Point',
          prompt: 'Hit the bottom of the iceberg. Where should the owner spend every dollar and minute?',
          choices: [
            {
              text: 'Buy a faster vegetable chopper so Chop jumps from 40 to 60 meals/hr',
              tag: 'Non-bottleneck',
              correct: false,
              nudge: 'Chopping 60 meals/hr when the grill cooks 15 just creates a taller mountain of chopped onions.'
            },
            {
              text: 'Upgrade only the grill (or shift dishes off it)—then check which step becomes the new bottleneck next',
              tag: 'Fix the bottleneck',
              correct: true,
              aha: 'Fix only where things get stuck. Once the grill speeds up, a new slowest step will appear—so check again.'
            },
            {
              text: 'Tell the whole staff to work 20% harder across every station',
              tag: 'Push harder',
              correct: false,
              nudge: 'When growth hits a limit, doing more of the same across non-bottleneck steps burns everyone out for zero gain.'
            }
          ]
        }
      ],
      leverageInsight:
        'Event: slow Friday service. Structure: Grill at 15/hr caps all four 40/hr steps. Leverage: relieve only the grill, then re-check the next slowest step.',
      moves: [
        {
          id: 'a',
          title: 'Hire two extra servers and buy a faster vegetable chopper to boost overall speed',
          sub: 'Upgrade stations that are already at 40/hr.',
          correct: false,
          feedback: 'Total restaurant output stays locked at 15 meals/hr while payroll climbs.'
        },
        {
          id: 'b',
          title: 'Add grill capacity (or move two popular dishes to the oven), then check where the new bottleneck shifts',
          sub: 'Focuses 100% of effort on the single limiting step.',
          correct: true
        },
        {
          id: 'c',
          title: 'Run a 15-minute pep talk asking every station to move faster during dinner rush',
          sub: 'Ask for more effort without removing the physical limit.',
          correct: false,
          feedback: 'Pep talks cannot fit 25 steaks onto a 15-steak grill.'
        }
      ],
      takeaway:
        'List every step between you and the result. Fix only the single step where things get stuck—then check again when the bottleneck moves.'
    },
    {
      id: 'sys-six-step-habit',
      module: 'systems-thinking',
      step: 4,
      title: 'Trust the Delay & Setup',
      scenario: 'The Six-Step Morning Habit',
      domain: 'Personal',
      hook: 'Quitting on day 10 while fighting a cluttered six-step setup.',
      icon: 'sun',
      story:
        'You want to stretch and read every weekday morning. Right now the mat is buried in a closet, the book is downstairs, your calendar is packed to the minute, and on day 10 nothing feels different yet.',
      systemLabel: 'Six steps to start + zero visible payoff in week two + zero morning slack',
      layers: [
        {
          label: 'Layer 1 · Surface Event',
          prompt: 'What happens by the end of week two?',
          choices: [
            {
              text: 'You skip one rushed morning, see zero visible results yet, and feel ready to quit the whole routine',
              tag: 'Surface event',
              correct: true,
              aha: 'Just like turning a slow shower tap too far, judging too early during a delay makes people quit right before results arrive.'
            },
            {
              text: 'You instantly transform your flexibility in four days and get bored',
              tag: 'Too fast',
              correct: false,
              nudge: 'Real body and learning habits carry a natural delay of weeks or months.'
            },
            {
              text: 'Your goal was not big or inspiring enough on paper',
              tag: 'Goal myth',
              correct: false,
              nudge: 'Everyone starting a habit has the exact same goal—goals do not create daily action.'
            }
          ]
        },
        {
          label: 'Layer 2 · Hidden Loop / Structure',
          prompt: 'Dive below the waterline. Why does this routine keep collapsing on busy weekdays?',
          choices: [
            {
              text: 'Six setup steps drain morning willpower, zero schedule slack breaks on one late alarm, and the delay hides progress',
              tag: 'Setup + Delay',
              correct: true,
              aha: 'One step gets done; six steps get skipped. Surroundings and slack shape behavior far more than willpower.'
            },
            {
              text: 'Morning routines only work for people who wake up at 4:30 AM',
              tag: 'Borrowed myth',
              correct: false,
              nudge: 'Timing matters far less than removing friction and keeping one clear daily cue.'
            },
            {
              text: 'Reading and stretching only work if you do a full hour every morning',
              tag: 'All-or-nothing',
              correct: false,
              nudge: 'Pushing harder too early during a delay causes burnout—just like scalding shower water.'
            }
          ]
        },
        {
          label: 'Layer 3 · Leverage Point',
          prompt: 'Hit the bottom of the iceberg. How do you redesign the system so mornings happen automatically?',
          choices: [
            {
              text: 'Unroll the mat with the book on top the night before (one step), keep 15 min of slack, and judge only daily consistency',
              tag: 'Setup + Consistency',
              correct: true,
              aha: 'Make the right action one step to start, leave planned slack for rough days, and judge yourself only on showing up during the delay.'
            },
            {
              text: 'Tape a larger motivational goal quote to the bathroom mirror',
              tag: 'Goal focus',
              correct: false,
              feedback: 'Systems beat goals—a quote does not unpack the closet mat on a sleepy Tuesday.'
            },
            {
              text: 'Double the session to 60 minutes tomorrow to force faster visible results',
              tag: 'Over-correcting',
              correct: false,
              nudge: 'Cranking the tap hotter during a delay leads straight to burnout.'
            }
          ]
        }
      ],
      leverageInsight:
        'Event: quitting on day 10. Structure: 6-step friction + zero slack + normal delay. Leverage: 1-step setup the night before and track consistency first.',
      moves: [
        {
          id: 'a',
          title: 'Write a bolder goal poster and double tomorrow’s session to an hour so results show up faster',
          sub: 'Crank up intensity during the delay.',
          correct: false,
          feedback: 'Pushing harder before the delay finishes makes skipping tomorrow even more likely.'
        },
        {
          id: 'b',
          title: 'Unroll the mat with the book on top each evening, leave 15 minutes of morning slack, and track only whether you showed up',
          sub: 'Turns a 6-step willpower fight into a 1-step system with built-in slack.',
          correct: true
        },
        {
          id: 'c',
          title: 'Keep the closet setup, but set a stricter punishment every time you skip',
          sub: 'Fight the exact same 6-step friction harder.',
          correct: false,
          feedback: 'Willpower is weak—redesign the setup so starting takes one effortless step.'
        }
      ],
      takeaway:
        'Make good habits one step to start, leave planned slack for rough days, and judge only consistency while the delay runs.'
    },
    {
      id: 'sys-anna-projects',
      module: 'systems-thinking',
      step: 5,
      title: 'Push at a Stronger Level',
      scenario: "Anna's Half-Finished Projects",
      domain: 'Work',
      hook: 'Nine-hour days and a growing pile of projects waiting on approval.',
      icon: 'stair',
      story:
        'Anna works nine hours a day yet stares at a growing pile of unfinished design projects: Brief (1 day) → Design (1 day) → Approval (1 week) → Final files (1 day).',
      systemLabel: 'Studio workflow: Brief (1d) → Design (1d) → Approval (7d) → Final files (1d)',
      tool: 'staircase',
      stairs: [
        {
          level: '1. Amounts',
          strength: 'Weakest',
          weak: true,
          note: 'Working 10 hours a day instead of 9 only produces more unapproved drafts waiting in the exact same 1-week queue.'
        },
        {
          level: '2. Habits',
          strength: 'Steady',
          weak: false,
          note: 'Sending a polite approval reminder every Tuesday nudges the flow slightly, but clients can still push reviews off.'
        },
        {
          level: '3. Rules',
          strength: 'Strong',
          weak: false,
          note: 'Decide once in advance: book the approval call on Day 1 AND take zero new projects while 3 wait for approval—clears the pile!'
        },
        {
          level: '4. The aim',
          strength: 'Strongest',
          weak: false,
          note: 'Judge the whole studio by finished shipped work per month instead of how many new briefs get started.'
        }
      ],
      layers: [
        {
          label: 'Layer 1 · Surface Event',
          prompt: 'What does Anna experience at the end of every busy week?',
          choices: [
            {
              text: 'Exhausting nine-hour days while the pile of half-finished projects keeps getting taller',
              tag: 'Surface event',
              correct: true,
              aha: 'Being busy all day and finishing almost nothing is a classic sign of a broken system flow.'
            },
            {
              text: 'Anna designs far too slowly and needs faster keyboard shortcuts',
              tag: 'Wrong diagnosis',
              correct: false,
              nudge: 'Her design step already takes just one day—shortcuts will not shrink a seven-day approval wait.'
            },
            {
              text: 'Clients do not like her design style anymore',
              tag: 'Assumption',
              correct: false,
              nudge: 'Projects are sitting in unscheduled approval queues, not being rejected.'
            }
          ]
        },
        {
          label: 'Layer 2 · Hidden Loop / Structure',
          prompt: 'Dive below the waterline. Why did working longer hours actually make the pile worse?',
          choices: [
            {
              text: 'New briefs enter daily while Approval takes a full week—so extra design hours just feed more waiting drafts into the bottleneck',
              tag: 'Bottleneck + Flow',
              correct: true,
              aha: 'Before changing one part (your hours), look at what stays the same around it: the 7-day approval bottleneck.'
            },
            {
              text: 'Nine hours is simply not long enough—eleven-hour days would clear everything',
              tag: 'Amounts trap',
              correct: false,
              nudge: 'If a change at the Amounts level has failed twice, pushing harder at the same level will not clear a bottleneck.'
            },
            {
              text: 'Designers naturally cannot finish more than one project a month',
              tag: 'False limit',
              correct: false,
              nudge: 'Each project only takes 3 days of actual studio work—the delay is all in unbooked approvals.'
            }
          ]
        },
        {
          label: 'Layer 3 · Leverage Point',
          prompt: 'Hit the bottom of the iceberg. Which higher-level rule unlocks the entire studio?',
          choices: [
            {
              text: 'Hire a junior designer so the studio can start twice as many briefs every week',
              tag: 'Worse pileup',
              correct: false,
              nudge: 'Starting twice as many briefs ahead of a 1-week approval wait just doubles the unfinished pile.'
            },
            {
              text: 'Move from Amounts to Rules: book the client approval call on Day 1 and take no new project while 3 are waiting',
              tag: 'Rule-level push',
              correct: true,
              aha: 'Moving up the staircase from Amounts to Rules fixes the bottleneck permanently—and changes the aim to finished work.'
            },
            {
              text: 'Skip the Brief step to save one day up front',
              tag: 'Broken quality',
              correct: false,
              nudge: 'Skipping the brief creates messy revisions that make the 1-week approval bottleneck even slower.'
            }
          ]
        }
      ],
      leverageInsight:
        'Event: busy all day, pile growing. Structure: 1-week approval bottleneck + unlimited new briefs. Leverage: set a Rule—book approval Day 1 + cap waiting projects at 3.',
      moves: [
        {
          id: 'a',
          title: 'Work ten-hour days and speed up the Design step from 1 day to half a day',
          sub: 'Push harder at Level 1 (Amounts).',
          correct: false,
          feedback: 'Faster drafts ahead of a 7-day approval wait only build a taller pile of unfinished work.'
        },
        {
          id: 'b',
          title: 'Hire a junior designer to open even more briefs each week',
          sub: 'Increase inflow into the same bottleneck.',
          correct: false,
          feedback: 'More inflow into a clogged approval step makes the unfinished backlog grow twice as fast.'
        },
        {
          id: 'c',
          title: 'Set a studio rule: book the client approval call on Day 1 and start no new project while 3 are waiting',
          sub: 'What Anna did—moving up to Rules right at the bottleneck.',
          correct: true
        }
      ],
      takeaway:
        'If pushing harder has failed twice, stop pushing at the same level. Move up the staircase—from Amounts to Habits, Rules, or the Aim.'
    }
  ];

  // =========================================================================
  // Field Guides — 17 First Principles, 15 Second-Order, 17 Systems Thinking
  // =========================================================================

  const SYS_FIELD_GUIDE_FILTERS = [
    { id: 'all', label: 'All 17' },
    { id: 'see', label: 'See the System' },
    { id: 'loops', label: 'Loops & Delays' },
    { id: 'leverage', label: 'Leverage & Flow' }
  ];

  const SYS_FIELD_GUIDE_RULES = [
    {
      num: '01',
      cat: 'see',
      catLabel: 'See the System',
      title: 'Look Below the Event',
      example: 'Running out of money before payday once is an event; every month is a pattern; all money sitting in one account spent as it arrives is the structure.',
      rule: 'When the same problem happens twice, stop just fixing it. Look at what happened right before it both times. That is usually where the cause is.'
    },
    {
      num: '02',
      cat: 'see',
      catLabel: 'See the System',
      title: 'What a System Is',
      example: 'A heap of sand has parts, not connections. Replacing one part in a real system while connections and purpose stay the same brings the old result back.',
      rule: 'Before you change one thing in your life, look at everything around it that will stay the same. If all of that stays the same, the old problem will probably come back.'
    },
    {
      num: '03',
      cat: 'see',
      catLabel: 'See the System',
      title: 'Stocks and Flows',
      example: 'Like water in a bathtub (Inflow → Stock → Outflow), you can only change what flows in and out—the total level moves slowly.',
      rule: 'Decide what you want more of, such as savings. Write down what adds to it and what takes away from it. Work on those two things, and stop checking the total every day.'
    },
    {
      num: '04',
      cat: 'loops',
      catLabel: 'Loops & Delays',
      title: 'Reinforcing Loops',
      example: 'Savings earn interest that grows into larger savings—or unpaid debt adds interest that grows into bigger debt. Both start slowly, then speed up.',
      rule: 'Look for something in your life that keeps feeding itself and getting worse, like a growing debt. Stop it early, while it is still small.'
    },
    {
      num: '05',
      cat: 'loops',
      catLabel: 'Loops & Delays',
      title: 'Balancing Loops',
      example: 'A thermostat pulls room temperature right back to 20°C—just like body weight drifts back after a crash diet until the set level itself changes.',
      rule: 'If you keep ending up back where you started, more willpower will not fix it. Find what keeps pulling you back and change that first.'
    },
    {
      num: '06',
      cat: 'loops',
      catLabel: 'Loops & Delays',
      title: 'Delays',
      example: 'Turning a slow shower tap hotter because nothing happened yet ends in scalding water. Life delays last months, making people quit right before results arrive.',
      rule: 'After you make a change, give it time to work. At first, judge yourself only on whether you kept doing it, not on the result.'
    },
    {
      num: '07',
      cat: 'loops',
      catLabel: 'Loops & Delays',
      title: 'Limits to Growth',
      example: 'A solo business owner grows as fast as they can work, then runs out of hours. The method that created growth cannot remove the limit.',
      rule: 'When your progress stops, doing more of the same will not help. Find out what you have run out of, and fix that.'
    },
    {
      num: '08',
      cat: 'leverage',
      catLabel: 'Leverage & Flow',
      title: 'Bottlenecks',
      example: 'Four kitchen steps handle 40 meals/hr while the grill handles only 15/hr. Hiring faster servers changes nothing; only improving the grill raises output.',
      rule: 'Write down every step between you and what you want. Find the step where things get stuck, and fix only that one. After that, a different step will be the slowest, so check again.'
    },
    {
      num: '09',
      cat: 'leverage',
      catLabel: 'Leverage & Flow',
      title: 'Leverage Points',
      example: 'One small push can create a large result: setting up a single automatic payday transfer works every month without daily willpower.',
      rule: 'Before you put in daily effort, look for a change you can make once that will keep working on its own.'
    },
    {
      num: '10',
      cat: 'see',
      catLabel: 'See the System',
      title: 'Systems Over Goals',
      example: 'Everyone starting a diet shares the exact same goal; only the daily routine produces lasting results.',
      rule: 'For every goal, decide what you will do each day and at what time. Then focus on doing that, not on the goal.'
    },
    {
      num: '11',
      cat: 'see',
      catLabel: 'See the System',
      title: 'The Setup Produces the Behaviour',
      example: 'One step gets done; six steps get skipped. Willpower is weak while your surroundings quietly shape every decision all day.',
      rule: 'Make the things you want to do easy to start, and make the things you want to avoid hard to reach.'
    },
    {
      num: '12',
      cat: 'loops',
      catLabel: 'Loops & Delays',
      title: 'Fixes That Fail',
      example: 'Covering a month-end cash gap with a credit card adds repayment plus interest next month—making the gap wider so the card comes out again.',
      rule: 'Before you use a quick fix, ask whether it will make the problem worse later. If you need the same fix more and more often, the fix has become the problem.'
    },
    {
      num: '13',
      cat: 'loops',
      catLabel: 'Loops & Delays',
      title: 'Slack',
      example: 'A schedule packed to 100% capacity collapses on one late train; intentional spare time and savings (slack) keep everything standing on a bad day.',
      rule: 'Leave some of your money and some of your time unplanned on purpose, so one surprise does not knock everything over.'
    },
    {
      num: '14',
      cat: 'leverage',
      catLabel: 'Leverage & Flow',
      title: 'Worked Case: The Pay Rise That Changes Nothing (Tom)',
      example: 'Tom’s $600 raise vanished into rising spending until he set up an automatic $600 payday transfer before he could spend it.',
      rule: 'Change the default flow ahead of the balancing loop so the new outcome happens automatically.'
    },
    {
      num: '15',
      cat: 'leverage',
      catLabel: 'Leverage & Flow',
      title: 'Worked Case: Busy All Day, Nothing Finished (Anna)',
      example: 'Anna’s 9-hour days piled up drafts ahead of a 1-week approval bottleneck. Booking approval Day 1 and capping waiting projects at 3 cleared the backlog.',
      rule: 'Stop pouring extra hours into upstream work; put a rule right at the bottleneck.'
    },
    {
      num: '16',
      cat: 'see',
      catLabel: 'See the System',
      title: 'How to Draw a System on One Page',
      example: 'Write the stock in the middle, inflows on the left, outflows on the right, draw arrows, mark loops, and circle the item with the most arrows leaving it.',
      rule: 'Draw the stock, inflows, outflows, and loops on one page—then start with the piece that has the most arrows leaving it.'
    },
    {
      num: '17',
      cat: 'leverage',
      catLabel: 'Leverage & Flow',
      title: 'Four Places to Push (Weakest to Strongest)',
      example: '1. Amounts (weakest, absorbed) → 2. Habits (changes a flow) → 3. Rules (decide once, e.g. "no phone in bedroom") → 4. The aim (strongest).',
      rule: 'If a change has failed twice, stop trying harder at the same level. Move to the next, stronger level on this list.'
    }
  ];

  const FP_FIELD_GUIDE_FILTERS = [
    { id: 'all', label: 'All 17' },
    { id: 'spot', label: 'Spot Assumptions' },
    { id: 'dig', label: 'Dig & Simplify' },
    { id: 'rebuild', label: 'Rebuild & Test' }
  ];

  const FP_FIELD_GUIDE_RULES = [
    {
      num: '01',
      cat: 'spot',
      catLabel: 'Spot Assumptions',
      title: 'Copying vs. Reasoning',
      example: 'Choosing an accounting degree only because your parents and older brother became accountants.',
      rule: 'When you notice you are doing something because others do it, stop and check whether their reasons are also true for you.'
    },
    {
      num: '02',
      cat: 'spot',
      catLabel: 'Spot Assumptions',
      title: 'What a First Principle Is (Aristotle)',
      example: 'Every opinion sits in a pyramid of beliefs resting on a few checked facts at the very bottom.',
      rule: 'Treat everything you believe about a problem as open to question, except the facts at the very bottom.'
    },
    {
      num: '03',
      cat: 'spot',
      catLabel: 'Spot Assumptions',
      title: 'Facts vs. Assumptions',
      example: 'Believing "I am bad at maths" for decades because of one failed test at age 12 and a teacher’s sigh.',
      rule: 'Write down everything you believe about the problem. Next to each belief, write "fact" or "assumption". Only count something as a fact if you have checked it yourself.'
    },
    {
      num: '04',
      cat: 'dig',
      catLabel: 'Dig & Simplify',
      title: 'Ask Why Until You Hit the Bottom (Five Whys)',
      example: 'Late for work → leave late → hunt for keys, wallet, and badge → keys have no fixed spot → one bowl by the front door fixes it.',
      rule: 'When a problem keeps happening, ask why it happened, then ask why about your answer. Stop when you reach something you can change directly.'
    },
    {
      num: '05',
      cat: 'dig',
      catLabel: 'Dig & Simplify',
      title: 'Break It Into Parts',
      example: 'Elon Musk priced the raw rocket materials—aluminium, titanium, copper, carbon fibre, and fuel—and found they cost roughly 2% of a finished rocket.',
      rule: 'Split the problem into its parts and look at each one separately. The part that costs the most is often not the part you expected.'
    },
    {
      num: '06',
      cat: 'dig',
      catLabel: 'Dig & Simplify',
      title: 'Find the Real Goal',
      example: 'People do not want a drill; they want a hole in the wall—which a drill, an adhesive hook, or borrowing from a neighbour all solve.',
      rule: 'Before you look for solutions, write down what you are really trying to achieve, in a way that does not mention any solution.'
    },
    {
      num: '07',
      cat: 'spot',
      catLabel: 'Spot Assumptions',
      title: 'Real Limits vs. Inherited Limits',
      example: 'Cutting both ends off a ham for three generations because Grandmother’s oven pan happened to be too small.',
      rule: 'When someone tells you "that is just how it is done", ask who first decided it and why. If the reason no longer applies, neither does the rule.'
    },
    {
      num: '08',
      cat: 'dig',
      catLabel: 'Dig & Simplify',
      title: 'Compare It to the Minimum',
      example: 'Spending 3+ hours every Friday on a 10-page report when your manager only checks 3 numbers (a 20-minute minimum).',
      rule: 'For anything that takes a lot of your time or money, work out the smallest version that would still do the job. Then ask why you are doing more than that.'
    },
    {
      num: '09',
      cat: 'rebuild',
      catLabel: 'Rebuild & Test',
      title: 'Rebuild From the Ground Up',
      example: 'SpaceX bought raw materials, built rocket parts in-house, and engineered boosters that land and fly again.',
      rule: 'Once you have the facts, design your answer from them alone. Compare it with how others do it only after it is finished.'
    },
    {
      num: '10',
      cat: 'dig',
      catLabel: 'Dig & Simplify',
      title: 'Explain It Simply (Feynman)',
      example: 'Reaching for heavy buzzwords or jargon almost always marks the exact spot where real understanding stops.',
      rule: 'Explain the problem out loud to someone who knows nothing about it. Wherever you get stuck or reach for a fancy word, you have found something you do not yet understand.'
    },
    {
      num: '11',
      cat: 'rebuild',
      catLabel: 'Rebuild & Test',
      title: 'Test Before You Trust It',
      example: 'Before quitting your job for a $30 home cake business, bake a small batch and test real sales at a weekend market a few times.',
      rule: 'Find the one belief your new plan depends on most, and test it in a small, cheap way before you commit to the plan.'
    },
    {
      num: '12',
      cat: 'dig',
      catLabel: 'Dig & Simplify',
      title: 'When Not to Use It',
      example: 'Copy how others boil an egg. Save first principles for 3 cases: stuck, large & hard to undo, or everyone copies without knowing why.',
      rule: 'Copy for small, everyday decisions. Save first principles thinking for the problems where you are stuck or where a lot is at stake.'
    },
    {
      num: '13',
      cat: 'rebuild',
      catLabel: 'Rebuild & Test',
      title: 'Worked Case: No Time to Get Fit (Mark)',
      example: 'Mark dropped the 6-hour/week gym assumption and rebuilt from physical facts into 20 minutes of home resistance, 3×/week (1 hour total).',
      rule: 'Strip a "no time" obstacle down to what the body or task truly needs, then rebuild the lightest version that works.'
    },
    {
      num: '14',
      cat: 'rebuild',
      catLabel: 'Rebuild & Test',
      title: 'Worked Case: The Course She Did Not Need (Sara)',
      example: 'Instead of a $40,000, 2-year marketing degree, Sara ran a free local campaign, measured real customer results, and brought that proof to interviews.',
      rule: 'Ask what proof the decision-maker actually wants before paying years and thousands for a traditional credential.'
    },
    {
      num: '15',
      cat: 'spot',
      catLabel: 'Spot Assumptions',
      title: 'Why It Feels Uncomfortable',
      example: 'Asking "Why do we do it this way?" in a meeting feels naive—until the whole room goes quiet because nobody remembers.',
      rule: 'Expect to feel awkward when you ask the basic questions. Ask them anyway, and notice how often nobody has an answer.'
    },
    {
      num: '16',
      cat: 'rebuild',
      catLabel: 'Rebuild & Test',
      title: 'Break Down Any Problem on One Page',
      example: '5 steps: 1) Problem in 1 sentence → 2) List every belief → 3) Cross out unchecked beliefs → 4) Circle facts → 5) Write 3 new solutions from circled facts alone.',
      rule: 'Put the whole problem on one sheet of paper and generate three fresh moves using only your circled facts.'
    },
    {
      num: '17',
      cat: 'spot',
      catLabel: 'Spot Assumptions',
      title: 'Five Questions That Break an Assumption',
      example: 'How do I know this is true? Where did it come from? Who gains if I believe it? What would prove it wrong? What would I do if it were not true?',
      rule: 'Before you make a big decision, run the belief it depends on most through all five questions.'
    }
  ];

  const SO_FIELD_GUIDE_FILTERS = [
    { id: 'all', label: 'All 15' },
    { id: 'traps', label: 'Spotting Traps' },
    { id: 'time', label: 'Time & Patience' },
    { id: 'cases', label: 'Work Cases' }
  ];

  const SO_FIELD_GUIDE_RULES = [
    {
      num: '01',
      cat: 'traps',
      catLabel: 'Spotting Traps',
      title: 'First-Order vs. Second-Order',
      example: 'A new car on credit feels great today, but five years of monthly payments quietly limit which job you can leave and what risks you can take.',
      rule: 'Before a decision, write down what happens straight away, then what that will lead to a year from now. Judge the decision by both.'
    },
    {
      num: '02',
      cat: 'traps',
      catLabel: 'Spotting Traps',
      title: 'Ask "And Then What?"',
      example: 'Quitting on the spot after a bad day brings instant relief—then a months-long job hunt drains six weeks of rent savings until you take a worse job in a hurry.',
      rule: 'Ask "and then what?" at least three times before any decision you cannot easily undo.'
    },
    {
      num: '03',
      cat: 'traps',
      catLabel: 'Spotting Traps',
      title: 'You Can Never Do Just One Thing',
      example: 'Rewarding support staff for closing tickets fast drops closing times—while staff give short answers and close unsolved tickets, causing angrier reopenings.',
      rule: 'When you set a goal or a reward, ask what the easiest way to hit it would be. That is what people will do.'
    },
    {
      num: '04',
      cat: 'traps',
      catLabel: 'Spotting Traps',
      title: 'When the Fix Makes It Worse (Cobra Effect)',
      example: 'A bounty on cobras in Delhi led people to breed snakes for cash—and when the bounty ended, they released them, leaving more cobras than before.',
      rule: 'Before you try to fix a problem by paying for results, ask whether anyone could earn more by keeping the problem going.'
    },
    {
      num: '05',
      cat: 'traps',
      catLabel: 'Spotting Traps',
      title: 'People React to What You Do',
      example: 'A shop cuts prices 20% and wins traffic for a week—until the rival across the street cuts 20% too, leaving both with the same customers and lower pay.',
      rule: 'Before you make a move that affects other people, ask how they are likely to respond, and what your result looks like after they do.'
    },
    {
      num: '06',
      cat: 'time',
      catLabel: 'Time & Patience',
      title: 'Bad Now, Good Later',
      example: 'Studying two evenings a week while working full time feels rough in Year 1—less free time, fewer invites—before creating a compounding career gap in Year 2+.',
      rule: 'When a choice feels bad now, ask what it leads to in a year. If the later result is good, the bad feeling is the price you pay, not a sign you chose wrong.'
    },
    {
      num: '07',
      cat: 'time',
      catLabel: 'Time & Patience',
      title: '10 Minutes, 10 Months, 10 Years',
      example: 'Skipping a close friend’s wedding for a work deadline feels sensible in 10 minutes, forgotten at work in 10 months, and still on the wall in 10 years.',
      rule: 'For any hard choice, write down how you expect to feel about it in ten minutes, ten months and ten years. Give the ten-year answer the most weight.'
    },
    {
      num: '08',
      cat: 'cases',
      catLabel: 'Work Cases',
      title: 'Think One Step Past the Crowd',
      example: 'First-level thinking says "Good company, buy." Howard Marks’s second-level thinking asks if everyone already agrees—meaning the price is already high.',
      rule: 'When everyone agrees on something, ask what they have already done about it. The opportunity is usually in what they have not yet noticed.'
    },
    {
      num: '09',
      cat: 'time',
      catLabel: 'Time & Patience',
      title: 'Playing the Long Game',
      example: 'Jeff Bezos’s 1997 Amazon letter accepted years of losses building warehouses and lower prices until 2003—building a moat rivals chasing quick profit could not catch.',
      rule: 'Look for choices where the first result is bad but the later result is very good. Few people will compete with you for them.'
    },
    {
      num: '10',
      cat: 'time',
      catLabel: 'Time & Patience',
      title: 'Small Effects Add Up',
      example: 'Sleeping one hour less gains an hour on Day 1—by Day 30, hidden fatigue makes you slower, error-prone, and getting less done overall.',
      rule: 'For any daily habit, ask what it will add up to after a year of doing it every day. Judge the habit by that total, not by a single day.'
    },
    {
      num: '11',
      cat: 'traps',
      catLabel: 'Spotting Traps',
      title: 'Map the Chain on Paper',
      example: 'Write your decision at the top, then three rows of ripples below—1st, 2nd, and 3rd order—marking (+) and (-), and read the bottom row first.',
      rule: 'For a big decision, draw at least three rows of effects before you choose. Read the bottom row first.'
    },
    {
      num: '12',
      cat: 'time',
      catLabel: 'Time & Patience',
      title: 'When Not to Use It',
      example: 'Don’t waste second-order energy on lunch or commute turns. Save it for the 3 Gates: big impact, hard to undo, or other people will react.',
      rule: 'Decide small, everyday things quickly. Save second-order thinking for decisions that are big, hard to undo or likely to make other people react.'
    },
    {
      num: '13',
      cat: 'cases',
      catLabel: 'Work Cases',
      title: 'Worked Case: The Promotion',
      example: 'Anna’s +20% manager offer meant +25% hours in meetings (-4% real hourly pay after tax) and rusty design skills. She negotiated a senior design role with part of the raise.',
      rule: 'Check real hourly pay and long-term skill drift—and look for a better third option before saying a flat yes or no.'
    },
    {
      num: '14',
      cat: 'cases',
      catLabel: 'Work Cases',
      title: 'Worked Case: The Big Sale',
      example: 'Instead of a 40%-off week that trains regulars to wait for discounts and sparks rival price cuts, Tom launched a buy-9-get-1 loyalty card whose ripples all pointed up.',
      rule: 'Skip flashy short-term promos that train the wrong habit; pick slower levers where every follow-on effect strengthens your core.'
    },
    {
      num: '15',
      cat: 'time',
      catLabel: 'Time & Patience',
      title: 'Why Most People Stop at Step One',
      example: 'Immediate rewards arrive loudly while second-order payoffs arrive quietly—so 99 people stop at Step One while 1 goes on to Step Two.',
      rule: 'Expect your best decisions to look wrong to other people at first. Judge them by where they lead, not by how they look in the first few weeks.'
    }
  ];

  // First Principles Part 2 — 14-Rule Mastery Field Guide
  const FP2_FIELD_GUIDE_FILTERS = [
    { id: 'all', label: 'All 14' },
    { id: 'check', label: 'Spot & Check' },
    { id: 'strip', label: 'Dig & Strip' },
    { id: 'test', label: 'Rebuild & Test' }
  ];

  const FP2_FIELD_GUIDE_RULES = [
    {
      num: '01',
      cat: 'check',
      catLabel: 'Spot & Check',
      title: 'Three Signs You Are Copying',
      example: 'A solution pops into your head instantly, you know who does it but not why, and you call it what you are "supposed to" do.',
      rule: 'Watch for instant answers, unexplained imitators, and "supposed to" language—they signal a copied solution, not a checked fact.'
    },
    {
      num: '02',
      cat: 'check',
      catLabel: 'Spot & Check',
      title: 'Three Kinds of Fact vs. Custom',
      example: '24 hours in a day (Nature), the exact wording of a contract (Written Rule), and your goal—everything else is Custom.',
      rule: 'Separate what nature fixes, what a written rule actually says, and what you want. Everything else is custom and can change.'
    },
    {
      num: '03',
      cat: 'check',
      catLabel: 'Spot & Check',
      title: 'Check the Source, Not Ten People',
      example: 'Engineers copied John Smeaton’s 1759 lift number for 140 years until the Wright brothers measured 200 wings in a 6-foot wind tunnel.',
      rule: 'Measure it yourself, read the document, or ask the decision-maker. Hearing the same claim from ten people may just be one source repeated.'
    },
    {
      num: '04',
      cat: 'check',
      catLabel: 'Spot & Check',
      title: 'Mark Every Belief F · R · H · G',
      example: 'Put F (checked fact), R (written rule you read), H (habit), or G (guess) on every belief—and write how you checked every F.',
      rule: 'Feeling sure is not checking. If you cannot write how you verified a fact, downgrade it to G or H and test it.'
    },
    {
      num: '05',
      cat: 'strip',
      catLabel: 'Dig & Strip',
      title: 'Strip the Solution From the Goal',
      example: 'Shipping lines asked how to "run ships cheaper"; Malcom McLean asked how to "get goods from factory to customer for less" and cut loading from $5.83 to 16¢/ton.',
      rule: 'Check the nouns in your goal line. If it names a product, method, place, or qualification, a solution is still hiding inside it.'
    },
    {
      num: '06',
      cat: 'strip',
      catLabel: 'Dig & Strip',
      title: 'Stop Before "To Be Happy"',
      example: 'Asking "what is it for?" 3–4 rounds uncovers a real goal; asking 7 times lands on "be happy", which gives nothing to build.',
      rule: 'Stop asking "what is it for?" at the last answer that still tells you what concrete success looks like—with no method inside it.'
    },
    {
      num: '07',
      cat: 'strip',
      catLabel: 'Dig & Strip',
      title: 'Why Leftover Habits Last (Fosbury Flop)',
      example: 'Foam mats replaced sand pits in the 1960s, yet jumpers kept leaping face-down until Dick Fosbury read the one-foot rule and jumped backwards.',
      rule: 'People copy what they see, not why it began. Whenever a limit is not nature, a written rule, or your goal, check if its original reason is gone.'
    },
    {
      num: '08',
      cat: 'strip',
      catLabel: 'Dig & Strip',
      title: 'Check Why Before Dropping a Limit',
      example: 'Reason gone → drop it. Reason still applies → keep it as a fact. No reason found → ask someone experienced, then test.',
      rule: 'Not knowing why a rule exists does not prove it is useless. Find out what it protects against before removing it.'
    },
    {
      num: '09',
      cat: 'strip',
      catLabel: 'Dig & Strip',
      title: 'Avoid the Two "Why?" Traps',
      example: 'Stopping at "someone was careless" blames a person; stopping at "the economy" hits a cause too big to change.',
      rule: 'If your "why?" ends at a person, ask what made the mistake possible. If it ends at something too big, back up one step and find a cause you can change.'
    },
    {
      num: '10',
      cat: 'strip',
      catLabel: 'Dig & Strip',
      title: 'Read Whys Backwards With "Therefore"',
      example: 'No strainer → therefore metal scraps got in → therefore pump shaft wore down → therefore bearing ran dry → therefore fuse blew.',
      rule: 'Test your root-cause chain backwards using "therefore". Wherever one link fails to cause the next, that exact step is wrong.'
    },
    {
      num: '11',
      cat: 'strip',
      catLabel: 'Dig & Strip',
      title: 'Split a Cost on One Sheet of Paper',
      example: 'List every part of the standard solution with its verified cost in dollars or hours, then compare against the smallest version that works.',
      rule: 'Start with the single largest verified line item on your sheet and ask what it is actually paying for.'
    },
    {
      num: '12',
      cat: 'test',
      catLabel: 'Rebuild & Test',
      title: 'Hide the Standard Solution While Rebuilding',
      example: 'Turn the standard solution face-down, draft three routes from checked facts alone, then flip it back over to compare every difference.',
      rule: 'Build at least three routes before judging—your first two are usually the standard solution in disguise; the third uses the facts.'
    },
    {
      num: '13',
      cat: 'test',
      catLabel: 'Rebuild & Test',
      title: 'Shorten the Chain (0.9¹⁰ = 35%)',
      example: 'Ten steps at 90% certainty each only have a 35% chance of all working together—cutting to 3 steps raises odds to 73%.',
      rule: 'When two plans reach the same goal, pick the one with fewer steps—probabilities multiply faster than intuition expects.'
    },
    {
      num: '14',
      cat: 'test',
      catLabel: 'Rebuild & Test',
      title: 'Three Features of a Good Test & How to Ask',
      example: 'Feynman clamped O-ring rubber in iced water. Ask the longest-tenured person "What was the reason for doing it this way?"—never "Why are we still doing this?"',
      rule: 'Test the belief your plan depends on most, keep it cheap, write pass/fail rules beforehand, and ask for reasons with curiosity, not accusation.'
    }
  ];

  const APPLY_FP2_STARTERS = {
    work: [
      {
        label: 'SpaceX Falcon 1 (Worked Example)',
        problem: 'Buying a finished rocket to send a payload to Mars costs tens of millions',
        goal: 'Send a payload to Mars for far less than a finished rocket price',
        b1: 'Raw aluminium, titanium, copper & carbon fibre cost ~2% of a rocket',
        t1: 'F',
        b2: 'Rockets must be bought finished from legacy makers and thrown away',
        t2: 'H',
        b3: 'A new company can build a rocket that reaches orbit',
        t3: 'G',
        stdCost: 'Tens of millions',
        minCost: '~2% in raw materials',
        route: 'Buy raw materials and build a reusable rocket in-house',
        stdRight: 'Rockets are hard; legacy makers have decades of practice',
        test: 'Build and launch a small rocket (Falcon 1) before a large one',
        goIf: 'Small rocket reaches orbit reliably',
        dropIf: 'Cannot reach orbit within test budget'
      },
      {
        label: 'Cut a 3-month vendor quote in half',
        problem: 'Hiring an agency to launch our new landing page costs $35,000 and takes 12 weeks',
        goal: 'Put a clear, converting offer in front of 200 target buyers this month',
        b1: 'We already have product screenshots, copy, and a live payment link',
        t1: 'F',
        b2: 'Every launch needs a custom 12-week agency brand sprint first',
        t2: 'H',
        b3: 'Buyers will reject a simple single-page checkout',
        t3: 'G',
        stdCost: '$35,000 / 12 weeks',
        minCost: '$200 / 1 weekend',
        route: 'Ship one focused page with a real checkout button in 48 hours',
        stdRight: 'Polished positioning avoids confusing first-time visitors',
        test: 'Send 50 qualified prospects to the simple page and track paid orders',
        goIf: '3+ paid buyers within 7 days',
        dropIf: '0 paid buyers after 50 visits'
      }
    ],
    personal: [
      {
        label: 'Switch careers without a $40k degree',
        problem: 'Switching into product design seems to require a $40,000 two-year degree',
        goal: 'Get hired into a paid design role within six months',
        b1: 'Hiring managers look at 3 strong real-world case studies first',
        t1: 'F',
        b2: 'Everyone gets a master’s degree before applying',
        t2: 'H',
        b3: 'HR filters out every applicant without a design degree',
        t3: 'G',
        stdCost: '$40,000 / 2 years',
        minCost: '$0 / 6 weeks',
        route: 'Redesign 3 real local business flows and show before/after metrics',
        stdRight: 'Degree programs provide structured critiques and peer networks',
        test: 'Send 10 hiring managers one live redesign and ask for a 15-min review',
        goIf: '3+ positive portfolio calls in 2 weeks',
        dropIf: 'All 10 say a formal degree is mandatory'
      }
    ]
  };

  const APPLY_STARTERS = {
    work: [
      'A 3-hour weekly report nobody reads all of',
      'Paying for a pricey course before checking what hiring managers want',
      'A team routine everyone copies without knowing why'
    ],
    personal: [
      'Losing 10 minutes every morning looking for keys & wallet',
      'Feeling like I have "no time" for a 6-hour/week gym plan',
      'Testing a side-business idea before quitting my job'
    ]
  };

  const FIVE_BREAK_QUESTIONS = [
    {
      short: "How do I know it's true?",
      prompt: 'Have you personally checked or measured this—or are you repeating what someone else once told you?'
    },
    {
      short: 'Where did it come from?',
      prompt: 'Who first set this rule, and does their original reason still apply today?'
    },
    {
      short: 'Who gains if I believe it?',
      prompt: 'Does a seller, institution, or old habit benefit from keeping this belief unquestioned?'
    },
    {
      short: 'What would prove it wrong?',
      prompt: 'What tiny, cheap experiment could test this assumption this week?'
    },
    {
      short: "What if it weren't true?",
      prompt: 'If this rule disappeared tomorrow, what much simpler answer would you try first?'
    }
  ];

  const APPLY_SO_STARTERS = {
    work: [
      'Accepting a promotion with 10 extra hours a week',
      'Cutting prices 20% to beat a competitor this quarter',
      'Rewarding the team purely on how fast tasks close'
    ],
    personal: [
      'Financing a newer car with a 5-year monthly payment',
      'Quitting a frustrating job before lining up the next one',
      'Skipping a close friend’s milestone for a busy work week'
    ]
  };

  const APPLY_SYS_STARTERS = {
    work: [
      {
        label: 'Projects keep piling up waiting on approvals',
        stock: 'Finished shipped projects'
      },
      {
        label: 'Calendar packed to 100% breaks on every surprise',
        stock: 'Protected focus time & slack'
      },
      {
        label: 'One slow handoff step stalls our entire team',
        stock: 'Completed team output per week'
      }
    ],
    personal: [
      {
        label: 'Pay raises disappear into monthly spending',
        stock: 'Monthly savings balance'
      },
      {
        label: 'Skipping a morning habit because setup takes too many steps',
        stock: 'Consistent weekly mornings'
      },
      {
        label: 'Reaching for a quick fix that makes next week harder',
        stock: 'Calm energy & cash buffer'
      }
    ]
  };

  const LEVERAGE_LEVEL_HINTS = {
    Amounts:
      'Amounts get absorbed quickly—can you push at a Habit, Rule, or Aim instead?',
    Habits:
      'Habits change an inflow or outflow steadily once you make starting effortless.',
    Rules:
      'Rules decide once in advance (like an automatic transfer or WIP cap) so willpower is not needed every day.',
    'The aim':
      'The aim is the strongest lever—changing what the whole system tries to achieve reshapes everything beneath it.'
  };

  // =========================================================================
  // Authored SVG Icons (Consistent rounded stroke & fill voice, zero emoji)
  // =========================================================================

  function getStoneIconSvg(name) {
    switch (name) {
      case 'clock':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="11" stroke="currentColor" stroke-width="2.7"/>
          <path d="M16 10.5v6l4 2.5" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
      case 'bolt':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M17.5 4.5L8 17.5h7.2L14 27.5l10-13h-7.2l.7-10z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
        </svg>`;
      case 'compass':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="11" stroke="currentColor" stroke-width="2.6"/>
          <path d="M20.8 11.2l-2.6 7-7 2.6 2.6-7 7-2.6z" fill="currentColor"/>
        </svg>`;
      case 'ripple':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="3.2" fill="currentColor"/>
          <circle cx="16" cy="16" r="7.5" stroke="currentColor" stroke-width="2.4"/>
          <circle cx="16" cy="16" r="11.6" stroke="currentColor" stroke-width="2" stroke-dasharray="3.5 3.5"/>
        </svg>`;
      case 'waves':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M5 12c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.5 7 0" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M5 18.5c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.5 7 0" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M8.5 24.5c2-1.8 4-1.8 6 0s4 1.8 6 0" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        </svg>`;
      case 'horizon':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10.5" stroke="currentColor" stroke-width="2.5"/>
          <path d="M16 9v7l5.2 3.2" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="16" cy="16" r="2" fill="currentColor"/>
        </svg>`;
      case 'scale':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 6v19M9 25h14M7 12h18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M7 12l-2.5 6h5L7 12zM25 12l-2.5 6h5L25 12z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        </svg>`;
      case 'shield':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 5.5l9 3.5v6.8c0 5.6-3.8 9.7-9 11.4-5.2-1.7-9-5.8-9-11.4V9l9-3.5z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M12.2 16.2l2.6 2.6 5.2-5.4" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
      case 'loop':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="9.5" stroke="currentColor" stroke-width="2.5"/>
          <circle cx="16" cy="16" r="3" fill="currentColor"/>
          <circle cx="16" cy="6.5" r="2.4" fill="currentColor"/>
          <circle cx="25.5" cy="16" r="2.4" fill="currentColor"/>
          <circle cx="6.5" cy="16" r="2.4" fill="currentColor"/>
        </svg>`;
      case 'bars':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="4.5" height="16" rx="2.2" fill="currentColor"/>
          <rect x="13.75" y="18" width="4.5" height="8" rx="2.2" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="2"/>
          <rect x="21.5" y="10" width="4.5" height="16" rx="2.2" fill="currentColor"/>
        </svg>`;
      case 'stair':
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 25h5.5v-5.5H17V14h5.5V8.5H26" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M22.5 8.5H26V12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
      case 'sun':
      default:
        return `<svg class="stone-glyph" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="5.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2.6"/>
          <path d="M16 5.5v2.3M16 24.2v2.3M5.5 16h2.3M24.2 16h2.3M8.6 8.6l1.7 1.7M21.7 21.7l1.7 1.7M23.4 8.6l-1.7 1.7M10.3 21.7l-1.7 1.7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        </svg>`;
    }
  }

  const STAR_BADGE_SVG = `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M10 2.5l2.2 4.6 5.1.7-3.7 3.5.9 5.1L10 14l-4.5 2.4.9-5.1-3.7-3.5 5.1-.7L10 2.5z" fill="currentColor"/>
  </svg>`;

  const CHECK_SM_SVG = `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M4.5 10.5l3.5 3.5 7.5-8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  // =========================================================================
  // Persistent State (localStorage: gt-v4-sunlit)
  // =========================================================================

  function loadState() {
    const fallback = {
      activeTopic: 'first-principles',
      activeFpPart: 1,
      completedIds: [],
      completedFp2Ids: [],
      completedSecondOrderIds: [],
      completedSystemsIds: [],
      fp2UnlockedEarly: false,
      secondOrderUnlockedEarly: false,
      systemsUnlockedEarly: false,
      soundOn: true,
      savedPeels: [],
      savedBreakdowns: [],
      savedChains: [],
      savedSystems: [],
      savedRules: [],
      usedRules: [],
      day: 1
    };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const validTopic =
        parsed.activeTopic === 'second-order' || parsed.activeTopic === 'systems-thinking'
          ? parsed.activeTopic
          : 'first-principles';
      const validFpIds = new Set(FP_SESSIONS.map((s) => s.id));
      const validFp2Ids = new Set(FP2_SESSIONS.map((s) => s.id));
      const validSoIds = new Set(SO_SESSIONS.map((s) => s.id));
      const validSysIds = new Set(SYS_SESSIONS.map((s) => s.id));
      return {
        activeTopic: validTopic,
        activeFpPart: parsed.activeFpPart === 2 ? 2 : 1,
        completedIds: Array.isArray(parsed.completedIds)
          ? parsed.completedIds.filter((id) => validFpIds.has(id))
          : [],
        completedFp2Ids: Array.isArray(parsed.completedFp2Ids)
          ? parsed.completedFp2Ids.filter((id) => validFp2Ids.has(id))
          : [],
        completedSecondOrderIds: Array.isArray(parsed.completedSecondOrderIds)
          ? parsed.completedSecondOrderIds.filter((id) => validSoIds.has(id))
          : [],
        completedSystemsIds: Array.isArray(parsed.completedSystemsIds)
          ? parsed.completedSystemsIds.filter((id) => validSysIds.has(id))
          : [],
        fp2UnlockedEarly: Boolean(parsed.fp2UnlockedEarly),
        secondOrderUnlockedEarly: Boolean(parsed.secondOrderUnlockedEarly),
        systemsUnlockedEarly: Boolean(parsed.systemsUnlockedEarly),
        soundOn: typeof parsed.soundOn === 'boolean' ? parsed.soundOn : true,
        savedPeels: Array.isArray(parsed.savedPeels) ? parsed.savedPeels : [],
        savedBreakdowns: Array.isArray(parsed.savedBreakdowns) ? parsed.savedBreakdowns : [],
        savedChains: Array.isArray(parsed.savedChains) ? parsed.savedChains : [],
        savedSystems: Array.isArray(parsed.savedSystems) ? parsed.savedSystems : [],
        savedRules: Array.isArray(parsed.savedRules)
          ? parsed.savedRules.filter((k) => typeof k === 'string')
          : [],
        usedRules: Array.isArray(parsed.usedRules)
          ? parsed.usedRules.filter((k) => typeof k === 'string')
          : [],
        day: typeof parsed.day === 'number' && parsed.day >= 1 ? parsed.day : 1
      };
    } catch (_err) {
      return fallback;
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Storage unavailable; state remains live in memory
    }
  }

  const state = loadState();

  function isFp2Unlocked() {
    return (
      state.completedIds.length >= FP_SESSIONS.length ||
      state.fp2UnlockedEarly === true
    );
  }

  function isFpPart2Active() {
    return state.activeTopic === 'first-principles' && state.activeFpPart === 2 && isFp2Unlocked();
  }

  function isSecondOrderUnlocked() {
    return (
      state.completedIds.length >= FP_SESSIONS.length ||
      state.secondOrderUnlockedEarly === true
    );
  }

  function isSystemsUnlocked() {
    return (
      state.completedSecondOrderIds.length >= SO_SESSIONS.length ||
      state.systemsUnlockedEarly === true
    );
  }

  // Ensure activeTopic never stays on a locked module
  if (state.activeFpPart === 2 && !isFp2Unlocked()) {
    state.activeFpPart = 1;
  }
  if (state.activeTopic === 'second-order' && !isSecondOrderUnlocked()) {
    state.activeTopic = 'first-principles';
  }
  if (state.activeTopic === 'systems-thinking' && !isSystemsUnlocked()) {
    state.activeTopic = 'first-principles';
  }

  function getActiveSessions() {
    if (state.activeTopic === 'systems-thinking') return SYS_SESSIONS;
    if (state.activeTopic === 'second-order') return SO_SESSIONS;
    if (isFpPart2Active()) return FP2_SESSIONS;
    return FP_SESSIONS;
  }

  function getCompletedList() {
    if (state.activeTopic === 'systems-thinking') return state.completedSystemsIds;
    if (state.activeTopic === 'second-order') return state.completedSecondOrderIds;
    if (isFpPart2Active()) return state.completedFp2Ids;
    return state.completedIds;
  }

  function getNextUnfinishedSession() {
    const list = getActiveSessions();
    const done = getCompletedList();
    return list.find((s) => !done.includes(s.id)) || list[0];
  }

  // =========================================================================
  // Gentle Web Audio Tactile Sound Engine (zero external assets)
  // =========================================================================

  let audioCtx = null;

  function ensureAudio() {
    if (!state.soundOn) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (_err) {
      return null;
    }
  }

  function playTone({ freq, endFreq, duration, type = 'sine', gain = 0.09, delay = 0 }) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    pop() {
      playTone({ freq: 310, endFreq: 690, duration: 0.13, type: 'sine', gain: 0.11 });
    },
    lock() {
      playTone({ freq: 440, endFreq: 442, duration: 0.18, type: 'triangle', gain: 0.1 });
      playTone({ freq: 659.25, duration: 0.24, type: 'sine', gain: 0.08, delay: 0.06 });
    },
    ripple(stepIdx) {
      const notes = [392.0, 493.88, 587.33];
      const base = notes[stepIdx % notes.length];
      playTone({ freq: base, endFreq: base * 1.06, duration: 0.2, type: 'sine', gain: 0.1 });
    },
    wobble() {
      playTone({ freq: 210, endFreq: 165, duration: 0.15, type: 'triangle', gain: 0.08 });
    },
    celebrate() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playTone({ freq: f, duration: 0.34, type: 'sine', gain: 0.085, delay: idx * 0.075 });
      });
    },
    click() {
      playTone({ freq: 520, endFreq: 420, duration: 0.045, type: 'sine', gain: 0.04 });
    }
  };

  // =========================================================================
  // Canvas Micro-Confetti & Golden Spark Burst
  // =========================================================================

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let confettiAnimId = null;

  function fireConfettiBurst() {
    if (prefersReducedMotion()) return;
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#FF7A30', '#269B6C', '#F5B73B', '#F39B7E', '#FAD068', '#34B57F'];
    const originX = width * 0.5;
    const originY = height * 0.42;

    const particles = Array.from({ length: 72 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 72 + (Math.random() - 0.5) * 0.35;
      const speed = 3.6 + Math.random() * 7.8;
      return {
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.6,
        size: 5 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: colors[idx % colors.length],
        shape: idx % 3 === 0 ? 'spark' : idx % 2 === 0 ? 'pill' : 'dot',
        alpha: 1
      };
    });

    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        p.alpha -= 0.013;

        if (p.alpha <= 0) continue;
        alive += 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'dot') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'spark') {
          const s = p.size * 0.72;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.roundRect(-p.size * 0.6, -p.size * 0.32, p.size * 1.2, p.size * 0.64, 3);
          ctx.fill();
        }
        ctx.restore();
      }

      if (alive > 0) {
        confettiAnimId = requestAnimationFrame(drawFrame);
      } else {
        ctx.clearRect(0, 0, width, height);
        confettiAnimId = null;
      }
    }

    confettiAnimId = requestAnimationFrame(drawFrame);
  }

  // =========================================================================
  // DOM References
  // =========================================================================

  const els = {
    topicBtn: document.getElementById('topic-switcher-btn'),
    topicPillDot: document.getElementById('topic-pill-dot'),
    topicPillLabel: document.getElementById('topic-pill-label'),
    topicLabelFull: document.getElementById('topic-label-full'),
    topicLabelCompact: document.getElementById('topic-label-compact'),
    topicPopover: document.getElementById('topic-popover'),
    topicFpRow: document.getElementById('topic-fp-row'),
    topicFpMeta: document.getElementById('topic-fp-meta'),
    topicFpBadge: document.getElementById('topic-fp-badge'),
    topicSoRow: document.getElementById('topic-so-row'),
    topicSoIcon: document.getElementById('topic-so-icon'),
    topicSoLockSvg: document.getElementById('topic-so-lock-svg'),
    topicSoRippleSvg: document.getElementById('topic-so-ripple-svg'),
    topicSoMeta: document.getElementById('topic-so-meta'),
    topicSoBadge: document.getElementById('topic-so-badge'),
    topicSysRow: document.getElementById('topic-sys-row'),
    topicSysIcon: document.getElementById('topic-sys-icon'),
    topicSysLockSvg: document.getElementById('topic-sys-lock-svg'),
    topicSysLoopSvg: document.getElementById('topic-sys-loop-svg'),
    topicSysMeta: document.getElementById('topic-sys-meta'),
    topicSysBadge: document.getElementById('topic-sys-badge'),
    habitRingFill: document.getElementById('habit-ring-fill'),
    habitRingText: document.getElementById('habit-ring-text'),
    globalSoundBtn: document.getElementById('global-sound-btn'),
    stageSoundBtn: document.getElementById('stage-sound-btn'),

    fpPartSwitch: document.getElementById('fp-part-switch'),
    fpPart1Tab: document.getElementById('fp-part1-tab'),
    fpPart2Tab: document.getElementById('fp-part2-tab'),
    fpPart1Count: document.getElementById('fp-part1-count'),
    fpPart2Count: document.getElementById('fp-part2-count'),
    fpPart2Lock: document.getElementById('fp-part2-lock'),
    fpPart2Dot: document.getElementById('fp-part2-dot'),

    heroHeading: document.getElementById('hero-heading'),
    heroLead: document.getElementById('hero-lead'),
    heroContextChip: document.getElementById('hero-context-chip'),
    heroNextName: document.getElementById('hero-next-name'),
    startTodayBtn: document.getElementById('start-today-btn'),
    startTodayLabel: document.getElementById('start-today-label'),
    heroMetaNote: document.getElementById('hero-meta-note'),
    heroArtFrame: document.getElementById('hero-art-frame'),

    pathHeading: document.getElementById('path-heading'),
    pathSub: document.getElementById('path-sub'),
    windingStage: document.getElementById('winding-stage'),
    windingSvg: document.getElementById('winding-svg'),
    trailShadow: document.getElementById('trail-shadow'),
    trailBase: document.getElementById('trail-base'),
    trailProgress: document.getElementById('trail-progress'),
    pathNodes: document.getElementById('path-nodes'),
    portalBtn: document.getElementById('next-portal-btn'),
    portalLockIcon: document.getElementById('portal-lock-icon'),
    portalStarIcon: document.getElementById('portal-star-icon'),
    portalTitle: document.getElementById('portal-title'),
    portalDesc: document.getElementById('portal-desc'),
    portalPill: document.getElementById('portal-pill'),

    applyHeading: document.getElementById('apply-heading'),
    applyLead: document.getElementById('apply-lead'),
    applyWorkLabel: document.getElementById('apply-work-label'),
    applyPersonalLabel: document.getElementById('apply-personal-label'),
    savedPeels: document.getElementById('saved-peels'),
    savedPeelsTitle: document.getElementById('saved-peels-title'),
    savedCount: document.getElementById('saved-count'),
    savedList: document.getElementById('saved-list'),

    fieldGuideSection: document.getElementById('field-guide-section'),
    guideHeading: document.getElementById('guide-heading'),
    guideSub: document.getElementById('guide-sub'),
    guideSavedStat: document.getElementById('guide-saved-stat'),
    guideSavedStatText: document.getElementById('guide-saved-stat-text'),
    guideUsedStat: document.getElementById('guide-used-stat'),
    guideUsedStatText: document.getElementById('guide-used-stat-text'),
    guideSpotlight: document.getElementById('guide-spotlight'),
    spotlightKickerText: document.getElementById('spotlight-kicker-text'),
    spotlightCat: document.getElementById('spotlight-cat'),
    spotlightShuffleBtn: document.getElementById('spotlight-shuffle-btn'),
    spotlightTitle: document.getElementById('spotlight-title'),
    spotlightExample: document.getElementById('spotlight-example'),
    spotlightRevealBtn: document.getElementById('spotlight-reveal-btn'),
    spotlightRulePanel: document.getElementById('spotlight-rule-panel'),
    spotlightRuleText: document.getElementById('spotlight-rule-text'),
    spotlightSaveBtn: document.getElementById('spotlight-save-btn'),
    spotlightSaveLabel: document.getElementById('spotlight-save-label'),
    spotlightUsedBtn: document.getElementById('spotlight-used-btn'),
    spotlightUsedLabel: document.getElementById('spotlight-used-label'),
    spotlightApplyBtn: document.getElementById('spotlight-apply-btn'),
    spotlightShareBtn: document.getElementById('spotlight-share-btn'),
    spotlightShareLabel: document.getElementById('spotlight-share-label'),
    guideFilters: document.getElementById('guide-filters'),
    guideSearchInput: document.getElementById('guide-search-input'),
    guideSearchClear: document.getElementById('guide-search-clear'),
    guideFlipAllBtn: document.getElementById('guide-flip-all-btn'),
    guideFlipAllLabel: document.getElementById('guide-flip-all-label'),
    guideEmpty: document.getElementById('guide-empty'),
    guideEmptyTitle: document.getElementById('guide-empty-title'),
    guideEmptySub: document.getElementById('guide-empty-sub'),
    guideEmptyAction: document.getElementById('guide-empty-action'),
    guideGrid: document.getElementById('guide-grid'),
    guideMoreWrap: document.getElementById('guide-more-wrap'),
    guideMoreBtn: document.getElementById('guide-more-btn'),
    guideMoreLabel: document.getElementById('guide-more-label'),

    // Session Stage Modal
    sessionModal: document.getElementById('session-modal'),
    sessionCloseBtn: document.getElementById('session-close-btn'),
    stageProgressFill: document.getElementById('stage-progress-fill'),
    viewPeel: document.getElementById('view-peel'),
    viewChain: document.getElementById('view-chain'),
    viewSystem: document.getElementById('view-system'),
    viewMove: document.getElementById('view-move'),
    viewShare: document.getElementById('view-share'),
    stageContextChip: document.getElementById('stage-context-chip'),
    stageTitle: document.getElementById('stage-title'),
    stageStory: document.getElementById('stage-story'),
    fpWhysBox: document.getElementById('fp-whys-box'),
    fpWhysCount: document.getElementById('fp-whys-count'),
    fpWhysTrail: document.getElementById('fp-whys-trail'),
    btnFpAskWhy: document.getElementById('btn-fp-ask-why'),
    btnFpAskWhyLabel: document.getElementById('btn-fp-ask-why-label'),
    btnFpTherefore: document.getElementById('btn-fp-therefore'),
    btnFpThereforeLabel: document.getElementById('btn-fp-therefore-label'),
    fpWhysTraps: document.getElementById('fp-whys-traps'),
    fp2FrhgBox: document.getElementById('fp2-frhg-box'),
    fp2FrhgCount: document.getElementById('fp2-frhg-count'),
    fp2FrhgList: document.getElementById('fp2-frhg-list'),
    fp2FrhgNote: document.getElementById('fp2-frhg-note'),
    fp2GoalBox: document.getElementById('fp2-goal-box'),
    fp2GoalCount: document.getElementById('fp2-goal-count'),
    fp2GoalStairs: document.getElementById('fp2-goal-stairs'),
    fp2GoalNote: document.getElementById('fp2-goal-note'),
    fp2LimitBox: document.getElementById('fp2-limit-box'),
    fp2LimitCount: document.getElementById('fp2-limit-count'),
    fp2LimitTree: document.getElementById('fp2-limit-tree'),
    fp2LimitNote: document.getElementById('fp2-limit-note'),
    fp2ChainBox: document.getElementById('fp2-chain-box'),
    fp2ChainStepsPill: document.getElementById('fp2-chain-steps-pill'),
    fp2ChainPct: document.getElementById('fp2-chain-pct'),
    fp2ChainSub: document.getElementById('fp2-chain-sub'),
    fp2ChainFill: document.getElementById('fp2-chain-fill'),
    fp2ChainSlider: document.getElementById('fp2-chain-slider'),
    fp2ChainNote: document.getElementById('fp2-chain-note'),
    fpGateBox: document.getElementById('fp-gate-box'),
    fpGateCount: document.getElementById('fp-gate-count'),
    fpGatePills: document.getElementById('fp-gate-pills'),
    fpGateNote: document.getElementById('fp-gate-note'),
    blocksRemainingPill: document.getElementById('blocks-remaining-pill'),
    clayStack: document.getElementById('clay-stack'),
    bedrockTray: document.getElementById('bedrock-tray'),
    bedrockSlots: document.getElementById('bedrock-slots'),
    ahaToast: document.getElementById('aha-toast'),
    ahaText: document.getElementById('aha-text'),
    btnPeelHabit: document.getElementById('btn-peel-habit'),
    btnKeepFact: document.getElementById('btn-keep-fact'),

    // Second-Order Chain Stage elements
    soStageContextChip: document.getElementById('so-stage-context-chip'),
    soStageTitle: document.getElementById('so-stage-title'),
    soStageStory: document.getElementById('so-stage-story'),
    soGateBox: document.getElementById('so-gate-box'),
    soGateCount: document.getElementById('so-gate-count'),
    soGatePills: document.getElementById('so-gate-pills'),
    soGateNote: document.getElementById('so-gate-note'),
    soDialBox: document.getElementById('so-dial-box'),
    soDialCount: document.getElementById('so-dial-count'),
    soHorizonDial: document.getElementById('so-horizon-dial'),
    soHorizonValence: document.getElementById('so-horizon-valence'),
    soHorizonText: document.getElementById('so-horizon-text'),
    dominoRippleBar: document.getElementById('domino-ripple-bar'),
    dominoTrackFill: document.getElementById('domino-track-fill'),
    chainPrompt: document.getElementById('chain-prompt'),
    chainStepPill: document.getElementById('chain-step-pill'),
    chainBoard: document.getElementById('chain-board'),
    soDecisionText: document.getElementById('so-decision-text'),
    soChainRows: document.getElementById('so-chain-rows'),
    soAhaToast: document.getElementById('so-aha-toast'),
    soAhaText: document.getElementById('so-aha-text'),
    soChainChoices: document.getElementById('so-chain-choices'),
    soBottomBar: document.getElementById('so-bottom-bar'),
    btnReadBottomRow: document.getElementById('btn-read-bottom-row'),
    btnReadBottomLabel: document.getElementById('btn-read-bottom-label'),

    // Systems Thinking Iceberg Stage elements
    sysStageContextChip: document.getElementById('sys-stage-context-chip'),
    sysStageTitle: document.getElementById('sys-stage-title'),
    sysStageStory: document.getElementById('sys-stage-story'),
    sysBottleneckBox: document.getElementById('sys-bottleneck-box'),
    sysBottleneckCount: document.getElementById('sys-bottleneck-count'),
    sysThroughputBars: document.getElementById('sys-throughput-bars'),
    sysBottleneckNote: document.getElementById('sys-bottleneck-note'),
    sysStaircaseBox: document.getElementById('sys-staircase-box'),
    sysStaircaseCount: document.getElementById('sys-staircase-count'),
    sysLeverageStairs: document.getElementById('sys-leverage-stairs'),
    sysStaircaseNote: document.getElementById('sys-staircase-note'),
    icebergBar: document.getElementById('iceberg-bar'),
    sysPrompt: document.getElementById('sys-prompt'),
    sysStepPill: document.getElementById('sys-step-pill'),
    sysBoard: document.getElementById('sys-board'),
    sysSystemText: document.getElementById('sys-system-text'),
    sysRows: document.getElementById('sys-rows'),
    sysAhaToast: document.getElementById('sys-aha-toast'),
    sysAhaText: document.getElementById('sys-aha-text'),
    sysChoices: document.getElementById('sys-choices'),
    sysBottomBar: document.getElementById('sys-bottom-bar'),
    btnZoomLeverage: document.getElementById('btn-zoom-leverage'),
    btnZoomLeverageLabel: document.getElementById('btn-zoom-leverage-label'),

    moveStageHeading: document.getElementById('move-stage-heading'),
    moveStageStory: document.getElementById('move-stage-story'),
    lockedFactsBar: document.getElementById('locked-facts-bar'),
    moveChoices: document.getElementById('move-choices'),
    moveFeedback: document.getElementById('move-feedback'),

    celebrateTitle: document.getElementById('celebrate-title'),
    celebrateSub: document.getElementById('celebrate-sub'),
    shareCardImg: document.getElementById('share-card-img'),
    shareCardCanvasArt: document.getElementById('share-card-canvas-art'),
    shareCardPill: document.getElementById('share-card-pill'),
    shareCardQuote: document.getElementById('share-card-quote'),
    shareCardScenario: document.getElementById('share-card-scenario'),
    copyShareBtn: document.getElementById('copy-share-btn'),
    copyShareLabel: document.getElementById('copy-share-label'),
    savePngBtn: document.getElementById('save-png-btn'),
    savePngLabel: document.getElementById('save-png-label'),
    nextSessionBtn: document.getElementById('next-session-btn'),
    nextSessionLabel: document.getElementById('next-session-label'),

    // Apply Modal (First Principles)
    applyModal: document.getElementById('apply-modal'),
    applyCloseBtn: document.getElementById('apply-close-btn'),
    applyModeChip: document.getElementById('apply-mode-chip'),
    applyStepDots: document.getElementById('apply-step-dots'),
    applyStep1: document.getElementById('apply-step-1'),
    applyRuleBanner: document.getElementById('apply-rule-banner'),
    applyRuleEyebrow: document.getElementById('apply-rule-eyebrow'),
    applyRuleQuote: document.getElementById('apply-rule-quote'),
    applyStep2: document.getElementById('apply-step-2'),
    applyStep3: document.getElementById('apply-step-3'),
    applyStarters: document.getElementById('apply-starters'),
    applyProblemInput: document.getElementById('apply-problem-input'),
    applyFpGates: document.getElementById('apply-fp-gates'),
    applyFpGateHint: document.getElementById('apply-fp-gate-hint'),
    applyHabit1: document.getElementById('apply-habit-1'),
    applyHabit2: document.getElementById('apply-habit-2'),
    applyFiveQPills: document.getElementById('apply-five-q-pills'),
    applyFiveQPrompt: document.getElementById('apply-five-q-prompt'),
    applyFactInput: document.getElementById('apply-fact-input'),
    applyMoveInput: document.getElementById('apply-move-input'),
    applyTestInput: document.getElementById('apply-test-input'),
    miniBlock1: document.getElementById('mini-block-1'),
    miniBlock2: document.getElementById('mini-block-2'),
    applyError1: document.getElementById('apply-error-1'),
    applyError2: document.getElementById('apply-error-2'),
    applyError3: document.getElementById('apply-error-3'),
    applyNext1: document.getElementById('apply-next-1'),
    applyBack2: document.getElementById('apply-back-2'),
    applyNext2: document.getElementById('apply-next-2'),
    applyBack3: document.getElementById('apply-back-3'),
    applySaveBtn: document.getElementById('apply-save-btn'),

    // Apply Modal (Second-Order Thinking)
    applySoModal: document.getElementById('apply-so-modal'),
    applySoCloseBtn: document.getElementById('apply-so-close-btn'),
    applySoModeChip: document.getElementById('apply-so-mode-chip'),
    applySoStepDots: document.getElementById('apply-so-step-dots'),
    applySoStep1: document.getElementById('apply-so-step-1'),
    applySoRuleBanner: document.getElementById('apply-so-rule-banner'),
    applySoRuleEyebrow: document.getElementById('apply-so-rule-eyebrow'),
    applySoRuleQuote: document.getElementById('apply-so-rule-quote'),
    applySoStep2: document.getElementById('apply-so-step-2'),
    applySoStep3: document.getElementById('apply-so-step-3'),
    applySoStarters: document.getElementById('apply-so-starters'),
    applySoDecision: document.getElementById('apply-so-decision'),
    applySoGates: document.getElementById('apply-so-gates'),
    applySoGateHint: document.getElementById('apply-so-gate-hint'),
    applySoRow1: document.getElementById('apply-so-row-1'),
    applySoRow2: document.getElementById('apply-so-row-2'),
    applySoRow3: document.getElementById('apply-so-row-3'),
    applySoBottomPreview: document.getElementById('apply-so-bottom-preview'),
    applySoBottomText: document.getElementById('apply-so-bottom-text'),
    applySo10m: document.getElementById('apply-so-10m'),
    applySo10mo: document.getElementById('apply-so-10mo'),
    applySo10y: document.getElementById('apply-so-10y'),
    applySoMove: document.getElementById('apply-so-move'),
    applySoError1: document.getElementById('apply-so-error-1'),
    applySoError2: document.getElementById('apply-so-error-2'),
    applySoError3: document.getElementById('apply-so-error-3'),
    applySoNext1: document.getElementById('apply-so-next-1'),
    applySoBack2: document.getElementById('apply-so-back-2'),
    applySoNext2: document.getElementById('apply-so-next-2'),
    applySoBack3: document.getElementById('apply-so-back-3'),
    applySoSaveBtn: document.getElementById('apply-so-save-btn'),

    // Apply Modal (Systems Thinking)
    applySysModal: document.getElementById('apply-sys-modal'),
    applySysCloseBtn: document.getElementById('apply-sys-close-btn'),
    applySysModeChip: document.getElementById('apply-sys-mode-chip'),
    applySysStepDots: document.getElementById('apply-sys-step-dots'),
    applySysStep1: document.getElementById('apply-sys-step-1'),
    applySysRuleBanner: document.getElementById('apply-sys-rule-banner'),
    applySysRuleEyebrow: document.getElementById('apply-sys-rule-eyebrow'),
    applySysRuleQuote: document.getElementById('apply-sys-rule-quote'),
    applySysStep2: document.getElementById('apply-sys-step-2'),
    applySysStep3: document.getElementById('apply-sys-step-3'),
    applySysStarters: document.getElementById('apply-sys-starters'),
    applySysProblem: document.getElementById('apply-sys-problem'),
    applySysStock: document.getElementById('apply-sys-stock'),
    applySysInflow: document.getElementById('apply-sys-inflow'),
    applySysOutflow: document.getElementById('apply-sys-outflow'),
    applySysBottleneck: document.getElementById('apply-sys-bottleneck'),
    applySysStairs: document.getElementById('apply-sys-stairs'),
    applySysLevelHint: document.getElementById('apply-sys-level-hint'),
    applySysMove: document.getElementById('apply-sys-move'),
    applySysError1: document.getElementById('apply-sys-error-1'),
    applySysError2: document.getElementById('apply-sys-error-2'),
    applySysError3: document.getElementById('apply-sys-error-3'),
    applySysNext1: document.getElementById('apply-sys-next-1'),
    applySysBack2: document.getElementById('apply-sys-back-2'),
    applySysNext2: document.getElementById('apply-sys-next-2'),
    applySysBack3: document.getElementById('apply-sys-back-3'),
    applySysSaveBtn: document.getElementById('apply-sys-save-btn'),

    // First Principles Part 2 One-Page Breakdown Modal
    applyFp2Modal: document.getElementById('apply-fp2-modal'),
    applyFp2CloseBtn: document.getElementById('apply-fp2-close-btn'),
    applyFp2ModeChip: document.getElementById('apply-fp2-mode-chip'),
    applyFp2StepDots: document.getElementById('apply-fp2-step-dots'),
    applyFp2Step1: document.getElementById('apply-fp2-step-1'),
    applyFp2Step2: document.getElementById('apply-fp2-step-2'),
    applyFp2Step3: document.getElementById('apply-fp2-step-3'),
    applyFp2RuleBanner: document.getElementById('apply-fp2-rule-banner'),
    applyFp2RuleEyebrow: document.getElementById('apply-fp2-rule-eyebrow'),
    applyFp2RuleQuote: document.getElementById('apply-fp2-rule-quote'),
    applyFp2Starters: document.getElementById('apply-fp2-starters'),
    applyFp2Problem: document.getElementById('apply-fp2-problem'),
    applyFp2Goal: document.getElementById('apply-fp2-goal'),
    applyFp2BeliefRows: document.getElementById('apply-fp2-belief-rows'),
    applyFp2B1: document.getElementById('apply-fp2-b1'),
    applyFp2B2: document.getElementById('apply-fp2-b2'),
    applyFp2B3: document.getElementById('apply-fp2-b3'),
    applyFp2StdCost: document.getElementById('apply-fp2-std-cost'),
    applyFp2MinCost: document.getElementById('apply-fp2-min-cost'),
    applyFp2Route: document.getElementById('apply-fp2-route'),
    applyFp2StdRight: document.getElementById('apply-fp2-std-right'),
    applyFp2Test: document.getElementById('apply-fp2-test'),
    applyFp2Go: document.getElementById('apply-fp2-go'),
    applyFp2Drop: document.getElementById('apply-fp2-drop'),
    applyFp2Error1: document.getElementById('apply-fp2-error-1'),
    applyFp2Error2: document.getElementById('apply-fp2-error-2'),
    applyFp2Error3: document.getElementById('apply-fp2-error-3'),
    applyFp2Next1: document.getElementById('apply-fp2-next-1'),
    applyFp2Back2: document.getElementById('apply-fp2-back-2'),
    applyFp2Next2: document.getElementById('apply-fp2-next-2'),
    applyFp2Back3: document.getElementById('apply-fp2-back-3'),
    applyFp2SaveBtn: document.getElementById('apply-fp2-save-btn'),

    // First Principles Part 2 Teaser Modal
    fp2Modal: document.getElementById('fp2-modal'),
    fp2ModalCloseBtn: document.getElementById('fp2-modal-close-btn'),
    fp2ProgressNote: document.getElementById('fp2-progress-note'),
    fp2BackP1Btn: document.getElementById('fp2-back-p1-btn'),
    unlockFp2EarlyBtn: document.getElementById('unlock-fp2-early-btn'),

    // Systems Thinking Teaser Modal
    systemsModal: document.getElementById('systems-modal'),
    sysModalCloseBtn: document.getElementById('sys-modal-close-btn'),
    sysProgressNote: document.getElementById('sys-progress-note'),
    sysBackSoBtn: document.getElementById('sys-back-so-btn'),
    unlockSysEarlyBtn: document.getElementById('unlock-sys-early-btn'),

    // Second-Order Teaser Modal
    secondOrderModal: document.getElementById('second-order-modal'),
    soModalCloseBtn: document.getElementById('so-modal-close-btn'),
    soProgressNote: document.getElementById('so-progress-note'),
    soBackFpBtn: document.getElementById('so-back-fp-btn'),
    unlockSoEarlyBtn: document.getElementById('unlock-so-early-btn'),

    // Inversion Modal
    inversionModal: document.getElementById('inversion-modal'),
    invCloseBtn: document.getElementById('inv-close-btn'),
    invStatusChip: document.getElementById('inv-status-chip'),
    invProgressNote: document.getElementById('inv-progress-note'),
    invCtaBtn: document.getElementById('inv-cta-btn')
  };

  // =========================================================================
  // Topic Switching & Full Home Rendering
  // =========================================================================

  function switchTopic(topic, { playChime = false } = {}) {
    if (topic === 'second-order' && !isSecondOrderUnlocked()) {
      openSecondOrderTeaserModal();
      return;
    }
    if (topic === 'systems-thinking' && !isSystemsUnlocked()) {
      openSystemsTeaserModal();
      return;
    }
    state.activeTopic =
      topic === 'second-order' || topic === 'systems-thinking'
        ? topic
        : 'first-principles';
    activeGuideFilter = 'all';
    guideSearchQuery = '';
    guideExpanded = false;
    guideSpotlightRevealed = false;
    if (els.guideSearchInput) els.guideSearchInput.value = '';
    if (els.guideSearchClear) els.guideSearchClear.hidden = true;
    saveState();

    // Flip live 3D Three.js clay scene seamlessly
    const heroSceneMode = isFpPart2Active() ? 'first-principles-part-2' : state.activeTopic;
    if (els.heroArtFrame) {
      els.heroArtFrame.setAttribute('data-scene-mode', heroSceneMode);
    }

    if (playChime) sfx.celebrate();
    else sfx.click();

    renderAll();
  }

  function switchFpPart(part, { playChime = false } = {}) {
    if (part === 2 && !isFp2Unlocked()) {
      openFp2TeaserModal(els.fpPart2Tab);
      return;
    }
    state.activeTopic = 'first-principles';
    state.activeFpPart = part === 2 ? 2 : 1;
    activeGuideFilter = 'all';
    guideSearchQuery = '';
    guideExpanded = false;
    guideSpotlightRevealed = false;
    if (els.guideSearchInput) els.guideSearchInput.value = '';
    if (els.guideSearchClear) els.guideSearchClear.hidden = true;
    saveState();

    const heroSceneMode = isFpPart2Active() ? 'first-principles-part-2' : 'first-principles';
    if (els.heroArtFrame) {
      els.heroArtFrame.setAttribute('data-scene-mode', heroSceneMode);
    }
    if (playChime) sfx.celebrate();
    else sfx.click();
    renderAll();
  }

  function syncSoundButtons() {
    [els.globalSoundBtn, els.stageSoundBtn].forEach((btn) => {
      if (!btn) return;
      btn.setAttribute('aria-pressed', String(state.soundOn));
      btn.setAttribute('aria-label', state.soundOn ? 'Sound effects on' : 'Sound effects muted');
      const onIcon = btn.querySelector('.sound-on-icon');
      const offIcon = btn.querySelector('.sound-off-icon');
      if (onIcon) onIcon.hidden = !state.soundOn;
      if (offIcon) offIcon.hidden = state.soundOn;
    });
  }

  function renderHeaderAndHero() {
    const isFP = state.activeTopic === 'first-principles';
    const isFP2 = isFpPart2Active();
    const isSO = state.activeTopic === 'second-order';
    const isSys = state.activeTopic === 'systems-thinking';
    const fp2Unlocked = isFp2Unlocked();
    const soUnlocked = isSecondOrderUnlocked();
    const sysUnlocked = isSystemsUnlocked();
    const fpDone = state.completedIds.length;
    const fp2Done = state.completedFp2Ids.length;
    const soDone = state.completedSecondOrderIds.length;
    const sysDone = state.completedSystemsIds.length;

    const sessions = getActiveSessions();
    const doneList = getCompletedList();
    const doneCount = doneList.length;
    const total = sessions.length;
    const pct = doneCount / total;

    // Live 3D clay scene mode attribute
    const heroSceneMode = isFP2 ? 'first-principles-part-2' : state.activeTopic;
    if (els.heroArtFrame && els.heroArtFrame.getAttribute('data-scene-mode') !== heroSceneMode) {
      els.heroArtFrame.setAttribute('data-scene-mode', heroSceneMode);
    }

    // Part 1 / Part 2 Segmented Switch (shown inside First Principles)
    if (els.fpPartSwitch) {
      els.fpPartSwitch.hidden = !isFP;
      if (isFP) {
        els.fpPart1Tab.classList.toggle('is-active', !isFP2);
        els.fpPart1Tab.setAttribute('aria-selected', String(!isFP2));
        els.fpPart1Count.textContent = `${fpDone}/${FP_SESSIONS.length}`;

        els.fpPart2Tab.classList.toggle('is-active', isFP2);
        els.fpPart2Tab.setAttribute('aria-selected', String(isFP2));
        els.fpPart2Lock.style.display = fp2Unlocked ? 'none' : '';
        els.fpPart2Dot.hidden = !fp2Unlocked;
        els.fpPart2Count.textContent = fp2Unlocked ? `${fp2Done}/${FP2_SESSIONS.length}` : 'Preview';
      }
    }

    // Topic Switcher Pill (full label on desktop/a11y, crisp single-line label on <= 520px)
    const fullTopicName = isSys
      ? 'Systems Thinking'
      : isSO
      ? 'Second-Order Thinking'
      : isFP2
      ? 'First Principles · Part 2'
      : 'First Principles';
    const compactTopicName = isSys
      ? 'Systems'
      : isSO
      ? 'Second-Order'
      : isFP2
      ? 'FP · Part 2'
      : 'First Principles';
    els.topicLabelFull.textContent = fullTopicName;
    els.topicLabelCompact.textContent = compactTopicName;
    els.topicBtn.setAttribute('aria-label', `Topic: ${fullTopicName}`);
    els.topicPillDot.classList.toggle('is-second-order', isSO);
    els.topicPillDot.classList.toggle('is-systems', isSys);

    // Popover Row 1: First Principles
    els.topicFpRow.classList.toggle('is-active', isFP);
    els.topicFpMeta.textContent = `${isFP ? 'Active · ' : ''}P1 ${fpDone}/${FP_SESSIONS.length} · P2 ${fp2Done}/${FP2_SESSIONS.length}`;
    els.topicFpBadge.textContent = isFP ? 'Now' : 'Switch';
    els.topicFpBadge.className = `topic-badge ${isFP ? 'is-live' : 'is-next'}`;

    // Popover Row 2: Second-Order Thinking
    els.topicSoRow.classList.toggle('is-active', isSO);
    els.topicSoRow.classList.toggle('is-locked', !soUnlocked);
    els.topicSoLockSvg.hidden = soUnlocked;
    els.topicSoRippleSvg.hidden = !soUnlocked;
    els.topicSoIcon.className = `topic-option-icon ${soUnlocked ? 'is-emerald' : 'is-gold'}`;

    if (soUnlocked) {
      els.topicSoMeta.textContent = `${isSO ? 'Active · ' : ''}${soDone}/${SO_SESSIONS.length} sessions`;
      els.topicSoBadge.textContent = isSO ? 'Now' : 'Open';
      els.topicSoBadge.className = `topic-badge ${isSO ? 'is-live' : 'is-next'}`;
    } else {
      const rem = FP_SESSIONS.length - fpDone;
      els.topicSoMeta.textContent = `Unlocks after ${rem} ${rem === 1 ? 'stone' : 'stones'} · Or preview now`;
      els.topicSoBadge.textContent = 'Preview';
      els.topicSoBadge.className = 'topic-badge is-next';
    }

    // Popover Row 3: Systems Thinking
    els.topicSysRow.classList.toggle('is-active', isSys);
    els.topicSysRow.classList.toggle('is-locked', !sysUnlocked);
    els.topicSysLockSvg.hidden = sysUnlocked;
    els.topicSysLoopSvg.hidden = !sysUnlocked;
    els.topicSysIcon.className = `topic-option-icon ${sysUnlocked ? 'is-emerald' : 'is-gold'}`;

    if (sysUnlocked) {
      els.topicSysMeta.textContent = `${isSys ? 'Active · ' : ''}${sysDone}/${SYS_SESSIONS.length} sessions`;
      els.topicSysBadge.textContent = isSys ? 'Now' : 'Open';
      els.topicSysBadge.className = `topic-badge ${isSys ? 'is-live' : 'is-next'}`;
    } else {
      const rem = SO_SESSIONS.length - soDone;
      els.topicSysMeta.textContent = `Unlocks after ${rem} Second-Order ${rem === 1 ? 'stone' : 'stones'} · Or preview now`;
      els.topicSysBadge.textContent = 'Preview';
      els.topicSysBadge.className = 'topic-badge is-next';
    }

    // Daily Habit Ring
    els.habitRingFill.style.strokeDasharray = String(RING_CIRCUMFERENCE.toFixed(2));
    els.habitRingFill.style.strokeDashoffset = String((RING_CIRCUMFERENCE * (1 - pct)).toFixed(2));
    els.habitRingText.textContent = `Day ${state.day} · ${doneCount}/${total} sessions`;

    // Hero Card Copy
    const nextSession = getNextUnfinishedSession();
    if (isSys) {
      els.heroHeading.textContent = 'Systems Thinking';
      els.heroLead.textContent =
        'When the same problem keeps coming back, stop fixing the surface. Find the hidden loop or bottleneck—and change it once.';
    } else if (isSO) {
      els.heroHeading.textContent = 'Second-Order Thinking';
      els.heroLead.textContent =
        'Ask "And then what?" before you commit. Trace the 2nd and 3rd ripples before they catch you off guard.';
    } else if (isFP2) {
      els.heroHeading.textContent = 'First Principles · Mastery';
      els.heroLead.textContent =
        'Go straight to the source, strip hidden solutions from your goal, shorten fragile chains, and build a One-Page Breakdown.';
    } else {
      els.heroHeading.textContent = "Today's 2-Minute Session";
      els.heroLead.textContent =
        'Peel away the habits people copy on autopilot until you hit the solid ground underneath.';
    }

    els.heroContextChip.textContent = nextSession.domain;
    els.heroContextChip.classList.toggle('is-personal', nextSession.domain === 'Personal');
    els.heroNextName.textContent = `${nextSession.step}. ${nextSession.title} — ${nextSession.scenario}`;

    if (doneCount === 0) {
      els.startTodayLabel.textContent = isSys
        ? 'Start systems session'
        : isSO
        ? 'Start ripple session'
        : isFP2
        ? 'Start mastery session'
        : "Start today's session";
      els.heroMetaNote.textContent = isSys
        ? '2 min · Iceberg, Bottlenecks & Leverage'
        : isSO
        ? '2 min · 3-Row Chain & 10-10-10'
        : isFP2
        ? '2 min · F/R/H/G, Goal Staircase & 35% Chain'
        : '2 min · Interactive clay blocks';
    } else if (doneCount < total) {
      els.startTodayLabel.textContent = `Continue stone ${nextSession.step}`;
      els.heroMetaNote.textContent = isSys
        ? `${doneCount} of ${total} complete · Iceberg, Bottlenecks & Leverage`
        : isSO
        ? `${doneCount} of ${total} complete · 3-Row Chain & 10-10-10`
        : isFP2
        ? `${doneCount} of ${total} complete · Part 2 Mastery`
        : `${doneCount} of ${total} complete · 2 min`;
    } else {
      els.startTodayLabel.textContent = 'Replay any session';
      els.heroMetaNote.textContent = isSys
        ? 'All 5 Systems Thinking stones complete'
        : isSO
        ? 'All 5 Second-Order stones complete'
        : isFP2
        ? 'All 5 Part 2 Mastery stones complete'
        : 'All 5 Part 1 stones unlocked';
    }
  }

  function renderLearningPath() {
    const isFP = state.activeTopic === 'first-principles';
    const isFP2 = isFpPart2Active();
    const isSO = state.activeTopic === 'second-order';
    const isSys = state.activeTopic === 'systems-thinking';
    const sessions = getActiveSessions();
    const doneList = getCompletedList();
    const activeSession = getNextUnfinishedSession();
    const allDone = doneList.length >= sessions.length;

    els.pathHeading.textContent = isSys
      ? 'Systems Thinking Path'
      : isSO
      ? 'Second-Order Thinking Path'
      : isFP2
      ? 'First Principles · Part 2 Path'
      : 'First Principles Path';
    els.pathSub.textContent = isSys
      ? 'Five repeating patterns from work and home. Tap a stone to dive below the surface and find the leverage point.'
      : isSO
      ? 'Five real choices from work and home. Tap a stone to map the 1st, 2nd, and 3rd ripples.'
      : isFP2
      ? 'Five classic breakthroughs from aviation, shipping, sport, Toyota, and spaceflight. Tap a stone to sharpen your reasoning.'
      : 'Five real moments from work and home. Tap a stone to peel borrowed rules from plain facts.';

    els.pathNodes.innerHTML = '';

    sessions.forEach((session, index) => {
      const isDone = doneList.includes(session.id);
      const isActive = !allDone && activeSession.id === session.id;
      const pos = index % 2 === 0 ? 'left' : 'right';

      const li = document.createElement('li');
      li.className = 'path-row';
      li.dataset.pos = pos;

      const stoneStateClass = isDone ? 'is-done' : isActive ? 'is-active' : 'is-open';
      const domainClass = session.domain === 'Personal' ? 'is-personal' : '';

      li.innerHTML = `
        <div class="stone-anchor">
          ${isActive ? '<span class="stone-halo" aria-hidden="true"></span>' : ''}
          <button
            type="button"
            class="stone-btn ${stoneStateClass}"
            data-session-id="${session.id}"
            aria-label="Step ${session.step}: ${session.title} (${session.domain}: ${session.scenario})${isDone ? ', completed' : isActive ? ', next up' : ''}"
          >
            ${getStoneIconSvg(session.icon)}
            ${isDone ? `<span class="stone-star-badge" aria-hidden="true">${STAR_BADGE_SVG}</span>` : ''}
          </button>
        </div>

        <button
          type="button"
          class="stone-card ${isActive ? 'is-active-card' : ''}"
          data-session-id="${session.id}"
        >
          <div class="stone-card-top">
            <span class="stone-step-num">Stone ${session.step}</span>
            <span class="context-chip ${domainClass}">${session.domain}</span>
            ${isDone ? '<span class="stone-done-label">Completed</span>' : ''}
          </div>
          <h3 class="stone-title"></h3>
          <p class="stone-scenario"></p>
        </button>
      `;

      li.querySelector('.stone-title').textContent = session.title;
      li.querySelector('.stone-scenario').textContent = `${session.scenario} — ${session.hook}`;
      els.pathNodes.appendChild(li);
    });

    // Bottom Portal Stone
    if (isFP && !isFP2) {
      const unlocked = isFp2Unlocked();
      els.portalTitle.textContent = 'First Principles · Part 2: Mastery';
      els.portalBtn.classList.toggle('is-unlocked', unlocked);
      els.portalLockIcon.hidden = unlocked;
      els.portalStarIcon.hidden = !unlocked;
      els.portalDesc.textContent = unlocked
        ? 'Unlocked — Wright Brothers, McLean, Fosbury, Ohno, Feynman & the Breakdown'
        : `Unlocks after all ${FP_SESSIONS.length} Part 1 stones — or preview now`;
      els.portalPill.textContent = unlocked ? 'Open' : `${state.completedIds.length} / ${FP_SESSIONS.length}`;
    } else if (isFP2) {
      const unlocked = isSecondOrderUnlocked();
      els.portalTitle.textContent = 'Second-Order Thinking';
      els.portalBtn.classList.toggle('is-unlocked', unlocked);
      els.portalLockIcon.hidden = unlocked;
      els.portalStarIcon.hidden = !unlocked;
      els.portalDesc.textContent = unlocked
        ? 'Unlocked — trace 2nd and 3rd ripples across 5 stones'
        : `Unlocks after all ${FP_SESSIONS.length} First Principles stones — or preview now`;
      els.portalPill.textContent = unlocked ? 'Open' : `${state.completedIds.length} / ${FP_SESSIONS.length}`;
    } else if (isSO) {
      const unlocked = isSystemsUnlocked();
      els.portalTitle.textContent = 'Systems Thinking';
      els.portalBtn.classList.toggle('is-unlocked', unlocked);
      els.portalLockIcon.hidden = unlocked;
      els.portalStarIcon.hidden = !unlocked;
      els.portalDesc.textContent = unlocked
        ? 'Unlocked — spot hidden loops, bottlenecks, and leverage points'
        : `Unlocks after all ${SO_SESSIONS.length} Second-Order stones — or preview now`;
      els.portalPill.textContent = unlocked ? 'Open' : `${state.completedSecondOrderIds.length} / ${SO_SESSIONS.length}`;
    } else {
      els.portalTitle.textContent = 'Inversion';
      els.portalBtn.classList.toggle('is-unlocked', allDone);
      els.portalLockIcon.hidden = allDone;
      els.portalStarIcon.hidden = !allDone;
      els.portalDesc.textContent = allDone
        ? 'Ready to preview — flip hard problems backwards'
        : `Unlocks after all ${SYS_SESSIONS.length} Systems Thinking stones`;
      els.portalPill.textContent = allDone ? 'Unlocked' : `${state.completedSystemsIds.length} / ${SYS_SESSIONS.length}`;
    }

    requestAnimationFrame(drawWindingCurve);
  }

  function drawWindingCurve() {
    const stageRect = els.windingStage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    const stoneEls = Array.from(els.pathNodes.querySelectorAll('.stone-btn'));
    if (stoneEls.length === 0) return;

    const points = stoneEls.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - stageRect.left,
        y: r.top + r.height / 2 - stageRect.top
      };
    });

    const portalRect = els.portalBtn.getBoundingClientRect();
    if (portalRect.width) {
      points.push({
        x: portalRect.left + portalRect.width / 2 - stageRect.left,
        y: portalRect.top + 14 - stageRect.top
      });
    }

    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midY = (p0.y + p1.y) / 2;
      d += ` C ${p0.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    els.windingSvg.setAttribute('viewBox', `0 0 ${stageRect.width.toFixed(0)} ${stageRect.height.toFixed(0)}`);
    els.trailShadow.setAttribute('d', d);
    els.trailBase.setAttribute('d', d);
    els.trailProgress.setAttribute('d', d);

    const totalLength = els.trailBase.getTotalLength();
    const sessions = getActiveSessions();
    const doneList = getCompletedList();
    const progressRatio = doneList.length / sessions.length;
    els.trailProgress.style.strokeDasharray = String(totalLength.toFixed(1));
    els.trailProgress.style.strokeDashoffset = String((totalLength * (1 - progressRatio)).toFixed(1));
  }

  function renderApplySection() {
    const isFP2 = isFpPart2Active();
    const isSO = state.activeTopic === 'second-order';
    const isSys = state.activeTopic === 'systems-thinking';
    if (isSys) {
      els.applyHeading.textContent = 'Redesign a repeating system';
      els.applyLead.textContent =
        'Bring one problem that keeps coming back at work or home. Map its inflows, outflows, and bottleneck—then pick a stronger leverage level.';
      els.applyWorkLabel.textContent = 'Fix a work system';
      els.applyPersonalLabel.textContent = 'Fix a personal system';
      els.savedPeelsTitle.textContent = 'Your saved system redesigns';
    } else if (isSO) {
      els.applyHeading.textContent = 'Map your own decision';
      els.applyLead.textContent =
        'Test one real choice from work or home. Trace three rows of ripples and check how it feels in 10 minutes, 10 months, and 10 years.';
      els.applyWorkLabel.textContent = 'Map a work decision';
      els.applyPersonalLabel.textContent = 'Map a personal decision';
      els.savedPeelsTitle.textContent = 'Your saved ripple chains';
    } else if (isFP2) {
      els.applyHeading.textContent = 'Build your One-Page Breakdown';
      els.applyLead.textContent =
        'Take one real goal you nearly gave up on. Strip the solution from your goal, mark beliefs F/R/H/G, compare costs, and design one small test.';
      els.applyWorkLabel.textContent = 'Break down a work goal';
      els.applyPersonalLabel.textContent = 'Break down a personal goal';
      els.savedPeelsTitle.textContent = 'Your saved One-Page Breakdowns';
    } else {
      els.applyHeading.textContent = 'Apply to your own week';
      els.applyLead.textContent =
        'Bring one real stuck decision from your calendar or home life. Peel two borrowed rules and lock one simple move in under two minutes.';
      els.applyWorkLabel.textContent = 'Peel a work problem';
      els.applyPersonalLabel.textContent = 'Peel a personal problem';
      els.savedPeelsTitle.textContent = 'Your saved ground truths';
    }

    renderSavedItems();
  }

  function renderSavedItems() {
    const isFP2 = isFpPart2Active();
    const isSO = state.activeTopic === 'second-order';
    const isSys = state.activeTopic === 'systems-thinking';
    const items = isSys
      ? state.savedSystems
      : isSO
      ? state.savedChains
      : isFP2
      ? state.savedBreakdowns
      : state.savedPeels;

    els.savedPeels.hidden = items.length === 0;
    els.savedCount.textContent = `${items.length} saved`;
    els.savedList.innerHTML = '';

    items.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'saved-item';

      const main = document.createElement('div');
      main.className = 'saved-item-main';

      const top = document.createElement('div');
      top.className = 'saved-item-top';

      const chip = document.createElement('span');
      chip.className = `context-chip ${item.mode === 'personal' ? 'is-personal' : ''}`;
      chip.textContent = item.mode === 'personal' ? 'Personal' : 'Work';

      const moveEl = document.createElement('span');
      moveEl.className = 'saved-item-move';
      moveEl.textContent = item.move;

      top.append(chip, moveEl);

      const subEl = document.createElement('span');
      subEl.className = 'saved-item-fact';
      if (isSys) {
        subEl.textContent = `${item.level} · Stock: ${item.stock} · Stuck at: ${item.bottleneck}`;
      } else if (isSO) {
        const valTag = item.val3 === '+' ? '+' : '-';
        subEl.textContent = `Row 3 (${valTag}): ${item.row3}${item.h10y ? ` · 10y: ${item.h10y}` : ''}`;
      } else if (isFP2) {
        subEl.textContent = `Goal: ${item.goal}${item.test ? ` · Small test: ${item.test}` : ''}`;
      } else {
        subEl.textContent = `Ground truth: ${item.fact}${item.test ? ` · Test: ${item.test}` : ''}`;
      }

      main.append(top, subEl);

      const actions = document.createElement('div');
      actions.className = 'saved-item-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'saved-copy-btn';
      copyBtn.textContent = isFP2 ? 'Copy Page' : 'Copy';
      copyBtn.setAttribute('aria-label', `Copy saved item: ${item.move}`);
      copyBtn.addEventListener('click', () => {
        const summary = isSys
          ? [
              `Repeating problem: ${item.problem}`,
              `Stock: ${item.stock}`,
              item.inflow ? `Inflow: ${item.inflow}` : '',
              `Outflow/Loop: ${item.outflow}`,
              `Bottleneck: ${item.bottleneck}`,
              `Leverage (${item.level}): ${item.move}`
            ]
              .filter(Boolean)
              .join(' | ')
          : isSO
          ? [
              `Decision: ${item.decision}`,
              `1st (${item.val1}): ${item.row1}`,
              item.row2 ? `2nd (${item.val2}): ${item.row2}` : '',
              `3rd (${item.val3}): ${item.row3}`,
              item.h10y ? `10-year check: ${item.h10y}` : '',
              `Second-Order Move: ${item.move}`
            ]
              .filter(Boolean)
              .join(' | ')
          : isFP2
          ? [
              `ONE-PAGE BREAKDOWN (${item.date || ''})`,
              `Problem: ${item.problem}`,
              `Goal (no solution): ${item.goal}`,
              `Beliefs: ${(item.beliefs || []).map((b) => `[${b.tag}] ${b.text}`).join(' ; ')}`,
              item.stdCost || item.minCost ? `Cost gap: Standard (${item.stdCost || '—'}) vs. Smallest (${item.minCost || '—'})` : '',
              `Chosen route: ${item.move}`,
              item.stdRight ? `What standard gets right: ${item.stdRight}` : '',
              `Small test: ${item.test}`,
              item.goIf ? `Go ahead if: ${item.goIf}` : '',
              item.dropIf ? `Drop route if: ${item.dropIf}` : ''
            ]
              .filter(Boolean)
              .join('\n')
          : [
              item.problem ? `Problem: ${item.problem}` : '',
              `Plain fact: ${item.fact}`,
              `Minimum move: ${item.move}`,
              item.test ? `Cheap test: ${item.test}` : ''
            ]
              .filter(Boolean)
              .join(' | ');
        copyPlainText(summary, () => {
          sfx.lock();
          copyBtn.textContent = 'Copied';
          window.setTimeout(() => {
            copyBtn.textContent = isFP2 ? 'Copy Page' : 'Copy';
          }, 1800);
        });
      });
      actions.appendChild(copyBtn);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'saved-delete-btn';
      delBtn.textContent = 'Remove';
      delBtn.setAttribute('aria-label', `Remove saved item: ${item.move}`);
      delBtn.addEventListener('click', () => {
        if (isSys) {
          state.savedSystems = state.savedSystems.filter((s) => s.id !== item.id);
        } else if (isSO) {
          state.savedChains = state.savedChains.filter((c) => c.id !== item.id);
        } else if (isFP2) {
          state.savedBreakdowns = state.savedBreakdowns.filter((b) => b.id !== item.id);
        } else {
          state.savedPeels = state.savedPeels.filter((p) => p.id !== item.id);
        }
        saveState();
        renderSavedItems();
      });

      actions.appendChild(delBtn);
      li.append(main, actions);
      els.savedList.appendChild(li);
    });
  }

  let activeGuideFilter = 'all';
  let guideSearchQuery = '';
  let guideExpanded = false;
  let guideSpotlightRevealed = false;
  const guideSpotlightIdxByTopic = {};
  const flippedRuleKeys = new Set();

  const GUIDE_STAGE_BY_CAT = {
    spot: '1',
    check: '1',
    traps: '1',
    see: '1',
    dig: '2',
    strip: '2',
    time: '2',
    loops: '2',
    rebuild: '3',
    test: '3',
    cases: '3',
    leverage: '3'
  };

  function getActiveGuideBundle() {
    const isFP2 = isFpPart2Active();
    const isSO = state.activeTopic === 'second-order';
    const isSys = state.activeTopic === 'systems-thinking';
    return {
      topic: isFP2 ? 'first-principles-part-2' : state.activeTopic,
      topicLabel: isSys
        ? 'Systems Thinking'
        : isSO
        ? 'Second-Order'
        : isFP2
        ? 'First Principles · Part 2'
        : 'First Principles',
      artSrc: isSys
        ? './assets/sunlit-systems-hero.jpg'
        : isSO
        ? './assets/sunlit-second-order-hero.jpg'
        : isFP2
        ? './assets/sunlit-fp2-hero.jpg'
        : './assets/sunlit-hero.jpg',
      filters: isSys
        ? SYS_FIELD_GUIDE_FILTERS
        : isSO
        ? SO_FIELD_GUIDE_FILTERS
        : isFP2
        ? FP2_FIELD_GUIDE_FILTERS
        : FP_FIELD_GUIDE_FILTERS,
      rules: isSys
        ? SYS_FIELD_GUIDE_RULES
        : isSO
        ? SO_FIELD_GUIDE_RULES
        : isFP2
        ? FP2_FIELD_GUIDE_RULES
        : FP_FIELD_GUIDE_RULES
    };
  }

  function makeRuleKey(topic, num) {
    return `${topic}:${num}`;
  }

  function isRuleSaved(key) {
    return state.savedRules.includes(key);
  }

  function isRuleUsed(key) {
    return state.usedRules.includes(key);
  }

  function toggleRuleSaved(key) {
    const idx = state.savedRules.indexOf(key);
    if (idx >= 0) {
      state.savedRules.splice(idx, 1);
      sfx.click();
    } else {
      state.savedRules.push(key);
      sfx.lock();
    }
    saveState();
    renderFieldGuide();
  }

  function toggleRuleUsed(key) {
    const idx = state.usedRules.indexOf(key);
    if (idx >= 0) {
      state.usedRules.splice(idx, 1);
      sfx.click();
    } else {
      state.usedRules.push(key);
      sfx.lock();
    }
    saveState();
    renderFieldGuide();
  }

  function getSpotlightRule(bundle) {
    if (typeof guideSpotlightIdxByTopic[bundle.topic] !== 'number') {
      const seed = (new Date().getDate() + bundle.topic.length) % bundle.rules.length;
      guideSpotlightIdxByTopic[bundle.topic] = seed;
    }
    const idx = guideSpotlightIdxByTopic[bundle.topic] % bundle.rules.length;
    return bundle.rules[idx] || bundle.rules[0];
  }

  function shuffleSpotlightRule() {
    const bundle = getActiveGuideBundle();
    const cur = guideSpotlightIdxByTopic[bundle.topic] ?? 0;
    let next = Math.floor(Math.random() * bundle.rules.length);
    if (bundle.rules.length > 1 && next === cur) {
      next = (cur + 1) % bundle.rules.length;
    }
    guideSpotlightIdxByTopic[bundle.topic] = next;
    guideSpotlightRevealed = false;
    sfx.click();
    if (els.guideSpotlight) {
      els.guideSpotlight.classList.add('is-shuffling');
      window.setTimeout(() => {
        els.guideSpotlight.classList.remove('is-shuffling');
      }, 220);
    }
    renderGuideSpotlight(bundle);
  }

  function renderGuideSpotlight(bundle) {
    if (!els.guideSpotlight) return;
    const item = getSpotlightRule(bundle);
    const key = makeRuleKey(bundle.topic, item.num);
    const stage = GUIDE_STAGE_BY_CAT[item.cat] || '1';
    const saved = isRuleSaved(key);
    const used = isRuleUsed(key);

    els.guideSpotlight.dataset.stage = stage;
    els.spotlightKickerText.textContent = `Pocket Card · #${item.num}`;
    els.spotlightCat.textContent = item.catLabel;
    els.spotlightTitle.textContent = item.title;
    els.spotlightExample.textContent = item.example;

    els.spotlightRuleText.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = 'Ground Truth Rule: ';
    els.spotlightRuleText.append(strong, document.createTextNode(item.rule));

    els.spotlightRevealBtn.hidden = guideSpotlightRevealed;
    els.spotlightRevealBtn.setAttribute('aria-expanded', String(guideSpotlightRevealed));
    els.spotlightRulePanel.hidden = !guideSpotlightRevealed;

    els.spotlightSaveBtn.setAttribute('aria-pressed', String(saved));
    els.spotlightSaveLabel.textContent = saved ? 'Saved in pocket' : 'Save to pocket';

    els.spotlightUsedBtn.setAttribute('aria-pressed', String(used));
    els.spotlightUsedLabel.textContent = used ? 'Used' : 'Used this';

    els.spotlightShareBtn.classList.remove('is-done');
    els.spotlightShareLabel.textContent = 'Share card';
  }

  function createSvgIcon(pathD, className, strokeWidth = '1.8', viewBox = '0 0 16 16') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', className);
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', pathD);
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', strokeWidth);
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    return svg;
  }

  function shareRuleCard(item, bundle, triggerBtn, labelEl) {
    sfx.lock();
    const quoteText = `Ground Truth (${bundle.topicLabel} · Rule #${item.num}): ${item.title} — “${item.rule}”`;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(quoteText).catch(() => {});
    }

    const finalizePng = (loadedImg) => {
      const W = 1080;
      const H = 1080;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#FFF8F0';
      ctx.fillRect(0, 0, W, H);

      const pad = 48;
      const cardW = W - pad * 2;
      const cardH = H - pad * 2;
      ctx.save();
      ctx.shadowColor = 'rgba(92, 58, 26, 0.14)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 18;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(pad, pad, cardW, cardH, 40);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pad, pad, cardW, cardH, 40);
      ctx.clip();

      const artH = 340;
      if (loadedImg && loadedImg.naturalWidth > 0) {
        const imgRatio = loadedImg.naturalWidth / loadedImg.naturalHeight;
        const boxRatio = cardW / artH;
        let sx = 0;
        let sy = 0;
        let sw = loadedImg.naturalWidth;
        let sh = loadedImg.naturalHeight;
        if (imgRatio > boxRatio) {
          sw = loadedImg.naturalHeight * boxRatio;
          sx = (loadedImg.naturalWidth - sw) / 2;
        } else {
          sh = loadedImg.naturalWidth / boxRatio;
          sy = (loadedImg.naturalHeight - sh) * 0.54;
        }
        ctx.drawImage(loadedImg, sx, sy, sw, sh, pad, pad, cardW, artH);
      } else if (bundle.topic === 'systems-thinking') {
        drawSystemsLoopArt(ctx, pad, pad, cardW, artH);
      } else if (bundle.topic === 'second-order') {
        drawSecondOrderDominoArt(ctx, pad, pad, cardW, artH);
      } else {
        drawFallbackClayArt(ctx, pad, pad, cardW, artH);
      }

      const pillText = `${bundle.topicLabel} · Rule #${item.num}`;
      ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, sans-serif';
      const pillW = ctx.measureText(pillText).width + 44;
      ctx.fillStyle = 'rgba(255, 248, 240, 0.94)';
      ctx.beginPath();
      ctx.roundRect(pad + 32, pad + 30, pillW, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#156645';
      ctx.textBaseline = 'middle';
      ctx.fillText(pillText, pad + 54, pad + 55);

      ctx.textBaseline = 'top';
      ctx.fillStyle = '#9A3F0E';
      ctx.font = '800 26px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, sans-serif';
      ctx.fillText(item.title, pad + 48, pad + artH + 40);

      ctx.fillStyle = '#221F1C';
      ctx.font = '800 36px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, sans-serif';
      const ruleLines = wrapCanvasLines(ctx, `“${item.rule}”`, cardW - 96);
      let y = pad + artH + 88;
      ruleLines.slice(0, 5).forEach((line) => {
        ctx.fillText(line, pad + 48, y);
        y += 48;
      });

      ctx.fillStyle = '#594E44';
      ctx.font = '600 23px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, sans-serif';
      const exLines = wrapCanvasLines(ctx, item.example, cardW - 96);
      let exY = Math.min(y + 18, pad + cardH - 180);
      exLines.slice(0, 2).forEach((line) => {
        ctx.fillText(line, pad + 48, exY);
        exY += 34;
      });

      const footerY = pad + cardH - 76;
      ctx.strokeStyle = 'rgba(94, 67, 42, 0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pad + 48, footerY - 16);
      ctx.lineTo(pad + cardW - 48, footerY - 16);
      ctx.stroke();

      ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, sans-serif';
      ctx.fillStyle = '#594E44';
      ctx.fillText(item.catLabel, pad + 48, footerY + 10);

      const brandLabel = 'Ground Truth';
      const brandW = ctx.measureText(brandLabel).width;
      ctx.fillStyle = '#9A3F0E';
      ctx.fillText(brandLabel, pad + cardW - 48 - brandW, footerY + 10);

      ctx.restore();

      try {
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `ground-truth-${bundle.topic}-rule-${item.num}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (_err) {
        // Clipboard text already copied as graceful fallback
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finalizePng(img);
    img.onerror = () => finalizePng(null);
    img.src = bundle.artSrc;

    if (triggerBtn && labelEl) {
      const prev = labelEl.textContent;
      triggerBtn.classList.add('is-done');
      labelEl.textContent = 'Card saved!';
      window.setTimeout(() => {
        triggerBtn.classList.remove('is-done');
        labelEl.textContent = prev;
      }, 2000);
    }
  }

  function renderFieldGuide() {
    const bundle = getActiveGuideBundle();
    const { topic, filters, rules } = bundle;
    els.fieldGuideSection.hidden = false;

    const savedForTopic = rules.filter((r) => isRuleSaved(makeRuleKey(topic, r.num)));
    const usedForTopic = rules.filter((r) => isRuleUsed(makeRuleKey(topic, r.num)));

    if (els.guideSavedStatText) {
      els.guideSavedStatText.textContent = `${savedForTopic.length} saved`;
      els.guideSavedStat.classList.toggle('has-count', savedForTopic.length > 0);
    }
    if (els.guideUsedStatText) {
      els.guideUsedStatText.textContent = `${usedForTopic.length} / ${rules.length} used`;
      els.guideUsedStat.classList.toggle('has-count', usedForTopic.length > 0);
    }

    const validFilterIds = new Set([...filters.map((f) => f.id), 'saved']);
    if (!validFilterIds.has(activeGuideFilter)) {
      activeGuideFilter = 'all';
    }

    els.guideHeading.textContent = `${rules.length}-Rule Field Guide`;
    els.guideSub.textContent =
      topic === 'systems-thinking'
        ? 'Draw one card when a problem repeats, flip any card to test yourself, or pin your go-to leverage rules.'
        : topic === 'second-order'
        ? 'Draw one card before a big call, flip any card to test yourself, or pin your favorite second-order checks.'
        : 'Draw one card before a tough call, flip any card to test yourself, or pin your favorites to your pocket.';

    renderGuideSpotlight(bundle);

    // Filter pills (All + 3 color-coded stages + Saved pocket tab)
    els.guideFilters.innerHTML = '';
    const allTabs = [
      ...filters,
      { id: 'saved', label: 'Saved', count: savedForTopic.length }
    ];
    allTabs.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-pill ${activeGuideFilter === f.id ? 'is-active' : ''}`;
      btn.dataset.guideFilter = f.id;
      if (GUIDE_STAGE_BY_CAT[f.id]) {
        btn.dataset.stage = GUIDE_STAGE_BY_CAT[f.id];
      }
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(activeGuideFilter === f.id));

      if (GUIDE_STAGE_BY_CAT[f.id]) {
        const dot = document.createElement('span');
        dot.className = 'stage-dot';
        dot.setAttribute('aria-hidden', 'true');
        btn.appendChild(dot);
      } else if (f.id === 'saved') {
        btn.appendChild(
          createSvgIcon('M4 2.5h8a1 1 0 0 1 1 1v10l-5-3-5 3v-10a1 1 0 0 1 1-1z', 'icon-xs', '1.6')
        );
      }

      btn.appendChild(document.createTextNode(f.label));

      if (f.id === 'saved') {
        const countPill = document.createElement('span');
        countPill.className = 'filter-pill-count';
        countPill.textContent = String(f.count);
        btn.appendChild(countPill);
      }

      els.guideFilters.appendChild(btn);
    });

    // Apply category/saved filter + search filter
    const q = guideSearchQuery.trim().toLowerCase();
    let filtered = rules;
    if (activeGuideFilter === 'saved') {
      filtered = savedForTopic;
    } else if (activeGuideFilter !== 'all') {
      filtered = rules.filter((r) => r.cat === activeGuideFilter);
    }

    if (q) {
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.example.toLowerCase().includes(q) ||
          r.rule.toLowerCase().includes(q) ||
          r.catLabel.toLowerCase().includes(q) ||
          r.num.includes(q)
      );
    }

    // Smart fold: show 6 cards on default "All" view without search unless expanded
    const shouldFold = activeGuideFilter === 'all' && !q && !guideExpanded && filtered.length > 6;
    const visibleRules = shouldFold ? filtered.slice(0, 6) : filtered;

    // Empty state handling
    if (filtered.length === 0) {
      els.guideGrid.innerHTML = '';
      els.guideEmpty.hidden = false;
      els.guideMoreWrap.hidden = true;
      if (activeGuideFilter === 'saved' && !q) {
        els.guideEmptyTitle.textContent = 'Your pocket deck is empty';
        els.guideEmptySub.textContent =
          'Tap the bookmark icon on any rule card to keep your favorite calls one tap away.';
        els.guideEmptyAction.textContent = 'Browse all rules';
      } else {
        els.guideEmptyTitle.textContent = `No rules match “${guideSearchQuery.trim()}”`;
        els.guideEmptySub.textContent =
          'Try a plain word like “habit”, “boss”, “price”, “delay”, or clear your search to see the full deck.';
        els.guideEmptyAction.textContent = 'Clear search';
      }
      return;
    }

    els.guideEmpty.hidden = true;

    // Sync Reveal All button state
    const allVisibleFlipped =
      visibleRules.length > 0 &&
      visibleRules.every((r) => flippedRuleKeys.has(makeRuleKey(topic, r.num)));
    if (els.guideFlipAllBtn) {
      els.guideFlipAllBtn.setAttribute('aria-pressed', String(allVisibleFlipped));
      els.guideFlipAllLabel.textContent = allVisibleFlipped ? 'Hide all' : 'Reveal all';
    }

    els.guideGrid.innerHTML = '';
    visibleRules.forEach((item) => {
      const key = makeRuleKey(topic, item.num);
      const stage = GUIDE_STAGE_BY_CAT[item.cat] || '1';
      const saved = isRuleSaved(key);
      const used = isRuleUsed(key);
      const flipped = flippedRuleKeys.has(key);

      const li = document.createElement('li');
      li.className = `rule-card${flipped ? ' is-flipped' : ''}${used ? ' is-used' : ''}`;
      li.dataset.stage = stage;
      li.dataset.ruleKey = key;

      const inner = document.createElement('div');
      inner.className = 'rule-flip-inner';

      // --- FRONT FACE ---
      const front = document.createElement('div');
      front.className = 'rule-face rule-face-front';

      const head = document.createElement('div');
      head.className = 'rule-card-head';

      const headLeft = document.createElement('div');
      headLeft.className = 'rule-head-left';

      const num = document.createElement('span');
      num.className = 'rule-num-pill';
      const dot = document.createElement('span');
      dot.className = 'stage-dot';
      dot.setAttribute('aria-hidden', 'true');
      num.append(dot, document.createTextNode(item.num));

      const cat = document.createElement('span');
      cat.className = 'rule-cat-tag';
      cat.textContent = item.catLabel;

      headLeft.append(num, cat);

      const headActions = document.createElement('div');
      headActions.className = 'rule-head-actions';

      if (used) {
        const usedBadge = document.createElement('span');
        usedBadge.className = 'rule-used-badge';
        usedBadge.title = 'Used in real life';
        usedBadge.appendChild(createSvgIcon('M3.5 8.5l3 3 6-6.5', 'icon-xs', '2.1'));
        headActions.appendChild(usedBadge);
      }

      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = 'rule-pin-btn';
      pinBtn.setAttribute('aria-pressed', String(saved));
      pinBtn.setAttribute('aria-label', saved ? `Remove rule ${item.num} from pocket` : `Save rule ${item.num} to pocket`);
      pinBtn.title = saved ? 'Saved in pocket' : 'Save to pocket';
      pinBtn.appendChild(
        createSvgIcon('M4 2.5h8a1 1 0 0 1 1 1v10l-5-3-5 3v-10a1 1 0 0 1 1-1z', 'icon-xs', '1.6')
      );
      pinBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleRuleSaved(key);
      });
      headActions.appendChild(pinBtn);

      head.append(headLeft, headActions);

      const title = document.createElement('h3');
      title.className = 'rule-title';
      title.textContent = item.title;

      const ex = document.createElement('p');
      ex.className = 'rule-example';
      ex.textContent = item.example;

      const cue = document.createElement('button');
      cue.type = 'button';
      cue.className = 'rule-flip-cue';
      cue.setAttribute('aria-expanded', String(flipped));
      cue.setAttribute('aria-label', `Reveal rule ${item.num}: ${item.title}`);
      const cueText = document.createElement('span');
      cueText.textContent = 'Tap to reveal rule';
      cue.append(
        cueText,
        createSvgIcon('M13 8a5 5 0 1 1-1.5-3.5M13 3v2.5h-2.5', 'icon-xs', '1.8')
      );

      front.append(head, title, ex, cue);

      const flipToBack = () => {
        sfx.click();
        flippedRuleKeys.add(key);
        li.classList.add('is-flipped');
        cue.setAttribute('aria-expanded', 'true');
        const allNow = visibleRules.every((r) => flippedRuleKeys.has(makeRuleKey(topic, r.num)));
        if (els.guideFlipAllBtn) {
          els.guideFlipAllBtn.setAttribute('aria-pressed', String(allNow));
          els.guideFlipAllLabel.textContent = allNow ? 'Hide all' : 'Reveal all';
        }
      };

      front.addEventListener('click', (e) => {
        if (e.target.closest('.rule-pin-btn')) return;
        flipToBack();
      });

      // --- BACK FACE ---
      const back = document.createElement('div');
      back.className = 'rule-face rule-face-back';

      const backHead = document.createElement('div');
      backHead.className = 'rule-card-head';

      const backKicker = document.createElement('span');
      backKicker.className = 'rule-back-kicker';
      backKicker.textContent = `Ground Truth · #${item.num}`;

      const backHeadRight = document.createElement('div');
      backHeadRight.className = 'rule-head-actions';

      const flipBackBtn = document.createElement('button');
      flipBackBtn.type = 'button';
      flipBackBtn.className = 'rule-flip-back-btn';
      flipBackBtn.textContent = 'Flip back ↺';
      flipBackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sfx.click();
        flippedRuleKeys.delete(key);
        li.classList.remove('is-flipped');
        cue.setAttribute('aria-expanded', 'false');
        if (els.guideFlipAllBtn) {
          els.guideFlipAllBtn.setAttribute('aria-pressed', 'false');
          els.guideFlipAllLabel.textContent = 'Reveal all';
        }
      });

      const backPinBtn = document.createElement('button');
      backPinBtn.type = 'button';
      backPinBtn.className = 'rule-pin-btn';
      backPinBtn.setAttribute('aria-pressed', String(saved));
      backPinBtn.setAttribute('aria-label', saved ? `Remove rule ${item.num} from pocket` : `Save rule ${item.num} to pocket`);
      backPinBtn.title = saved ? 'Saved in pocket' : 'Save to pocket';
      backPinBtn.appendChild(
        createSvgIcon('M4 2.5h8a1 1 0 0 1 1 1v10l-5-3-5 3v-10a1 1 0 0 1 1-1z', 'icon-xs', '1.6')
      );
      backPinBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleRuleSaved(key);
      });

      backHeadRight.append(flipBackBtn, backPinBtn);
      backHead.append(backKicker, backHeadRight);

      const backTitle = document.createElement('h3');
      backTitle.className = 'rule-back-title';
      backTitle.textContent = item.title;

      const rule = document.createElement('p');
      rule.className = 'rule-takeaway';
      const strong = document.createElement('strong');
      strong.textContent = 'Rule: ';
      rule.append(strong, document.createTextNode(item.rule));

      const backActions = document.createElement('div');
      backActions.className = 'rule-back-actions';

      const usedBtn = document.createElement('button');
      usedBtn.type = 'button';
      usedBtn.className = 'rule-micro-btn is-used';
      usedBtn.setAttribute('aria-pressed', String(used));
      usedBtn.append(
        createSvgIcon('M3.5 8.5l3 3 6-6.5', 'icon-xs', '1.9'),
        document.createTextNode(used ? 'Used' : 'Used this')
      );
      usedBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleRuleUsed(key);
      });

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'rule-micro-btn is-apply';
      applyBtn.append(
        document.createTextNode('Apply'),
        createSvgIcon('M6 3.5L10.5 8 6 12.5', 'icon-xs', '1.8')
      );
      applyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openApplyModal('work', applyBtn, item);
      });

      const shareBtn = document.createElement('button');
      shareBtn.type = 'button';
      shareBtn.className = 'rule-micro-btn is-share';
      const shareLabel = document.createElement('span');
      shareLabel.textContent = 'Share';
      shareBtn.append(
        createSvgIcon('M8 2.5v7.5M5 5.5L8 2.5l3 3M3.5 10.5v2a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-2', 'icon-xs', '1.6'),
        shareLabel
      );
      shareBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        shareRuleCard(item, bundle, shareBtn, shareLabel);
      });

      backActions.append(usedBtn, applyBtn, shareBtn);
      back.append(backHead, backTitle, rule, backActions);

      inner.append(front, back);
      li.appendChild(inner);
      els.guideGrid.appendChild(li);
    });

    // Show all / Show fewer button when in default All view with >6 rules
    const canToggleMore = activeGuideFilter === 'all' && !q && filtered.length > 6;
    els.guideMoreWrap.hidden = !canToggleMore;
    if (canToggleMore) {
      const remaining = filtered.length - 6;
      els.guideMoreBtn.classList.toggle('is-expanded', guideExpanded);
      els.guideMoreLabel.textContent = guideExpanded
        ? 'Show fewer rules'
        : `Show all ${filtered.length} rules (${remaining} more)`;
    }
  }

  function renderAll() {
    syncSoundButtons();
    renderHeaderAndHero();
    renderLearningPath();
    renderApplySection();
    renderFieldGuide();
  }

  // =========================================================================
  // Interactive Session Stage (Supports BOTH First Principles & Second-Order)
  // =========================================================================

  let activeSession = null;
  let remainingBlocks = [];
  let keptFacts = [];
  let peelAnimating = false;
  let peelSideToggle = true;
  let lastTriggerEl = null;

  // Second-Order stage state
  let soRowIndex = 0;
  let soMappedRows = [];
  let soBottomLensActive = false;
  let soCheckedGates = new Set();
  let soSeenHorizons = new Set();
  let soCurrentHorizonIdx = 0;

  // Systems Thinking stage state
  let sysLayerIndex = 0;
  let sysMappedLayers = [];
  let sysLeverageLensActive = false;
  let sysBottleneckFound = false;
  let sysTestedBars = new Set();
  let sysExploredStairs = new Set();
  let sysSelectedStairIdx = -1;

  function findSessionById(sessionId) {
    return (
      FP_SESSIONS.find((s) => s.id === sessionId) ||
      FP2_SESSIONS.find((s) => s.id === sessionId) ||
      SO_SESSIONS.find((s) => s.id === sessionId) ||
      SYS_SESSIONS.find((s) => s.id === sessionId) ||
      getActiveSessions()[0]
    );
  }

  function openSession(sessionId, triggerEl) {
    const session = findSessionById(sessionId);
    activeSession = session;
    lastTriggerEl = triggerEl || document.activeElement;
    sfx.click();

    els.viewMove.hidden = true;
    els.viewShare.hidden = true;
    els.moveFeedback.hidden = true;

    if (session.module === 'systems-thinking') {
      els.viewPeel.hidden = true;
      els.viewChain.hidden = true;
      els.viewSystem.hidden = false;
      initSystemsStage(session);
    } else if (session.module === 'second-order') {
      els.viewPeel.hidden = true;
      els.viewSystem.hidden = true;
      els.viewChain.hidden = false;
      initSecondOrderStage(session);
    } else {
      els.viewChain.hidden = true;
      els.viewSystem.hidden = true;
      els.viewPeel.hidden = false;
      initFirstPrinciplesStage(session);
    }

    updateStageProgress();
    els.sessionModal.hidden = false;
    document.body.classList.add('modal-open');
    els.sessionCloseBtn.focus();
  }

  // First Principles optional mini-tools state (Part 1 & Part 2 micro-toys)
  let fpWhyStep = 1;
  let fpThereforeActive = false;
  let fpCheckedGates = new Set();
  let fp2SolvedClaims = new Set();
  let fp2SeenRungs = new Set();
  let fp2ActiveRung = -1;
  let fp2SeenBranches = new Set();
  let fp2ActiveBranch = -1;

  function initFirstPrinciplesStage(session) {
    remainingBlocks = session.blocks.map((b) => ({ ...b }));
    keptFacts = [];
    peelAnimating = false;
    fpWhyStep = 1;
    fpThereforeActive = false;
    fpCheckedGates = new Set();
    fp2SolvedClaims = new Set();
    fp2SeenRungs = new Set();
    fp2ActiveRung = -1;
    fp2SeenBranches = new Set();
    fp2ActiveBranch = -1;

    els.stageContextChip.textContent = `${session.domain} · ${session.scenario}`;
    els.stageContextChip.classList.toggle('is-personal', session.domain === 'Personal');
    els.stageTitle.textContent = session.title;
    els.stageStory.textContent = session.story;
    els.ahaToast.hidden = true;
    els.bedrockTray.classList.remove('is-glowing');
    els.btnPeelHabit.disabled = false;
    els.btnKeepFact.disabled = false;

    els.fpWhysBox.hidden = session.tool !== 'whys';
    els.fpGateBox.hidden = session.tool !== 'gates';
    els.fp2FrhgBox.hidden = session.tool !== 'frhg';
    els.fp2GoalBox.hidden = session.tool !== 'goal';
    els.fp2LimitBox.hidden = session.tool !== 'limit';
    els.fp2ChainBox.hidden = session.tool !== 'chain';

    if (session.tool === 'whys' && session.whys) {
      if (els.fpWhysTraps) els.fpWhysTraps.hidden = !session.showTraps;
      renderFpWhys(session.whys);
    }
    if (session.tool === 'gates' && session.gates) {
      renderFpSessionGates(session.gates);
    }
    if (session.tool === 'frhg' && session.frhgClaims) {
      renderFp2FrhgToy(session.frhgClaims);
    }
    if (session.tool === 'goal' && session.goalRungs) {
      renderFp2GoalStaircase(session.goalRungs);
    }
    if (session.tool === 'limit' && session.limitBranches) {
      renderFp2LimitTree(session.limitBranches);
    }
    if (session.tool === 'chain') {
      if (els.fp2ChainSlider) els.fp2ChainSlider.value = '10';
      updateFp2ChainSlider(10);
    }

    renderClayStack();
    renderBedrockTray();
  }

  function renderFp2FrhgToy(claims) {
    els.fp2FrhgList.innerHTML = '';
    claims.forEach((c) => {
      const solved = fp2SolvedClaims.has(c.id);
      const li = document.createElement('li');
      li.className = `frhg-item${solved ? ' is-solved' : ''}`;

      const text = document.createElement('span');
      text.className = 'frhg-claim';
      text.textContent = c.text;

      const group = document.createElement('div');
      group.className = 'frhg-toggle';

      ['F', 'R', 'H', 'G'].forEach((tag) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `frhg-pill${solved && c.answer === tag ? ' is-right' : ''}`;
        btn.dataset.tag = tag;
        btn.textContent = tag;
        btn.disabled = solved;
        btn.addEventListener('click', () => {
          if (tag === c.answer) {
            fp2SolvedClaims.add(c.id);
            sfx.lock();
            els.fp2FrhgNote.textContent = c.note;
            renderFp2FrhgToy(claims);
          } else {
            sfx.wobble();
            btn.classList.add('is-wrong');
            els.fp2FrhgNote.textContent =
              tag === 'F'
                ? 'Be strict with F! Only mark F if you verified the source or nature fixes it.'
                : `Not quite ${tag}—check whether the person verified the source, read the actual rule, or just heard it.`;
            window.setTimeout(() => btn.classList.remove('is-wrong'), 500);
          }
        });
        group.appendChild(btn);
      });

      li.append(text, group);
      els.fp2FrhgList.appendChild(li);
    });

    const allDone = fp2SolvedClaims.size >= claims.length;
    els.fp2FrhgCount.textContent = allDone ? '4 / 4 tagged ✓' : `${fp2SolvedClaims.size} / ${claims.length} tagged`;
    els.fp2FrhgCount.classList.toggle('is-explored', allDone);
  }

  function renderFp2GoalStaircase(rungs) {
    els.fp2GoalStairs.innerHTML = '';
    rungs.forEach((r, idx) => {
      const seen = fp2SeenRungs.has(r.id);
      const active = fp2ActiveRung === idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `goal-rung${r.sweetSpot ? ' is-sweet-spot' : ''}${seen ? ' is-seen' : ''}${active ? ' is-active' : ''}`;
      btn.dataset.rung = String(idx);
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(active));

      const tag = document.createElement('span');
      tag.className = 'goal-rung-tag';
      tag.textContent = seen ? r.tag : `Round ${idx + 1}`;

      const txt = document.createElement('span');
      txt.className = 'goal-rung-text';
      txt.textContent = r.text;

      btn.append(tag, txt);
      btn.addEventListener('click', () => {
        fp2SeenRungs.add(r.id);
        fp2ActiveRung = idx;
        if (r.sweetSpot) sfx.lock();
        else sfx.click();
        els.fp2GoalNote.textContent = r.note;
        renderFp2GoalStaircase(rungs);
      });
      els.fp2GoalStairs.appendChild(btn);
    });

    const allSeen = fp2SeenRungs.size >= rungs.length;
    els.fp2GoalCount.textContent = allSeen ? 'Real goal spotted ✓' : `${fp2SeenRungs.size} / ${rungs.length} explored`;
    els.fp2GoalCount.classList.toggle('is-explored', allSeen);
  }

  function renderFp2LimitTree(branches) {
    els.fp2LimitTree.innerHTML = '';
    branches.forEach((b, idx) => {
      const active = fp2ActiveBranch === idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `limit-branch${active ? ' is-active' : ''}`;
      btn.setAttribute('aria-pressed', String(active));

      const cond = document.createElement('span');
      cond.className = 'limit-branch-cond';
      cond.textContent = b.cond;

      const act = document.createElement('span');
      act.className = 'limit-branch-act';
      act.textContent = b.action;

      btn.append(cond, act);
      btn.addEventListener('click', () => {
        fp2SeenBranches.add(b.id);
        fp2ActiveBranch = idx;
        sfx.lock();
        els.fp2LimitNote.textContent = b.note;
        renderFp2LimitTree(branches);
      });
      els.fp2LimitTree.appendChild(btn);
    });

    const allSeen = fp2SeenBranches.size >= branches.length;
    els.fp2LimitCount.textContent = allSeen ? '3 / 3 explored ✓' : `${fp2SeenBranches.size} / ${branches.length} explored`;
    els.fp2LimitCount.classList.toggle('is-explored', allSeen);
  }

  function updateFp2ChainSlider(steps) {
    const n = Math.max(1, Math.min(10, Number(steps) || 10));
    const pct = Math.round(Math.pow(0.9, n) * 100);
    const isSafe = n <= 3;
    els.fp2ChainStepsPill.textContent = `${n} ${n === 1 ? 'step' : 'steps'}`;
    els.fp2ChainStepsPill.classList.toggle('is-explored', isSafe);
    els.fp2ChainPct.textContent = `${pct}%`;
    els.fp2ChainPct.classList.toggle('is-safe', isSafe);
    els.fp2ChainFill.style.width = `${pct}%`;
    els.fp2ChainFill.classList.toggle('is-safe', isSafe);
    els.fp2ChainSub.textContent = `chance the whole ${n}-step plan works (0.9^${n})`;
    els.fp2ChainNote.textContent = isSafe
      ? `Short chain (${pct}% odds)! Fewer steps protect you far better than worrying harder about ten.`
      : `At ${n} steps, even 90% confidence per step drops total odds to ${pct}%. Slide left to see the power of cutting steps.`;
  }

  function renderFpWhys(whys) {
    els.fpWhysTrail.innerHTML = '';
    const visible = whys.slice(0, fpWhyStep);
    const done = fpWhyStep >= whys.length;
    const hasTherefore = Boolean(activeSession && activeSession.thereforeChain);

    if (fpThereforeActive && hasTherefore) {
      activeSession.thereforeChain.forEach((line, idx) => {
        const li = document.createElement('li');
        li.className = `why-step ${idx === activeSession.thereforeChain.length - 1 ? 'is-root' : ''}`;
        const badge = document.createElement('span');
        badge.className = 'why-badge';
        badge.textContent = idx === 0 ? 'Root' : 'Therefore';
        const text = document.createElement('span');
        text.textContent = line;
        li.append(badge, text);
        els.fpWhysTrail.appendChild(li);
      });
    } else {
      visible.forEach((step, idx) => {
        const li = document.createElement('li');
        const isRoot = done && idx === whys.length - 1;
        li.className = `why-step ${isRoot ? 'is-root' : ''}`;

        const badge = document.createElement('span');
        badge.className = 'why-badge';
        badge.textContent = step.tag;

        const text = document.createElement('span');
        text.textContent = step.text;

        li.append(badge, text);
        els.fpWhysTrail.appendChild(li);
      });
    }

    els.fpWhysCount.textContent = fpThereforeActive
      ? 'Chain verified backwards ✓'
      : done
      ? 'Root cause found ✓'
      : `Step ${fpWhyStep} of ${whys.length}`;
    els.fpWhysCount.classList.toggle('is-explored', done || fpThereforeActive);
    els.btnFpAskWhy.hidden = done;
    els.btnFpAskWhyLabel.textContent = fpWhyStep === whys.length - 1 ? 'Ask why one more time' : 'Ask why?';
    if (els.btnFpTherefore) {
      els.btnFpTherefore.hidden = !(done && hasTherefore);
      els.btnFpThereforeLabel.textContent = fpThereforeActive
        ? 'Show forward "Why?" chain'
        : 'Check backwards ("Therefore")';
    }
  }

  function renderFpSessionGates(gates) {
    els.fpGatePills.innerHTML = '';
    gates.forEach((g) => {
      const checked = fpCheckedGates.has(g.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gate-pill';
      btn.setAttribute('aria-pressed', String(checked));
      btn.textContent = g.label;
      btn.addEventListener('click', () => {
        if (fpCheckedGates.has(g.id)) {
          fpCheckedGates.delete(g.id);
          sfx.click();
        } else {
          fpCheckedGates.add(g.id);
          sfx.lock();
        }
        renderFpSessionGates(gates);
        els.fpGateNote.textContent = g.reason;
      });
      els.fpGatePills.appendChild(btn);
    });

    const allChecked = fpCheckedGates.size >= gates.length;
    els.fpGateCount.textContent = allChecked
      ? '3 / 3 checked ✓'
      : `${fpCheckedGates.size} / ${gates.length} checked`;
    els.fpGateCount.classList.toggle('is-explored', allChecked);
    if (allChecked) {
      els.fpGateNote.textContent = 'All 3 gates apply—this plan truly deserves First Principles before you quit!';
    }
  }

  function initSecondOrderStage(session) {
    soRowIndex = 0;
    soMappedRows = [];
    soBottomLensActive = false;
    soCheckedGates = new Set();
    soSeenHorizons = new Set(['10m']);
    soCurrentHorizonIdx = 0;

    els.soStageContextChip.textContent = `${session.domain} · ${session.scenario}`;
    els.soStageContextChip.classList.toggle('is-personal', session.domain === 'Personal');
    els.soStageTitle.textContent = session.title;
    els.soStageStory.textContent = session.story;
    els.soDecisionText.textContent = session.decision;
    els.soAhaToast.hidden = true;
    els.soBottomBar.hidden = true;
    els.chainBoard.classList.remove('is-bottom-lens');

    // Optional interactive tool (Stone 3 Dial / Stone 5 Gates)
    els.soDialBox.hidden = session.tool !== 'dial';
    els.soGateBox.hidden = session.tool !== 'gates';

    if (session.tool === 'dial' && session.horizons) {
      renderHorizonDial(session.horizons);
    }
    if (session.tool === 'gates' && session.gates) {
      renderSessionGates(session.gates);
    }

    renderSecondOrderChain();
  }

  function renderHorizonDial(horizons) {
    els.soHorizonDial.innerHTML = '';
    horizons.forEach((h, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dial-stop ${idx === soCurrentHorizonIdx ? 'is-active' : ''} ${soSeenHorizons.has(h.id) ? 'is-seen' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === soCurrentHorizonIdx));
      btn.textContent = h.label;
      btn.addEventListener('click', () => {
        sfx.click();
        soCurrentHorizonIdx = idx;
        soSeenHorizons.add(h.id);
        renderHorizonDial(horizons);
      });
      els.soHorizonDial.appendChild(btn);
    });

    const cur = horizons[soCurrentHorizonIdx];
    const allSeen = soSeenHorizons.size >= horizons.length;
    els.soDialCount.textContent = allSeen
      ? '3 / 3 explored ✓'
      : `${soSeenHorizons.size} / ${horizons.length} horizons`;
    els.soDialCount.classList.toggle('is-explored', allSeen);
    els.soHorizonValence.textContent = cur.valenceText;
    els.soHorizonValence.className = `valence-pill ${cur.valence === '+' ? 'is-plus' : 'is-minus'}`;
    els.soHorizonText.textContent = cur.text;
  }

  function renderSessionGates(gates) {
    els.soGatePills.innerHTML = '';
    gates.forEach((g) => {
      const checked = soCheckedGates.has(g.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gate-pill';
      btn.setAttribute('aria-pressed', String(checked));
      btn.textContent = g.label;
      btn.addEventListener('click', () => {
        if (soCheckedGates.has(g.id)) {
          soCheckedGates.delete(g.id);
          sfx.click();
        } else {
          soCheckedGates.add(g.id);
          sfx.lock();
        }
        renderSessionGates(gates);
        els.soGateNote.textContent = g.reason;
      });
      els.soGatePills.appendChild(btn);
    });

    const allChecked = soCheckedGates.size >= gates.length;
    els.soGateCount.textContent = allChecked
      ? '3 / 3 checked ✓'
      : `${soCheckedGates.size} / ${gates.length} checked`;
    els.soGateCount.classList.toggle('is-explored', allChecked);
    if (allChecked) {
      els.soGateNote.textContent = 'All 3 gates apply—this decision truly deserves a 3-row ripple map!';
    }
  }

  function syncDominoRippleBar() {
    if (!els.dominoRippleBar) return;
    const units = Array.from(els.dominoRippleBar.querySelectorAll('.domino-unit'));
    units.forEach((unit, idx) => {
      const tipped = idx < soRowIndex;
      const ready = !soBottomLensActive && idx === soRowIndex;
      unit.classList.toggle('is-tipped', tipped);
      unit.classList.toggle('is-ready', ready);
    });
    els.dominoRippleBar.classList.toggle('is-bottom-lens', soBottomLensActive);
    const fillWidths = ['0%', '36%', '70%', '100%'];
    els.dominoTrackFill.style.width = fillWidths[Math.min(soRowIndex, 3)];
  }

  function renderSecondOrderChain() {
    if (!activeSession || activeSession.module !== 'second-order') return;
    const rows = activeSession.rows;

    syncDominoRippleBar();

    els.soChainRows.innerHTML = '';
    rows.forEach((rowDef, idx) => {
      const mapped = soMappedRows[idx];
      const slot = document.createElement('div');
      slot.className = 'chain-row-slot';
      slot.dataset.rowIndex = String(idx);

      if (mapped) {
        slot.classList.add(mapped.valence === '+' ? 'is-filled-plus' : 'is-filled-minus');
      } else if (idx === soRowIndex) {
        slot.classList.add('is-current-row');
      }

      const meta = document.createElement('div');
      meta.className = 'chain-row-meta';
      const label = document.createElement('span');
      label.className = 'chain-row-label';
      label.textContent = rowDef.label;
      meta.appendChild(label);

      if (mapped) {
        const val = document.createElement('span');
        val.className = `valence-pill ${mapped.valence === '+' ? 'is-plus' : 'is-minus'}`;
        val.textContent = mapped.valence === '+' ? '+ Feels good' : '- Hidden cost';
        meta.appendChild(val);
      }

      slot.appendChild(meta);

      if (mapped) {
        const text = document.createElement('div');
        text.className = 'chain-row-value';
        text.textContent = mapped.text;
        slot.appendChild(text);
      } else {
        const ph = document.createElement('div');
        ph.className = 'chain-row-placeholder';
        ph.textContent = idx === soRowIndex ? rowDef.prompt : 'Waiting for the previous ripple...';
        slot.appendChild(ph);
      }

      els.soChainRows.appendChild(slot);
    });

    // Choices or "Read the bottom row first" lens
    els.soChainChoices.innerHTML = '';

    if (soRowIndex < rows.length) {
      const activeRow = rows[soRowIndex];
      els.chainPrompt.textContent = activeRow.prompt;
      els.chainStepPill.textContent = `Row ${soRowIndex + 1} of ${rows.length}`;
      els.soBottomBar.hidden = true;

      activeRow.choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chain-choice-btn';
        btn.textContent = choice.text;

        btn.addEventListener('click', () => {
          if (!choice.correct) {
            sfx.wobble();
            btn.classList.remove('is-wrong');
            void btn.offsetWidth;
            btn.classList.add('is-wrong');
            showSoAhaToast(choice.nudge, 'nudge');
            return;
          }

          sfx.ripple(soRowIndex);
          soMappedRows.push(choice);
          soRowIndex += 1;
          showSoAhaToast(choice.aha, choice.valence === '+' ? 'peel' : 'fact');
          renderSecondOrderChain();
          updateStageProgress();
        });

        els.soChainChoices.appendChild(btn);
      });
    } else {
      els.chainPrompt.textContent = soBottomLensActive
        ? 'Row 3 spotlighted — judge the decision by the bottom row first'
        : 'All 3 rows mapped — spotlight the bottom row';
      els.chainStepPill.textContent = '3 of 3 mapped';
      els.soBottomBar.hidden = false;
      els.btnReadBottomLabel.textContent = soBottomLensActive
        ? 'Choose your Second-Order move'
        : 'Read the bottom row first';
    }
  }

  function showSoAhaToast(message, variant) {
    els.soAhaToast.className = `aha-toast is-${variant}`;
    els.soAhaText.textContent = message;
    els.soAhaToast.hidden = false;
  }

  function handleBottomRowLensClick() {
    if (!activeSession || activeSession.module !== 'second-order') return;

    if (!soBottomLensActive) {
      soBottomLensActive = true;
      sfx.lock();
      els.chainBoard.classList.add('is-bottom-lens');
      syncDominoRippleBar();
      showSoAhaToast(activeSession.bottomInsight, 'fact');
      els.btnReadBottomLabel.textContent = 'Choose your Second-Order move';
      els.chainPrompt.textContent = 'Row 3 spotlighted — compare it against Row 1';
      return;
    }

    openMoveStep();
  }

  // =========================================================================
  // Systems Thinking Iceberg Stage + Bottleneck Visualizer + Leverage Stairs
  // =========================================================================

  function initSystemsStage(session) {
    sysLayerIndex = 0;
    sysMappedLayers = [];
    sysLeverageLensActive = false;
    sysBottleneckFound = false;
    sysTestedBars = new Set();
    sysExploredStairs = new Set();
    sysSelectedStairIdx = -1;

    els.sysStageContextChip.textContent = `${session.domain} · ${session.scenario}`;
    els.sysStageContextChip.classList.toggle('is-personal', session.domain === 'Personal');
    els.sysStageTitle.textContent = session.title;
    els.sysStageStory.textContent = session.story;
    els.sysSystemText.textContent = session.systemLabel;
    els.sysAhaToast.hidden = true;
    els.sysBottomBar.hidden = true;
    els.sysBoard.classList.remove('is-bottom-lens');

    els.sysBottleneckBox.hidden = session.tool !== 'bottleneck';
    els.sysStaircaseBox.hidden = session.tool !== 'staircase';

    if (session.tool === 'bottleneck' && session.bars) {
      renderBottleneckBars(session.bars);
    }
    if (session.tool === 'staircase' && session.stairs) {
      renderSessionStaircase(session.stairs);
    }

    renderSystemsIcebergStage();
  }

  function renderBottleneckBars(bars) {
    els.sysThroughputBars.innerHTML = '';
    bars.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isFound = b.isBottleneck && sysBottleneckFound;
      const isTested = !b.isBottleneck && sysTestedBars.has(b.id);
      btn.className = `tbar-btn ${isFound ? 'is-found' : isTested ? 'is-tested' : ''}`;
      btn.setAttribute('aria-pressed', String(isFound || isTested));

      btn.innerHTML = `
        <span class="tbar-val">${b.rate}</span>
        <span class="tbar-col ${b.isBottleneck ? 'is-slow' : 'is-fast'}" aria-hidden="true"></span>
        <span class="tbar-name">${b.name}</span>
      `;

      btn.addEventListener('click', () => {
        if (b.isBottleneck) {
          sysBottleneckFound = true;
          sfx.lock();
          els.sysBottleneckNote.textContent =
            'Grill (15/hr) is the bottleneck! Raising the grill is the only way total restaurant output grows.';
        } else {
          sysTestedBars.add(b.id);
          sfx.wobble();
          els.sysBottleneckNote.textContent =
            `${b.name} already handles 40/hr—speeding it up leaves total kitchen output stuck at 15 meals/hr!`;
        }
        renderBottleneckBars(bars);
      });

      els.sysThroughputBars.appendChild(btn);
    });

    els.sysBottleneckCount.textContent = sysBottleneckFound
      ? 'Bottleneck found ✓'
      : 'Find bottleneck';
    els.sysBottleneckCount.classList.toggle('is-explored', sysBottleneckFound);
  }

  function renderSessionStaircase(stairs) {
    els.sysLeverageStairs.innerHTML = '';
    stairs.forEach((st, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const selected = idx === sysSelectedStairIdx;
      btn.className = `stair-btn ${selected ? (st.weak ? 'is-weak-selected' : 'is-selected') : ''}`;
      btn.dataset.step = String(idx);
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(selected));
      btn.innerHTML = `
        <span class="stair-num">${idx + 1}</span>
        <span class="stair-label">${st.level.replace(/^\d+\.\s*/, '')}</span>
      `;

      btn.addEventListener('click', () => {
        sysSelectedStairIdx = idx;
        sysExploredStairs.add(idx);
        if (st.weak) sfx.wobble();
        else sfx.lock();
        els.sysStaircaseNote.textContent = `${st.level} (${st.strength}): ${st.note}`;
        renderSessionStaircase(stairs);
      });

      els.sysLeverageStairs.appendChild(btn);
    });

    const allDone = sysExploredStairs.size >= stairs.length;
    els.sysStaircaseCount.textContent = allDone
      ? '4 / 4 explored ✓'
      : `${sysExploredStairs.size} / ${stairs.length} explored`;
    els.sysStaircaseCount.classList.toggle('is-explored', allDone);
  }

  function syncIcebergBar() {
    if (!els.icebergBar) return;
    const tiers = Array.from(els.icebergBar.querySelectorAll('.iceberg-tier'));
    tiers.forEach((tier, idx) => {
      tier.classList.toggle('is-revealed', idx < sysLayerIndex);
      tier.classList.toggle('is-ready', !sysLeverageLensActive && idx === sysLayerIndex);
    });
    els.icebergBar.classList.toggle('is-leverage-lens', sysLeverageLensActive);
  }

  function showSysAhaToast(message, variant) {
    els.sysAhaToast.className = `aha-toast is-${variant}`;
    els.sysAhaText.textContent = message;
    els.sysAhaToast.hidden = false;
  }

  function renderSystemsIcebergStage() {
    if (!activeSession || activeSession.module !== 'systems-thinking') return;
    const layers = activeSession.layers;

    syncIcebergBar();

    els.sysRows.innerHTML = '';
    layers.forEach((layerDef, idx) => {
      const mapped = sysMappedLayers[idx];
      const slot = document.createElement('div');
      slot.className = 'chain-row-slot';
      slot.dataset.rowIndex = String(idx);

      if (mapped) {
        slot.classList.add(idx === 2 ? 'is-filled-plus' : 'is-filled-minus');
      } else if (idx === sysLayerIndex) {
        slot.classList.add('is-current-row');
      }

      const meta = document.createElement('div');
      meta.className = 'chain-row-meta';
      const label = document.createElement('span');
      label.className = 'chain-row-label';
      label.textContent = layerDef.label;
      meta.appendChild(label);

      if (mapped) {
        const tag = document.createElement('span');
        tag.className = `valence-pill ${idx === 2 ? 'is-plus' : 'is-minus'}`;
        tag.textContent = mapped.tag;
        meta.appendChild(tag);
      }

      slot.appendChild(meta);

      if (mapped) {
        const text = document.createElement('div');
        text.className = 'chain-row-value';
        text.textContent = mapped.text;
        slot.appendChild(text);
      } else {
        const ph = document.createElement('div');
        ph.className = 'chain-row-placeholder';
        ph.textContent = idx === sysLayerIndex ? layerDef.prompt : 'Dive deeper to uncover this layer...';
        slot.appendChild(ph);
      }

      els.sysRows.appendChild(slot);
    });

    els.sysChoices.innerHTML = '';

    if (sysLayerIndex < layers.length) {
      const activeLayer = layers[sysLayerIndex];
      els.sysPrompt.textContent = activeLayer.prompt;
      els.sysStepPill.textContent = `Layer ${sysLayerIndex + 1} of ${layers.length}`;
      els.sysBottomBar.hidden = true;

      activeLayer.choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chain-choice-btn';
        btn.textContent = choice.text;

        btn.addEventListener('click', () => {
          if (!choice.correct) {
            sfx.wobble();
            btn.classList.remove('is-wrong');
            void btn.offsetWidth;
            btn.classList.add('is-wrong');
            showSysAhaToast(choice.nudge || choice.feedback, 'nudge');
            return;
          }

          sfx.ripple(sysLayerIndex);
          sysMappedLayers.push(choice);
          sysLayerIndex += 1;
          showSysAhaToast(choice.aha, sysLayerIndex === 3 ? 'fact' : 'peel');
          renderSystemsIcebergStage();
          updateStageProgress();
        });

        els.sysChoices.appendChild(btn);
      });
    } else {
      els.sysPrompt.textContent = sysLeverageLensActive
        ? 'Leverage Point spotlighted — one small push changes the whole system'
        : 'All 3 iceberg layers uncovered — zoom into the Leverage Point';
      els.sysStepPill.textContent = '3 of 3 layers';
      els.sysBottomBar.hidden = false;
      els.btnZoomLeverageLabel.textContent = sysLeverageLensActive
        ? 'Choose your Systems move'
        : 'Zoom into the Leverage Point';
    }
  }

  function handleZoomLeverageClick() {
    if (!activeSession || activeSession.module !== 'systems-thinking') return;

    if (!sysLeverageLensActive) {
      sysLeverageLensActive = true;
      sfx.lock();
      els.sysBoard.classList.add('is-bottom-lens');
      syncIcebergBar();
      showSysAhaToast(activeSession.leverageInsight, 'fact');
      els.btnZoomLeverageLabel.textContent = 'Choose your Systems move';
      els.sysPrompt.textContent = 'Leverage Point spotlighted — change the system once';
      return;
    }

    openMoveStep();
  }

  function closeSessionModal() {
    els.sessionModal.hidden = true;
    document.body.classList.remove('modal-open');
    activeSession = null;
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function updateStageProgress() {
    if (!activeSession) return;
    let progress = 0.12;
    if (activeSession.module === 'systems-thinking') {
      const totalSteps = activeSession.layers.length + 2;
      progress = sysLayerIndex / totalSteps;
      if (!els.viewMove.hidden) progress = (activeSession.layers.length + 1) / totalSteps;
      if (!els.viewShare.hidden) progress = 1;
    } else if (activeSession.module === 'second-order') {
      const totalSteps = activeSession.rows.length + 2;
      progress = soRowIndex / totalSteps;
      if (!els.viewMove.hidden) progress = (activeSession.rows.length + 1) / totalSteps;
      if (!els.viewShare.hidden) progress = 1;
    } else {
      const totalSteps = activeSession.blocks.length + 2;
      const cleared = activeSession.blocks.length - remainingBlocks.length;
      progress = cleared / totalSteps;
      if (!els.viewMove.hidden) progress = (activeSession.blocks.length + 1) / totalSteps;
      if (!els.viewShare.hidden) progress = 1;
    }
    els.stageProgressFill.style.width = `${Math.max(10, Math.round(progress * 100))}%`;
  }

  function renderClayStack() {
    els.clayStack.innerHTML = '';
    const count = remainingBlocks.length;
    els.blocksRemainingPill.textContent =
      count === 1 ? '1 block left' : `${count} blocks left`;

    remainingBlocks.forEach((block, idx) => {
      const div = document.createElement('div');
      div.className = `clay-block tone-${block.tone} ${idx === 0 ? 'is-active' : 'is-queued'}`;
      div.setAttribute('role', 'listitem');
      div.dataset.blockId = block.id;
      div.textContent = block.text;
      els.clayStack.appendChild(div);
    });
  }

  function renderBedrockTray() {
    els.bedrockSlots.innerHTML = '';
    if (keptFacts.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'bedrock-empty';
      empty.textContent = 'Facts you keep lock in here';
      els.bedrockSlots.appendChild(empty);
      return;
    }

    keptFacts.forEach((fact) => {
      const chip = document.createElement('div');
      chip.className = 'bedrock-chip';
      chip.innerHTML = `${CHECK_SM_SVG}<span></span>`;
      chip.querySelector('span').textContent = fact.text;
      els.bedrockSlots.appendChild(chip);
    });
  }

  function showAhaToast(message, variant) {
    els.ahaToast.className = `aha-toast is-${variant}`;
    els.ahaText.textContent = message;
    els.ahaToast.hidden = false;
  }

  function handleBlockDecision(choice) {
    if (!activeSession || activeSession.module !== 'first-principles' || peelAnimating || remainingBlocks.length === 0) return;

    const current = remainingBlocks[0];
    const activeCardEl = els.clayStack.querySelector('.clay-block.is-active');
    if (!activeCardEl) return;

    const isCorrect = current.kind === choice;

    if (!isCorrect) {
      sfx.wobble();
      activeCardEl.classList.remove('is-wobble');
      void activeCardEl.offsetWidth;
      activeCardEl.classList.add('is-wobble');

      if (choice === 'habit') {
        showAhaToast(
          'Hold on—that one is actually solid ground. Try keeping it as a fact.',
          'nudge'
        );
      } else {
        showAhaToast(
          'Look closer—is that a hard fact, or just a habit people copy? Try peeling it.',
          'nudge'
        );
      }
      return;
    }

    peelAnimating = true;
    els.btnPeelHabit.disabled = true;
    els.btnKeepFact.disabled = true;

    if (choice === 'habit') {
      sfx.pop();
      showAhaToast(current.aha, 'peel');
      const dirClass = peelSideToggle ? 'is-peeling-right' : 'is-peeling-left';
      peelSideToggle = !peelSideToggle;
      activeCardEl.classList.add(dirClass);

      window.setTimeout(() => {
        remainingBlocks.shift();
        finishBlockStep();
      }, prefersReducedMotion() ? 60 : 440);
    } else {
      sfx.lock();
      showAhaToast(current.aha, 'fact');
      activeCardEl.classList.add('is-locking');
      els.bedrockTray.classList.add('is-glowing');

      window.setTimeout(() => {
        keptFacts.push(current);
        remainingBlocks.shift();
        renderBedrockTray();
        finishBlockStep();
      }, prefersReducedMotion() ? 60 : 380);
    }
  }

  function finishBlockStep() {
    peelAnimating = false;
    renderClayStack();
    updateStageProgress();

    if (remainingBlocks.length === 0) {
      window.setTimeout(() => {
        openMoveStep();
      }, prefersReducedMotion() ? 60 : 520);
    } else {
      els.btnPeelHabit.disabled = false;
      els.btnKeepFact.disabled = false;
    }
  }

  function openMoveStep() {
    if (!activeSession) return;
    els.viewPeel.hidden = true;
    els.viewChain.hidden = true;
    els.viewSystem.hidden = true;
    els.viewMove.hidden = false;
    els.moveFeedback.hidden = true;
    updateStageProgress();

    els.lockedFactsBar.innerHTML = '';

    if (activeSession.module === 'systems-thinking') {
      els.moveStageHeading.textContent = 'Choose the Systems move';
      els.moveStageStory.textContent =
        'Starting from the hidden structure and leverage point, which one-time change fixes the pattern for good?';

      const loopLayer = sysMappedLayers[1];
      const levLayer = sysMappedLayers[2];
      [
        { label: 'Hidden structure', text: loopLayer ? loopLayer.text : '' },
        { label: 'Leverage point', text: levLayer ? levLayer.text : '' }
      ].forEach((entry) => {
        if (!entry.text) return;
        const row = document.createElement('div');
        row.className = 'locked-fact-line';
        row.innerHTML = `${CHECK_SM_SVG}<span></span>`;
        row.querySelector('span').textContent = `${entry.label}: ${entry.text}`;
        els.lockedFactsBar.appendChild(row);
      });
    } else if (activeSession.module === 'second-order') {
      els.moveStageHeading.textContent = 'Choose the Second-Order move';
      els.moveStageStory.textContent =
        'Reading the bottom row first, which move sets up better 2nd- and 3rd-order ripples?';

      const bottomRow = soMappedRows[soMappedRows.length - 1];
      const topRow = soMappedRows[0];
      [
        { label: 'Row 1 illusion', text: topRow ? topRow.text : '' },
        { label: 'Row 3 reality', text: bottomRow ? bottomRow.text : '' }
      ].forEach((entry) => {
        if (!entry.text) return;
        const row = document.createElement('div');
        row.className = 'locked-fact-line';
        row.innerHTML = `${CHECK_SM_SVG}<span></span>`;
        row.querySelector('span').textContent = `${entry.label}: ${entry.text}`;
        els.lockedFactsBar.appendChild(row);
      });
    } else {
      els.moveStageHeading.textContent = 'Build from solid ground';
      els.moveStageStory.textContent =
        'You peeled away the noise. Starting only from these two facts, which move solves the real problem?';

      keptFacts.forEach((fact) => {
        const row = document.createElement('div');
        row.className = 'locked-fact-line';
        row.innerHTML = `${CHECK_SM_SVG}<span></span>`;
        row.querySelector('span').textContent = fact.text;
        els.lockedFactsBar.appendChild(row);
      });
    }

    els.moveChoices.innerHTML = '';
    activeSession.moves.forEach((move, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'move-choice-btn';
      btn.innerHTML = `
        <span class="move-letter">${String.fromCharCode(65 + idx)}</span>
        <span class="move-choice-copy">
          <span class="move-choice-title"></span>
          <span class="move-choice-sub"></span>
        </span>
      `;
      btn.querySelector('.move-choice-title').textContent = move.title;
      btn.querySelector('.move-choice-sub').textContent = move.sub;

      btn.addEventListener('click', () => handleMovePick(move, btn));
      els.moveChoices.appendChild(btn);
    });
  }

  function handleMovePick(move, btnEl) {
    if (!activeSession) return;

    if (!move.correct) {
      sfx.wobble();
      btnEl.classList.remove('is-wrong');
      void btnEl.offsetWidth;
      btnEl.classList.add('is-wrong');
      els.moveFeedback.textContent = move.feedback;
      els.moveFeedback.hidden = false;
      return;
    }

    btnEl.classList.add('is-correct');
    Array.from(els.moveChoices.querySelectorAll('button')).forEach((b) => {
      b.disabled = true;
    });

    // Save progress immediately
    if (activeSession.module === 'systems-thinking') {
      if (!state.completedSystemsIds.includes(activeSession.id)) {
        state.completedSystemsIds.push(activeSession.id);
        saveState();
        renderAll();
      }
    } else if (activeSession.module === 'second-order') {
      if (!state.completedSecondOrderIds.includes(activeSession.id)) {
        state.completedSecondOrderIds.push(activeSession.id);
        saveState();
        renderAll();
      }
    } else if (activeSession.module === 'first-principles-part-2') {
      if (!state.completedFp2Ids.includes(activeSession.id)) {
        state.completedFp2Ids.push(activeSession.id);
        saveState();
        renderAll();
      }
    } else if (!state.completedIds.includes(activeSession.id)) {
      state.completedIds.push(activeSession.id);
      saveState();
      renderAll();
    }

    sfx.celebrate();
    fireConfettiBurst();

    window.setTimeout(() => {
      openShareStep();
    }, prefersReducedMotion() ? 60 : 420);
  }

  function openShareStep() {
    if (!activeSession) return;
    els.viewMove.hidden = true;
    els.viewShare.hidden = false;
    updateStageProgress();

    const isSys = activeSession.module === 'systems-thinking';
    const isSO = activeSession.module === 'second-order';
    const isFP2 = activeSession.module === 'first-principles-part-2';
    const list = isSys ? SYS_SESSIONS : isSO ? SO_SESSIONS : isFP2 ? FP2_SESSIONS : FP_SESSIONS;
    const done = isSys
      ? state.completedSystemsIds
      : isSO
      ? state.completedSecondOrderIds
      : isFP2
      ? state.completedFp2Ids
      : state.completedIds;
    const allDone = done.length >= list.length;

    if (isSys) {
      els.celebrateTitle.textContent = allDone
        ? 'All 5 Systems Thinking stones complete'
        : `Systems stone ${activeSession.step} complete`;
      els.celebrateSub.textContent = allDone
        ? 'You mastered every Systems Thinking case. Save or share your takeaway.'
        : 'Your Daily Habit Ring moved forward. Save or share this rule.';
      els.shareCardPill.textContent = `Systems Thinking · ${activeSession.step} of ${list.length}`;
      els.shareCardCanvasArt.hidden = true;
      els.shareCardImg.hidden = false;
      els.shareCardImg.src = './assets/sunlit-systems-hero.jpg';
      els.shareCardImg.alt =
        'Floating coral, peach, butter-gold, and tangerine matte clay nodes linked in a glowing emerald loop';
    } else if (isSO) {
      els.celebrateTitle.textContent = allDone
        ? 'All 5 Second-Order stones complete'
        : `Ripple stone ${activeSession.step} complete`;
      els.celebrateSub.textContent = allDone
        ? 'You unlocked Systems Thinking at the bottom of your path!'
        : 'Your Daily Habit Ring moved forward. Save or share this rule.';
      els.shareCardPill.textContent = `Second-Order · ${activeSession.step} of ${list.length}`;
      els.shareCardCanvasArt.hidden = true;
      els.shareCardImg.hidden = false;
      els.shareCardImg.src = './assets/sunlit-second-order-hero.jpg';
      els.shareCardImg.alt =
        'Floating warm coral, butter-gold, and emerald matte clay dominoes rippling above concentric emerald clay rings';
    } else if (isFP2) {
      els.celebrateTitle.textContent = allDone
        ? 'All 5 Part 2 Mastery stones complete'
        : `Mastery stone ${activeSession.step} locked in`;
      els.celebrateSub.textContent = allDone
        ? 'You completed First Principles Part 2! Try the One-Page Breakdown or jump to Second-Order Thinking.'
        : 'Your Daily Habit Ring moved forward. Keep or share this takeaway.';
      els.shareCardPill.textContent = `First Principles II · ${activeSession.step} of ${list.length}`;
      els.shareCardCanvasArt.hidden = true;
      els.shareCardImg.hidden = false;
      els.shareCardImg.src = './assets/sunlit-fp2-hero.jpg';
      els.shareCardImg.alt =
        'A floating coral matte-clay glider soaring above three stacked emerald, sage, and butter-gold foundational clay layers';
    } else {
      els.celebrateTitle.textContent = allDone
        ? 'All 5 Part 1 stones complete'
        : `Stone ${activeSession.step} locked in`;
      els.celebrateSub.textContent = allDone
        ? 'You unlocked First Principles Part 2 & Second-Order Thinking!'
        : 'Your Daily Habit Ring moved forward. Keep or share this takeaway.';
      els.shareCardPill.textContent = `First Principles · ${activeSession.step} of ${list.length}`;

      els.shareCardCanvasArt.hidden = true;
      els.shareCardImg.hidden = false;
      els.shareCardImg.src = './assets/sunlit-hero.jpg';
      els.shareCardImg.alt =
        'Sunlit Studio clay blocks floating above a glowing emerald foundation';
    }

    els.shareCardQuote.textContent = `“${activeSession.takeaway}”`;
    els.shareCardScenario.textContent = `${activeSession.domain} · ${activeSession.scenario}`;
    els.copyShareLabel.textContent = 'Copy text';
    els.savePngLabel.textContent = 'Save PNG card';

    const nextUnfinished = list.find((s) => !done.includes(s.id));
    if (nextUnfinished) {
      els.nextSessionLabel.textContent = `Next: Stone ${nextUnfinished.step}`;
      els.nextSessionBtn.dataset.nextId = nextUnfinished.id;
    } else {
      els.nextSessionLabel.textContent = 'Back to path';
      els.nextSessionBtn.dataset.nextId = '';
    }
  }

  // =========================================================================
  // Clipboard Helper & Viral Share Card PNG Export (<canvas>)
  // =========================================================================

  function copyPlainText(text, onSuccess) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => onSuccess(),
        () => fallbackCopyText(text, onSuccess)
      );
    } else {
      fallbackCopyText(text, onSuccess);
    }
  }

  function fallbackCopyText(text, onSuccess) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (_err) {
      // Clipboard blocked
    }
    document.body.removeChild(area);
  }

  function copyShareTakeaway() {
    if (!activeSession) return;
    const isSys = activeSession.module === 'systems-thinking';
    const isSO = activeSession.module === 'second-order';
    const isFP2 = activeSession.module === 'first-principles-part-2';
    const total = isSys ? SYS_SESSIONS.length : isSO ? SO_SESSIONS.length : isFP2 ? FP2_SESSIONS.length : FP_SESSIONS.length;
    const tag = isSys ? 'Systems Thinking' : isSO ? 'Second-Order Thinking' : isFP2 ? 'First Principles Part 2' : 'First Principles';
    const text = `Ground Truth (${activeSession.scenario}): "${activeSession.takeaway}" — ${tag} ${activeSession.step}/${total}`;

    copyPlainText(text, () => {
      sfx.lock();
      els.copyShareLabel.textContent = 'Copied text';
      window.setTimeout(() => {
        els.copyShareLabel.textContent = 'Copy text';
      }, 2200);
    });
  }

  function wrapCanvasLines(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawFallbackClayArt(ctx, x, y, w, h) {
    const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
    bgGrad.addColorStop(0, '#F8F1E7');
    bgGrad.addColorStop(1, '#F2E7D8');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x, y, w, h);

    const cx = x + w / 2;
    const baseY = y + h - 78;
    ctx.fillStyle = '#1B7D56';
    ctx.beginPath();
    ctx.roundRect(cx - 110, baseY + 12, 220, 46, 20);
    ctx.fill();
    ctx.fillStyle = '#33A678';
    ctx.beginPath();
    ctx.roundRect(cx - 110, baseY, 220, 44, 20);
    ctx.fill();

    const blocks = [
      { dx: -95, dy: -120, bw: 92, bh: 74, rot: -0.14, top: '#FBB59D', lip: '#D1785B' },
      { dx: 18, dy: -145, bw: 86, bh: 74, rot: 0.12, top: '#FAD572', lip: '#CA9C2B' },
      { dx: -18, dy: -58, bw: 96, bh: 68, rot: -0.05, top: '#FF985C', lip: '#C95E24' },
      { dx: 112, dy: -74, bw: 66, bh: 56, rot: 0.2, top: '#F4A68C', lip: '#C46F55' }
    ];

    blocks.forEach((b) => {
      ctx.save();
      ctx.translate(cx + b.dx, baseY + b.dy);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.lip;
      ctx.beginPath();
      ctx.roundRect(-b.bw / 2, -b.bh / 2 + 8, b.bw, b.bh, 18);
      ctx.fill();
      ctx.fillStyle = b.top;
      ctx.beginPath();
      ctx.roundRect(-b.bw / 2, -b.bh / 2, b.bw, b.bh, 18);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawSecondOrderDominoArt(ctx, x, y, w, h) {
    const bgGrad = ctx.createRadialGradient(x + w * 0.5, y + h * 0.42, 20, x + w * 0.5, y + h * 0.5, w * 0.65);
    bgGrad.addColorStop(0, '#FAF5EC');
    bgGrad.addColorStop(0.6, '#F4ECE0');
    bgGrad.addColorStop(1, '#EBE1D2');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x, y, w, h);

    const cx = x + w / 2;
    const baseY = y + h * 0.78;

    // 3 concentric matte-clay emerald ripple rings
    const rings = [
      { rx: w * 0.34, ry: h * 0.13, color: '#2E8B67', alpha: 0.26, lw: 16 },
      { rx: w * 0.24, ry: h * 0.095, color: '#3FA87F', alpha: 0.44, lw: 14 },
      { rx: w * 0.14, ry: h * 0.058, color: '#5AC49A', alpha: 0.72, lw: 12 }
    ];
    rings.forEach((r) => {
      ctx.save();
      ctx.globalAlpha = r.alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lw;
      ctx.beginPath();
      ctx.ellipse(cx, baseY, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 6 sculpted matte-clay domino tiles cascading in an arc
    const tiles = [
      { dx: -0.27, dy: -0.19, rot: 0.28, top: '#E88263', lip: '#BE5D42' },
      { dx: -0.16, dy: -0.25, rot: 0.22, top: '#F3B796', lip: '#C88966' },
      { dx: -0.05, dy: -0.29, rot: 0.14, top: '#F4C864', lip: '#C6972C' },
      { dx: 0.06, dy: -0.28, rot: 0.06, top: '#F28C4B', lip: '#C25F21' },
      { dx: 0.17, dy: -0.24, rot: -0.02, top: '#F5B73B', lip: '#BE8618' },
      { dx: 0.28, dy: -0.18, rot: -0.08, top: '#3FA87F', lip: '#217052' }
    ];

    const tw = Math.max(54, w * 0.072);
    const th = Math.max(96, h * 0.32);

    tiles.forEach((t) => {
      ctx.save();
      ctx.translate(cx + t.dx * w, baseY + t.dy * h);
      ctx.rotate(t.rot);
      ctx.fillStyle = t.lip;
      ctx.beginPath();
      ctx.roundRect(-tw / 2 + 6, -th / 2 + 8, tw, th, 14);
      ctx.fill();
      ctx.fillStyle = t.top;
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -th / 2, tw, th, 14);
      ctx.fill();

      // Cream divider & pips
      ctx.fillStyle = 'rgba(255, 248, 240, 0.78)';
      ctx.beginPath();
      ctx.roundRect(-tw * 0.32, -2, tw * 0.64, 4, 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -th * 0.22, 5, 0, Math.PI * 2);
      ctx.arc(0, th * 0.22, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawSystemsLoopArt(ctx, x, y, w, h) {
    const bgGrad = ctx.createRadialGradient(x + w * 0.5, y + h * 0.48, 24, x + w * 0.5, y + h * 0.5, w * 0.65);
    bgGrad.addColorStop(0, '#FAF5EC');
    bgGrad.addColorStop(0.6, '#F4ECE0');
    bgGrad.addColorStop(1, '#EBE1D2');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x, y, w, h);

    const cx = x + w / 2;
    const cy = y + h * 0.52;
    const rx = w * 0.25;
    const ry = h * 0.28;

    // Sculpted mint-cream orbital ring
    ctx.save();
    ctx.strokeStyle = '#C8DFD0';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, -0.14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#3FA87F';
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 16]);
    ctx.stroke();
    ctx.restore();

    // Central emerald stock hub
    ctx.fillStyle = '#1B7D56';
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3FA87F';
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.fill();

    // 4 warm matte-clay orbital nodes
    const nodes = [
      { a: -0.35, fill: '#E88263', lip: '#BE5D42' },
      { a: 1.25, fill: '#F3B796', lip: '#C88966' },
      { a: 2.8, fill: '#F4C864', lip: '#C6972C' },
      { a: 4.35, fill: '#F28C4B', lip: '#C25F21' }
    ];
    nodes.forEach((n) => {
      const nx = cx + Math.cos(n.a) * rx;
      const ny = cy + Math.sin(n.a) * ry;
      ctx.fillStyle = n.lip;
      ctx.beginPath();
      ctx.roundRect(nx - 26, ny - 20, 52, 48, 16);
      ctx.fill();
      ctx.fillStyle = n.fill;
      ctx.beginPath();
      ctx.roundRect(nx - 26, ny - 26, 52, 46, 16);
      ctx.fill();
    });
  }

  function renderShareCardCanvas(usePhoto) {
    const canvas = document.createElement('canvas');
    const W = 1200;
    const H = 820;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx || !activeSession) return null;

    const isSys = activeSession.module === 'systems-thinking';
    const isSO = activeSession.module === 'second-order';
    const isFP2 = activeSession.module === 'first-principles-part-2';
    const total = isSys ? SYS_SESSIONS.length : isSO ? SO_SESSIONS.length : isFP2 ? FP2_SESSIONS.length : FP_SESSIONS.length;

    ctx.fillStyle = '#FFF8F0';
    ctx.fillRect(0, 0, W, H);

    const pad = 48;
    const cardW = W - pad * 2;
    const cardH = H - pad * 2;
    ctx.save();
    ctx.shadowColor = 'rgba(92, 58, 26, 0.14)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(pad, pad, cardW, cardH, 40);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, cardW, cardH, 40);
    ctx.clip();

    const artH = 385;
    const img = els.shareCardImg;
    if (usePhoto && img && img.complete && img.naturalWidth > 0) {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = cardW / artH;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / boxRatio;
        sy = (img.naturalHeight - sh) * 0.54;
      }
      ctx.drawImage(img, sx, sy, sw, sh, pad, pad, cardW, artH);
    } else if (isSys) {
      drawSystemsLoopArt(ctx, pad, pad, cardW, artH);
    } else if (isSO) {
      drawSecondOrderDominoArt(ctx, pad, pad, cardW, artH);
    } else {
      drawFallbackClayArt(ctx, pad, pad, cardW, artH);
    }

    const pillText = `${isSys ? 'Systems Thinking' : isSO ? 'Second-Order' : isFP2 ? 'First Principles II' : 'First Principles'} · ${activeSession.step} of ${total}`;
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, sans-serif';
    const pillW = ctx.measureText(pillText).width + 44;
    ctx.fillStyle = 'rgba(255, 248, 240, 0.94)';
    ctx.beginPath();
    ctx.roundRect(pad + 32, pad + 30, pillW, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#156645';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, pad + 54, pad + 55);

    ctx.fillStyle = '#221F1C';
    ctx.font = '800 38px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, sans-serif';
    ctx.textBaseline = 'top';
    const lines = wrapCanvasLines(ctx, `“${activeSession.takeaway}”`, cardW - 96);
    let textY = pad + artH + 46;
    lines.slice(0, 4).forEach((line) => {
      ctx.fillText(line, pad + 48, textY);
      textY += 52;
    });

    const footerY = pad + cardH - 76;
    ctx.strokeStyle = 'rgba(94, 67, 42, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad + 48, footerY - 16);
    ctx.lineTo(pad + cardW - 48, footerY - 16);
    ctx.stroke();

    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, sans-serif';
    ctx.fillStyle = '#594E44';
    ctx.fillText(`${activeSession.domain} · ${activeSession.scenario}`, pad + 48, footerY + 10);

    const brandLabel = 'Ground Truth';
    const brandW = ctx.measureText(brandLabel).width;
    ctx.fillStyle = '#9A3F0E';
    ctx.fillText(brandLabel, pad + cardW - 48 - brandW, footerY + 10);

    ctx.restore();
    return canvas;
  }

  function downloadSharePng() {
    if (!activeSession) return;
    sfx.lock();

    let dataUrl = null;
    try {
      const c1 = renderShareCardCanvas(true);
      if (c1) dataUrl = c1.toDataURL('image/png');
    } catch (_securityErr) {
      const c2 = renderShareCardCanvas(false);
      if (c2) dataUrl = c2.toDataURL('image/png');
    }

    if (!dataUrl) {
      els.savePngLabel.textContent = 'Could not export';
      return;
    }

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `ground-truth-${activeSession.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    els.savePngLabel.textContent = 'Saved PNG';
    window.setTimeout(() => {
      els.savePngLabel.textContent = 'Save PNG card';
    }, 2200);
  }

  // =========================================================================
  // Apply to My Life (First Principles) — 3-Step Visual Card-Stack Modal
  // =========================================================================

  let applyMode = 'work';
  let applyStep = 1;
  let applyFpGates = new Set();

  function updateApplyFpGateHint() {
    const count = applyFpGates.size;
    if (count === 0) {
      els.applyFpGateHint.classList.remove('is-worthy');
      els.applyFpGateHint.textContent =
        'None checked? Copy what works for small everyday tasks (like boiling an egg) and save your energy.';
    } else {
      els.applyFpGateHint.classList.add('is-worthy');
      els.applyFpGateHint.textContent =
        `${count} ${count === 1 ? 'gate' : 'gates'} checked—worth peeling down to First Principles.`;
    }
  }

  function renderApplyFiveQuestions() {
    els.applyFiveQPills.innerHTML = '';
    els.applyFiveQPrompt.textContent =
      'Tap any question to stress-test your biggest assumption above.';

    FIVE_BREAK_QUESTIONS.forEach((q) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'five-q-pill';
      btn.textContent = q.short;
      btn.addEventListener('click', () => {
        sfx.click();
        els.applyFiveQPills.querySelectorAll('.five-q-pill').forEach((p) => p.classList.remove('is-active'));
        btn.classList.add('is-active');
        els.applyFiveQPrompt.textContent = q.prompt;
      });
      els.applyFiveQPills.appendChild(btn);
    });
  }

  function syncApplyRuleBanner(bannerEl, eyebrowEl, quoteEl, prefillRule) {
    if (!bannerEl) return;
    if (prefillRule) {
      bannerEl.hidden = false;
      eyebrowEl.textContent = `Using Field Guide Rule #${prefillRule.num} · ${prefillRule.title}`;
      quoteEl.textContent = prefillRule.rule;
    } else {
      bannerEl.hidden = true;
      eyebrowEl.textContent = '';
      quoteEl.textContent = '';
    }
  }

  function openApplyModal(mode, triggerEl, prefillRule = null) {
    if (state.activeTopic === 'systems-thinking') {
      openApplySysModal(mode, triggerEl, prefillRule);
      return;
    }
    if (state.activeTopic === 'second-order') {
      openApplySoModal(mode, triggerEl, prefillRule);
      return;
    }
    if (isFpPart2Active()) {
      openApplyFp2Modal(mode, triggerEl, prefillRule);
      return;
    }

    applyMode = mode === 'personal' ? 'personal' : 'work';
    applyStep = 1;
    applyFpGates = new Set();
    lastTriggerEl = triggerEl || document.activeElement;
    sfx.click();

    syncApplyRuleBanner(els.applyRuleBanner, els.applyRuleEyebrow, els.applyRuleQuote, prefillRule);

    els.applyModeChip.textContent = applyMode === 'personal' ? 'Personal' : 'Work';
    els.applyModeChip.classList.toggle('is-personal', applyMode === 'personal');

    els.applyProblemInput.value = '';
    els.applyHabit1.value = '';
    els.applyHabit2.value = '';
    els.applyFactInput.value = '';
    els.applyMoveInput.value = '';
    els.applyTestInput.value = '';
    els.miniBlock1.textContent = 'Rule 1 ready to peel';
    els.miniBlock2.textContent = 'Rule 2 ready to peel';
    els.miniBlock1.classList.remove('is-filled');
    els.miniBlock2.classList.remove('is-filled');

    els.applyError1.hidden = true;
    els.applyError2.hidden = true;
    els.applyError3.hidden = true;

    els.applyFpGates.querySelectorAll('.gate-pill').forEach((btn) => {
      btn.setAttribute('aria-pressed', 'false');
    });
    updateApplyFpGateHint();
    renderApplyFiveQuestions();

    els.applyStarters.innerHTML = '';
    APPLY_STARTERS[applyMode].forEach((starter) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'starter-chip';
      btn.textContent = starter;
      btn.addEventListener('click', () => {
        sfx.click();
        els.applyProblemInput.value = starter;
        els.applyError1.hidden = true;
        els.applyStarters.querySelectorAll('.starter-chip').forEach((c) => c.classList.remove('is-picked'));
        btn.classList.add('is-picked');
      });
      els.applyStarters.appendChild(btn);
    });

    renderApplyStep();
    els.applyModal.hidden = false;
    document.body.classList.add('modal-open');
    els.applyProblemInput.focus();
  }

  function closeApplyModal() {
    els.applyModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function renderApplyStep() {
    els.applyStep1.hidden = applyStep !== 1;
    els.applyStep2.hidden = applyStep !== 2;
    els.applyStep3.hidden = applyStep !== 3;

    const dots = Array.from(els.applyStepDots.querySelectorAll('.step-dot'));
    dots.forEach((dot, idx) => {
      const n = idx + 1;
      dot.classList.toggle('is-current', n === applyStep);
      dot.classList.toggle('is-done', n < applyStep);
    });
  }

  function saveUserPeel() {
    const problem = els.applyProblemInput.value.trim();
    const habit1 = els.applyHabit1.value.trim();
    const habit2 = els.applyHabit2.value.trim();
    const fact = els.applyFactInput.value.trim();
    const move = els.applyMoveInput.value.trim();
    const test = els.applyTestInput.value.trim();

    if (!fact || !move) {
      els.applyError3.hidden = false;
      sfx.wobble();
      return;
    }

    const entry = {
      id: `peel-${Date.now()}`,
      mode: applyMode,
      problem,
      gates: Array.from(applyFpGates),
      habits: [habit1, habit2].filter(Boolean),
      fact,
      move,
      test,
      createdAt: new Date().toISOString()
    };

    state.savedPeels.unshift(entry);
    if (state.savedPeels.length > 8) state.savedPeels = state.savedPeels.slice(0, 8);
    saveState();
    renderSavedItems();

    sfx.celebrate();
    closeApplyModal();
  }

  // =========================================================================
  // Apply to Your Decision (Second-Order Thinking) — 3-Step Chain + 10-10-10
  // =========================================================================

  let applySoMode = 'work';
  let applySoStep = 1;
  let applySoValences = { 1: '+', 2: '-', 3: '-' };
  let applySoGates = new Set();

  function openApplySoModal(mode, triggerEl, prefillRule = null) {
    applySoMode = mode === 'personal' ? 'personal' : 'work';
    applySoStep = 1;
    applySoValences = { 1: '+', 2: '-', 3: '-' };
    applySoGates = new Set();
    lastTriggerEl = triggerEl || document.activeElement;
    sfx.click();

    syncApplyRuleBanner(els.applySoRuleBanner, els.applySoRuleEyebrow, els.applySoRuleQuote, prefillRule);

    els.applySoModeChip.textContent = applySoMode === 'personal' ? 'Personal' : 'Work';
    els.applySoModeChip.classList.toggle('is-personal', applySoMode === 'personal');

    els.applySoDecision.value = '';
    els.applySoRow1.value = '';
    els.applySoRow2.value = '';
    els.applySoRow3.value = '';
    els.applySo10m.value = '';
    els.applySo10mo.value = '';
    els.applySo10y.value = '';
    els.applySoMove.value = '';

    els.applySoError1.hidden = true;
    els.applySoError2.hidden = true;
    els.applySoError3.hidden = true;

    // Reset gate pills
    els.applySoGates.querySelectorAll('.gate-pill').forEach((btn) => {
      btn.setAttribute('aria-pressed', 'false');
    });
    updateApplySoGateHint();

    // Reset valence buttons
    els.applySoModal.querySelectorAll('.valence-toggle').forEach((group) => {
      const rowNum = Number(group.dataset.row);
      const targetVal = applySoValences[rowNum];
      group.querySelectorAll('.val-btn').forEach((btn) => {
        const active = btn.dataset.val === targetVal;
        btn.classList.toggle('is-selected', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    });
    updateApplySoBottomPreview();

    // Populate starters
    els.applySoStarters.innerHTML = '';
    APPLY_SO_STARTERS[applySoMode].forEach((starter) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'starter-chip';
      btn.textContent = starter;
      btn.addEventListener('click', () => {
        sfx.click();
        els.applySoDecision.value = starter;
        els.applySoError1.hidden = true;
        els.applySoStarters.querySelectorAll('.starter-chip').forEach((c) => c.classList.remove('is-picked'));
        btn.classList.add('is-picked');
      });
      els.applySoStarters.appendChild(btn);
    });

    renderApplySoStep();
    els.applySoModal.hidden = false;
    document.body.classList.add('modal-open');
    els.applySoDecision.focus();
  }

  function closeApplySoModal() {
    els.applySoModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function renderApplySoStep() {
    els.applySoStep1.hidden = applySoStep !== 1;
    els.applySoStep2.hidden = applySoStep !== 2;
    els.applySoStep3.hidden = applySoStep !== 3;

    const dots = Array.from(els.applySoStepDots.querySelectorAll('.step-dot'));
    dots.forEach((dot, idx) => {
      const n = idx + 1;
      dot.classList.toggle('is-current', n === applySoStep);
      dot.classList.toggle('is-done', n < applySoStep);
    });
  }

  function updateApplySoGateHint() {
    const count = applySoGates.size;
    if (count === 0) {
      els.applySoGateHint.classList.remove('is-worthy');
      els.applySoGateHint.textContent =
        "None checked? Small everyday choices don't need deep mapping—decide quickly and save your energy.";
    } else {
      els.applySoGateHint.classList.add('is-worthy');
      els.applySoGateHint.textContent =
        `${count} ${count === 1 ? 'gate' : 'gates'} checked—worth mapping 3 rows forward.`;
    }
  }

  function updateApplySoBottomPreview() {
    const row3 = els.applySoRow3.value.trim();
    const val3 = applySoValences[3];
    const isMinus = val3 === '-';
    els.applySoBottomPreview.classList.toggle('is-warning', isMinus);
    if (!row3) {
      els.applySoBottomText.textContent =
        'Add Row 3 above to read your real long-term outcome first.';
    } else {
      els.applySoBottomText.textContent = `${isMinus ? 'Hidden cost (-)' : 'Compounding win (+)'}: ${row3}`;
    }
  }

  function saveUserChain() {
    const decision = els.applySoDecision.value.trim();
    const row1 = els.applySoRow1.value.trim();
    const row2 = els.applySoRow2.value.trim();
    const row3 = els.applySoRow3.value.trim();
    const h10m = els.applySo10m.value.trim();
    const h10mo = els.applySo10mo.value.trim();
    const h10y = els.applySo10y.value.trim();
    const move = els.applySoMove.value.trim();

    if (!move) {
      els.applySoError3.hidden = false;
      sfx.wobble();
      return;
    }

    const entry = {
      id: `chain-${Date.now()}`,
      mode: applySoMode,
      decision,
      gates: Array.from(applySoGates),
      row1,
      val1: applySoValences[1],
      row2,
      val2: applySoValences[2],
      row3,
      val3: applySoValences[3],
      h10m,
      h10mo,
      h10y,
      move,
      createdAt: new Date().toISOString()
    };

    state.savedChains.unshift(entry);
    if (state.savedChains.length > 8) state.savedChains = state.savedChains.slice(0, 8);
    saveState();
    renderSavedItems();

    sfx.celebrate();
    closeApplySoModal();
  }

  // =========================================================================
  // Apply to Your Own System (Systems Thinking) — 3-Step Workbench Modal
  // =========================================================================

  let applySysMode = 'work';
  let applySysStep = 1;
  let applySysLevel = 'Rules';

  function openApplySysModal(mode, triggerEl, prefillRule = null) {
    applySysMode = mode === 'personal' ? 'personal' : 'work';
    applySysStep = 1;
    applySysLevel = 'Rules';
    lastTriggerEl = triggerEl || document.activeElement;
    sfx.click();

    syncApplyRuleBanner(els.applySysRuleBanner, els.applySysRuleEyebrow, els.applySysRuleQuote, prefillRule);

    els.applySysModeChip.textContent = applySysMode === 'personal' ? 'Personal' : 'Work';
    els.applySysModeChip.classList.toggle('is-personal', applySysMode === 'personal');

    els.applySysProblem.value = '';
    els.applySysStock.value = '';
    els.applySysInflow.value = '';
    els.applySysOutflow.value = '';
    els.applySysBottleneck.value = '';
    els.applySysMove.value = '';

    els.applySysError1.hidden = true;
    els.applySysError2.hidden = true;
    els.applySysError3.hidden = true;

    syncApplySysStairs();

    els.applySysStarters.innerHTML = '';
    APPLY_SYS_STARTERS[applySysMode].forEach((starter) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'starter-chip';
      btn.textContent = starter.label;
      btn.addEventListener('click', () => {
        sfx.click();
        els.applySysProblem.value = starter.label;
        els.applySysStock.value = starter.stock;
        els.applySysError1.hidden = true;
        els.applySysStarters.querySelectorAll('.starter-chip').forEach((c) => c.classList.remove('is-picked'));
        btn.classList.add('is-picked');
      });
      els.applySysStarters.appendChild(btn);
    });

    renderApplySysStep();
    els.applySysModal.hidden = false;
    document.body.classList.add('modal-open');
    els.applySysProblem.focus();
  }

  function closeApplySysModal() {
    els.applySysModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function renderApplySysStep() {
    els.applySysStep1.hidden = applySysStep !== 1;
    els.applySysStep2.hidden = applySysStep !== 2;
    els.applySysStep3.hidden = applySysStep !== 3;

    const dots = Array.from(els.applySysStepDots.querySelectorAll('.step-dot'));
    dots.forEach((dot, idx) => {
      const n = idx + 1;
      dot.classList.toggle('is-current', n === applySysStep);
      dot.classList.toggle('is-done', n < applySysStep);
    });
  }

  function syncApplySysStairs() {
    els.applySysStairs.querySelectorAll('.stair-btn').forEach((btn) => {
      const isActive = btn.dataset.level === applySysLevel;
      const isWeak = isActive && applySysLevel === 'Amounts';
      btn.classList.toggle('is-selected', isActive && !isWeak);
      btn.classList.toggle('is-weak-selected', isWeak);
      btn.setAttribute('aria-pressed', String(isActive));
    });
    els.applySysLevelHint.textContent = LEVERAGE_LEVEL_HINTS[applySysLevel] || '';
    els.applySysLevelHint.classList.toggle('is-worthy', applySysLevel !== 'Amounts');
  }

  function saveUserSystem() {
    const problem = els.applySysProblem.value.trim();
    const stock = els.applySysStock.value.trim();
    const inflow = els.applySysInflow.value.trim();
    const outflow = els.applySysOutflow.value.trim();
    const bottleneck = els.applySysBottleneck.value.trim();
    const move = els.applySysMove.value.trim();

    if (!move) {
      els.applySysError3.hidden = false;
      sfx.wobble();
      return;
    }

    const entry = {
      id: `sys-${Date.now()}`,
      mode: applySysMode,
      problem,
      stock,
      inflow,
      outflow,
      bottleneck,
      level: applySysLevel,
      move,
      createdAt: new Date().toISOString()
    };

    state.savedSystems.unshift(entry);
    if (state.savedSystems.length > 8) state.savedSystems = state.savedSystems.slice(0, 8);
    saveState();
    renderSavedItems();

    sfx.celebrate();
    closeApplySysModal();
  }

  // =========================================================================
  // Teaser Modals: Second-Order, Systems Thinking & Inversion Coming Soon
  // =========================================================================

  function openSystemsTeaserModal(triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    sfx.click();

    const soDone = state.completedSecondOrderIds.length;
    els.sysProgressNote.textContent = `${soDone} / ${SO_SESSIONS.length} Second-Order Thinking stones done`;
    els.systemsModal.hidden = false;
    document.body.classList.add('modal-open');
    els.unlockSysEarlyBtn.focus();
  }

  function closeSystemsTeaserModal() {
    els.systemsModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  // =========================================================================
  // First Principles Part 2: One-Page Breakdown Workbench Modal
  // =========================================================================

  let applyFp2Mode = 'work';
  let applyFp2Step = 1;
  let applyFp2Tags = { 1: 'F', 2: 'H', 3: 'G' };

  function syncFp2BeliefTags() {
    if (!els.applyFp2BeliefRows) return;
    els.applyFp2BeliefRows.querySelectorAll('.fp2-belief-row').forEach((row) => {
      const r = Number(row.dataset.row);
      const selected = applyFp2Tags[r] || 'G';
      row.querySelectorAll('.frhg-pill').forEach((pill) => {
        const active = pill.dataset.tag === selected;
        pill.classList.toggle('is-selected', active);
        pill.setAttribute('aria-pressed', String(active));
      });
    });
  }

  function openApplyFp2Modal(mode, triggerEl, prefillRule = null) {
    applyFp2Mode = mode === 'personal' ? 'personal' : 'work';
    applyFp2Step = 1;
    applyFp2Tags = { 1: 'F', 2: 'H', 3: 'G' };
    lastTriggerEl = triggerEl || document.activeElement;
    sfx.click();

    syncApplyRuleBanner(els.applyFp2RuleBanner, els.applyFp2RuleEyebrow, els.applyFp2RuleQuote, prefillRule);

    els.applyFp2ModeChip.textContent = applyFp2Mode === 'personal' ? 'Personal' : 'Work';
    els.applyFp2ModeChip.classList.toggle('is-personal', applyFp2Mode === 'personal');

    els.applyFp2Problem.value = '';
    els.applyFp2Goal.value = '';
    els.applyFp2B1.value = '';
    els.applyFp2B2.value = '';
    els.applyFp2B3.value = '';
    els.applyFp2StdCost.value = '';
    els.applyFp2MinCost.value = '';
    els.applyFp2Route.value = '';
    els.applyFp2StdRight.value = '';
    els.applyFp2Test.value = '';
    els.applyFp2Go.value = '';
    els.applyFp2Drop.value = '';

    els.applyFp2Error1.hidden = true;
    els.applyFp2Error2.hidden = true;
    els.applyFp2Error3.hidden = true;
    syncFp2BeliefTags();

    els.applyFp2Starters.innerHTML = '';
    APPLY_FP2_STARTERS[applyFp2Mode].forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'starter-chip';
      btn.textContent = s.label;
      btn.addEventListener('click', () => {
        sfx.click();
        els.applyFp2Problem.value = s.problem;
        els.applyFp2Goal.value = s.goal;
        els.applyFp2B1.value = s.b1;
        els.applyFp2B2.value = s.b2;
        els.applyFp2B3.value = s.b3;
        applyFp2Tags = { 1: s.t1, 2: s.t2, 3: s.t3 };
        syncFp2BeliefTags();
        els.applyFp2StdCost.value = s.stdCost;
        els.applyFp2MinCost.value = s.minCost;
        els.applyFp2Route.value = s.route;
        els.applyFp2StdRight.value = s.stdRight;
        els.applyFp2Test.value = s.test;
        els.applyFp2Go.value = s.goIf;
        els.applyFp2Drop.value = s.dropIf;
        els.applyFp2Error1.hidden = true;
        els.applyFp2Starters.querySelectorAll('.starter-chip').forEach((c) => c.classList.remove('is-picked'));
        btn.classList.add('is-picked');
      });
      els.applyFp2Starters.appendChild(btn);
    });

    renderApplyFp2Step();
    els.applyFp2Modal.hidden = false;
    document.body.classList.add('modal-open');
    els.applyFp2Problem.focus();
  }

  function closeApplyFp2Modal() {
    els.applyFp2Modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function renderApplyFp2Step() {
    els.applyFp2Step1.hidden = applyFp2Step !== 1;
    els.applyFp2Step2.hidden = applyFp2Step !== 2;
    els.applyFp2Step3.hidden = applyFp2Step !== 3;
    const dots = Array.from(els.applyFp2StepDots.querySelectorAll('.step-dot'));
    dots.forEach((dot, idx) => {
      const n = idx + 1;
      dot.classList.toggle('is-current', n === applyFp2Step);
      dot.classList.toggle('is-done', n < applyFp2Step);
    });
  }

  function saveUserBreakdown() {
    const problem = els.applyFp2Problem.value.trim();
    const goal = els.applyFp2Goal.value.trim();
    const beliefs = [
      { text: els.applyFp2B1.value.trim(), tag: applyFp2Tags[1] },
      { text: els.applyFp2B2.value.trim(), tag: applyFp2Tags[2] },
      { text: els.applyFp2B3.value.trim(), tag: applyFp2Tags[3] }
    ].filter((b) => b.text);
    const stdCost = els.applyFp2StdCost.value.trim();
    const minCost = els.applyFp2MinCost.value.trim();
    const move = els.applyFp2Route.value.trim();
    const stdRight = els.applyFp2StdRight.value.trim();
    const test = els.applyFp2Test.value.trim();
    const goIf = els.applyFp2Go.value.trim();
    const dropIf = els.applyFp2Drop.value.trim();

    if (!move || !test) {
      els.applyFp2Error3.hidden = false;
      sfx.wobble();
      return;
    }

    const entry = {
      id: `bd-${Date.now()}`,
      mode: applyFp2Mode,
      date: new Date().toISOString().slice(0, 10),
      problem,
      goal,
      beliefs,
      stdCost,
      minCost,
      move,
      stdRight,
      test,
      goIf,
      dropIf
    };

    state.savedBreakdowns.unshift(entry);
    if (state.savedBreakdowns.length > 8) state.savedBreakdowns = state.savedBreakdowns.slice(0, 8);
    saveState();
    renderSavedItems();

    sfx.celebrate();
    closeApplyFp2Modal();
  }

  function openFp2TeaserModal(triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    sfx.click();
    const fpDone = state.completedIds.length;
    els.fp2ProgressNote.textContent = `${fpDone} / ${FP_SESSIONS.length} Part 1 stones done`;
    els.fp2Modal.hidden = false;
    document.body.classList.add('modal-open');
    els.unlockFp2EarlyBtn.focus();
  }

  function closeFp2TeaserModal() {
    els.fp2Modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function openSecondOrderTeaserModal(triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    sfx.click();

    const fpDone = state.completedIds.length;
    els.soProgressNote.textContent = `${fpDone} / ${FP_SESSIONS.length} First Principles stones done`;
    els.secondOrderModal.hidden = false;
    document.body.classList.add('modal-open');
    els.unlockSoEarlyBtn.focus();
  }

  function closeSecondOrderTeaserModal() {
    els.secondOrderModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function openInversionModal(triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    sfx.click();

    const doneCount = state.completedSystemsIds.length;
    const remaining = SYS_SESSIONS.length - doneCount;

    if (remaining <= 0) {
      els.invStatusChip.textContent = 'Unlocked Preview';
      els.invProgressNote.textContent =
        'You completed all 5 Systems Thinking stones. Inversion sessions arrive in your next pack.';
      els.invCtaBtn.textContent = 'Back to Sunlit Studio';
    } else {
      els.invStatusChip.textContent = 'Up Next';
      els.invProgressNote.textContent =
        `Finish ${remaining} more Systems Thinking ${remaining === 1 ? 'stone' : 'stones'} to unlock Inversion.`;
      els.invCtaBtn.textContent = 'Continue Systems Thinking';
    }

    els.inversionModal.hidden = false;
    document.body.classList.add('modal-open');
    els.invCloseBtn.focus();
  }

  function closeInversionModal() {
    els.inversionModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================

  function toggleTopicPopover(forceState) {
    const isOpen = typeof forceState === 'boolean' ? forceState : els.topicPopover.hidden;
    els.topicPopover.hidden = !isOpen;
    els.topicBtn.setAttribute('aria-expanded', String(isOpen));
  }

  els.topicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleTopicPopover();
  });

  document.addEventListener('click', (e) => {
    if (!els.topicPopover.hidden && !els.topicPopover.contains(e.target) && !els.topicBtn.contains(e.target)) {
      toggleTopicPopover(false);
    }
  });

  els.topicFpRow.addEventListener('click', () => {
    toggleTopicPopover(false);
    switchTopic('first-principles');
  });

  els.topicSoRow.addEventListener('click', () => {
    toggleTopicPopover(false);
    if (isSecondOrderUnlocked()) {
      switchTopic('second-order');
    } else {
      openSecondOrderTeaserModal(els.topicBtn);
    }
  });

  els.topicSysRow.addEventListener('click', () => {
    toggleTopicPopover(false);
    if (isSystemsUnlocked()) {
      switchTopic('systems-thinking');
    } else {
      openSystemsTeaserModal(els.topicBtn);
    }
  });

  // Sound toggle buttons
  function handleToggleSound() {
    state.soundOn = !state.soundOn;
    saveState();
    syncSoundButtons();
    if (state.soundOn) sfx.pop();
  }
  els.globalSoundBtn.addEventListener('click', handleToggleSound);
  els.stageSoundBtn.addEventListener('click', handleToggleSound);

  // Start Today's Session button
  els.startTodayBtn.addEventListener('click', () => {
    const next = getNextUnfinishedSession();
    openSession(next.id, els.startTodayBtn);
  });

  // Winding Path Node & Card clicks
  els.pathNodes.addEventListener('click', (e) => {
    const target = e.target.closest('[data-session-id]');
    if (!target) return;
    openSession(target.dataset.sessionId, target);
  });

  // First Principles Part 1 / Part 2 segmented toggle
  if (els.fpPart1Tab) {
    els.fpPart1Tab.addEventListener('click', () => switchFpPart(1));
  }
  if (els.fpPart2Tab) {
    els.fpPart2Tab.addEventListener('click', () => switchFpPart(2));
  }

  // First Principles Part 2 Teaser Modal buttons
  if (els.fp2ModalCloseBtn) els.fp2ModalCloseBtn.addEventListener('click', closeFp2TeaserModal);
  if (els.fp2BackP1Btn) els.fp2BackP1Btn.addEventListener('click', closeFp2TeaserModal);
  if (els.fp2Modal) {
    els.fp2Modal.addEventListener('click', (e) => {
      if (e.target === els.fp2Modal) closeFp2TeaserModal();
    });
  }
  if (els.unlockFp2EarlyBtn) {
    els.unlockFp2EarlyBtn.addEventListener('click', () => {
      state.fp2UnlockedEarly = true;
      state.activeTopic = 'first-principles';
      state.activeFpPart = 2;
      activeGuideFilter = 'all';
      guideSearchQuery = '';
      guideExpanded = false;
      guideSpotlightRevealed = false;
      saveState();
      closeFp2TeaserModal();
      if (els.heroArtFrame) {
        els.heroArtFrame.setAttribute('data-scene-mode', 'first-principles-part-2');
      }
      sfx.celebrate();
      renderAll();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  }

  // Bottom Portal Stone click
  els.portalBtn.addEventListener('click', () => {
    if (state.activeTopic === 'first-principles' && !isFpPart2Active()) {
      if (isFp2Unlocked()) {
        switchFpPart(2, { playChime: true });
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      } else {
        openFp2TeaserModal(els.portalBtn);
      }
    } else if (state.activeTopic === 'first-principles' && isFpPart2Active()) {
      if (isSecondOrderUnlocked()) {
        switchTopic('second-order', { playChime: true });
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      } else {
        openSecondOrderTeaserModal(els.portalBtn);
      }
    } else if (state.activeTopic === 'second-order') {
      if (isSystemsUnlocked()) {
        switchTopic('systems-thinking', { playChime: true });
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      } else {
        openSystemsTeaserModal(els.portalBtn);
      }
    } else {
      openInversionModal(els.portalBtn);
    }
  });

  // Systems Thinking Teaser Modal buttons
  els.sysModalCloseBtn.addEventListener('click', closeSystemsTeaserModal);
  els.sysBackSoBtn.addEventListener('click', closeSystemsTeaserModal);
  els.systemsModal.addEventListener('click', (e) => {
    if (e.target === els.systemsModal) closeSystemsTeaserModal();
  });
  els.unlockSysEarlyBtn.addEventListener('click', () => {
    state.systemsUnlockedEarly = true;
    state.activeTopic = 'systems-thinking';
    activeGuideFilter = 'all';
    saveState();
    closeSystemsTeaserModal();
    if (els.heroArtFrame) {
      els.heroArtFrame.setAttribute('data-scene-mode', 'systems-thinking');
    }
    sfx.celebrate();
    renderAll();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });

  // Second-Order Teaser Modal buttons
  els.soModalCloseBtn.addEventListener('click', closeSecondOrderTeaserModal);
  els.soBackFpBtn.addEventListener('click', closeSecondOrderTeaserModal);
  els.secondOrderModal.addEventListener('click', (e) => {
    if (e.target === els.secondOrderModal) closeSecondOrderTeaserModal();
  });
  els.unlockSoEarlyBtn.addEventListener('click', () => {
    state.secondOrderUnlockedEarly = true;
    state.activeTopic = 'second-order';
    activeGuideFilter = 'all';
    saveState();
    closeSecondOrderTeaserModal();
    if (els.heroArtFrame) {
      els.heroArtFrame.setAttribute('data-scene-mode', 'second-order');
    }
    sfx.celebrate();
    renderAll();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });

  // Inversion Modal buttons
  els.invCloseBtn.addEventListener('click', closeInversionModal);
  els.invCtaBtn.addEventListener('click', () => {
    closeInversionModal();
    if (state.completedSystemsIds.length < SYS_SESSIONS.length) {
      openSession(getNextUnfinishedSession().id, els.startTodayBtn);
    }
  });
  els.inversionModal.addEventListener('click', (e) => {
    if (e.target === els.inversionModal) closeInversionModal();
  });

  // Session Stage controls
  els.sessionCloseBtn.addEventListener('click', closeSessionModal);
  els.sessionModal.addEventListener('click', (e) => {
    if (e.target === els.sessionModal) closeSessionModal();
  });
  els.btnPeelHabit.addEventListener('click', () => handleBlockDecision('habit'));
  els.btnKeepFact.addEventListener('click', () => handleBlockDecision('fact'));
  els.btnFpAskWhy.addEventListener('click', () => {
    if (!activeSession || !activeSession.whys) return;
    if (fpWhyStep < activeSession.whys.length) {
      fpWhyStep += 1;
      sfx.ripple(fpWhyStep - 1);
      renderFpWhys(activeSession.whys);
    }
  });
  if (els.btnFpTherefore) {
    els.btnFpTherefore.addEventListener('click', () => {
      if (!activeSession || !activeSession.whys) return;
      fpThereforeActive = !fpThereforeActive;
      sfx.lock();
      renderFpWhys(activeSession.whys);
    });
  }
  if (els.fp2ChainSlider) {
    els.fp2ChainSlider.addEventListener('input', () => {
      updateFp2ChainSlider(els.fp2ChainSlider.value);
    });
  }

  // First Principles Part 2 One-Page Breakdown Modal controls
  if (els.applyFp2CloseBtn) els.applyFp2CloseBtn.addEventListener('click', closeApplyFp2Modal);
  if (els.applyFp2Modal) {
    els.applyFp2Modal.addEventListener('click', (e) => {
      if (e.target === els.applyFp2Modal) closeApplyFp2Modal();
    });
  }
  if (els.applyFp2Next1) {
    els.applyFp2Next1.addEventListener('click', () => {
      if (!els.applyFp2Problem.value.trim() || !els.applyFp2Goal.value.trim()) {
        els.applyFp2Error1.hidden = false;
        sfx.wobble();
        return;
      }
      els.applyFp2Error1.hidden = true;
      sfx.click();
      applyFp2Step = 2;
      renderApplyFp2Step();
      els.applyFp2B1.focus();
    });
  }
  if (els.applyFp2Back2) {
    els.applyFp2Back2.addEventListener('click', () => {
      sfx.click();
      applyFp2Step = 1;
      renderApplyFp2Step();
    });
  }
  if (els.applyFp2Next2) {
    els.applyFp2Next2.addEventListener('click', () => {
      const filled = [els.applyFp2B1.value.trim(), els.applyFp2B2.value.trim(), els.applyFp2B3.value.trim()].filter(Boolean).length;
      if (filled < 2) {
        els.applyFp2Error2.hidden = false;
        sfx.wobble();
        return;
      }
      els.applyFp2Error2.hidden = true;
      sfx.click();
      applyFp2Step = 3;
      renderApplyFp2Step();
      els.applyFp2Route.focus();
    });
  }
  if (els.applyFp2Back3) {
    els.applyFp2Back3.addEventListener('click', () => {
      sfx.click();
      applyFp2Step = 2;
      renderApplyFp2Step();
    });
  }
  if (els.applyFp2BeliefRows) {
    els.applyFp2BeliefRows.addEventListener('click', (e) => {
      const pill = e.target.closest('.frhg-pill');
      if (!pill) return;
      const row = pill.closest('.fp2-belief-row');
      if (!row) return;
      applyFp2Tags[Number(row.dataset.row)] = pill.dataset.tag;
      sfx.click();
      syncFp2BeliefTags();
    });
  }
  if (els.applyFp2SaveBtn) {
    els.applyFp2SaveBtn.addEventListener('click', saveUserBreakdown);
  }
  els.btnReadBottomRow.addEventListener('click', handleBottomRowLensClick);
  els.btnZoomLeverage.addEventListener('click', handleZoomLeverageClick);
  els.copyShareBtn.addEventListener('click', copyShareTakeaway);
  els.savePngBtn.addEventListener('click', downloadSharePng);
  els.nextSessionBtn.addEventListener('click', () => {
    const nextId = els.nextSessionBtn.dataset.nextId;
    if (nextId) {
      openSession(nextId, els.startTodayBtn);
    } else {
      closeSessionModal();
    }
  });

  // Apply quick-start buttons
  document.querySelectorAll('[data-apply-mode]').forEach((btn) => {
    btn.addEventListener('click', () => openApplyModal(btn.dataset.applyMode, btn));
  });

  // First Principles Apply Modal
  els.applyCloseBtn.addEventListener('click', closeApplyModal);
  els.applyModal.addEventListener('click', (e) => {
    if (e.target === els.applyModal) closeApplyModal();
  });
  els.applyFpGates.addEventListener('click', (e) => {
    const btn = e.target.closest('.gate-pill');
    if (!btn) return;
    const gate = btn.dataset.gate;
    if (applyFpGates.has(gate)) {
      applyFpGates.delete(gate);
      btn.setAttribute('aria-pressed', 'false');
      sfx.click();
    } else {
      applyFpGates.add(gate);
      btn.setAttribute('aria-pressed', 'true');
      sfx.lock();
    }
    updateApplyFpGateHint();
  });
  els.applyNext1.addEventListener('click', () => {
    if (!els.applyProblemInput.value.trim()) {
      els.applyError1.hidden = false;
      sfx.wobble();
      return;
    }
    els.applyError1.hidden = true;
    sfx.pop();
    applyStep = 2;
    renderApplyStep();
    els.applyHabit1.focus();
  });
  els.applyBack2.addEventListener('click', () => {
    sfx.click();
    applyStep = 1;
    renderApplyStep();
  });
  els.applyHabit1.addEventListener('input', () => {
    const v = els.applyHabit1.value.trim();
    els.miniBlock1.textContent = v || 'Rule 1 ready to peel';
    els.miniBlock1.classList.toggle('is-filled', Boolean(v));
    if (v) els.applyError2.hidden = true;
  });
  els.applyHabit2.addEventListener('input', () => {
    const v = els.applyHabit2.value.trim();
    els.miniBlock2.textContent = v || 'Rule 2 ready to peel';
    els.miniBlock2.classList.toggle('is-filled', Boolean(v));
    if (v) els.applyError2.hidden = true;
  });
  els.applyNext2.addEventListener('click', () => {
    if (!els.applyHabit1.value.trim() && !els.applyHabit2.value.trim()) {
      els.applyError2.hidden = false;
      sfx.wobble();
      return;
    }
    els.applyError2.hidden = true;
    sfx.pop();
    applyStep = 3;
    renderApplyStep();
    els.applyFactInput.focus();
  });
  els.applyBack3.addEventListener('click', () => {
    sfx.click();
    applyStep = 2;
    renderApplyStep();
  });
  els.applySaveBtn.addEventListener('click', saveUserPeel);

  // Second-Order Apply Modal
  els.applySoCloseBtn.addEventListener('click', closeApplySoModal);
  els.applySoModal.addEventListener('click', (e) => {
    if (e.target === els.applySoModal) closeApplySoModal();
  });
  els.applySoGates.addEventListener('click', (e) => {
    const btn = e.target.closest('.gate-pill');
    if (!btn) return;
    const gate = btn.dataset.gate;
    if (applySoGates.has(gate)) {
      applySoGates.delete(gate);
      btn.setAttribute('aria-pressed', 'false');
      sfx.click();
    } else {
      applySoGates.add(gate);
      btn.setAttribute('aria-pressed', 'true');
      sfx.lock();
    }
    updateApplySoGateHint();
  });
  els.applySoNext1.addEventListener('click', () => {
    if (!els.applySoDecision.value.trim()) {
      els.applySoError1.hidden = false;
      sfx.wobble();
      return;
    }
    els.applySoError1.hidden = true;
    sfx.pop();
    applySoStep = 2;
    renderApplySoStep();
    els.applySoRow1.focus();
  });
  els.applySoBack2.addEventListener('click', () => {
    sfx.click();
    applySoStep = 1;
    renderApplySoStep();
  });
  els.applySoModal.querySelectorAll('.valence-toggle').forEach((group) => {
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('.val-btn');
      if (!btn) return;
      const rowNum = Number(group.dataset.row);
      applySoValences[rowNum] = btn.dataset.val;
      group.querySelectorAll('.val-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-pressed', String(active));
      });
      sfx.click();
      if (rowNum === 3) updateApplySoBottomPreview();
    });
  });
  els.applySoRow3.addEventListener('input', () => {
    updateApplySoBottomPreview();
    if (els.applySoRow3.value.trim()) els.applySoError2.hidden = true;
  });
  els.applySoRow1.addEventListener('input', () => {
    if (els.applySoRow1.value.trim()) els.applySoError2.hidden = true;
  });
  els.applySoNext2.addEventListener('click', () => {
    if (!els.applySoRow1.value.trim() || !els.applySoRow3.value.trim()) {
      els.applySoError2.hidden = false;
      sfx.wobble();
      return;
    }
    els.applySoError2.hidden = true;
    sfx.pop();
    applySoStep = 3;
    renderApplySoStep();
    els.applySo10m.focus();
  });
  els.applySoBack3.addEventListener('click', () => {
    sfx.click();
    applySoStep = 2;
    renderApplySoStep();
  });
  els.applySoSaveBtn.addEventListener('click', saveUserChain);

  // Systems Thinking Apply Modal
  els.applySysCloseBtn.addEventListener('click', closeApplySysModal);
  els.applySysModal.addEventListener('click', (e) => {
    if (e.target === els.applySysModal) closeApplySysModal();
  });
  els.applySysNext1.addEventListener('click', () => {
    if (!els.applySysProblem.value.trim() || !els.applySysStock.value.trim()) {
      els.applySysError1.hidden = false;
      sfx.wobble();
      return;
    }
    els.applySysError1.hidden = true;
    sfx.pop();
    applySysStep = 2;
    renderApplySysStep();
    els.applySysInflow.focus();
  });
  els.applySysBack2.addEventListener('click', () => {
    sfx.click();
    applySysStep = 1;
    renderApplySysStep();
  });
  els.applySysNext2.addEventListener('click', () => {
    if (!els.applySysOutflow.value.trim() || !els.applySysBottleneck.value.trim()) {
      els.applySysError2.hidden = false;
      sfx.wobble();
      return;
    }
    els.applySysError2.hidden = true;
    sfx.pop();
    applySysStep = 3;
    renderApplySysStep();
    els.applySysMove.focus();
  });
  els.applySysBack3.addEventListener('click', () => {
    sfx.click();
    applySysStep = 2;
    renderApplySysStep();
  });
  els.applySysStairs.addEventListener('click', (e) => {
    const btn = e.target.closest('.stair-btn');
    if (!btn) return;
    applySysLevel = btn.dataset.level;
    if (applySysLevel === 'Amounts') sfx.wobble();
    else sfx.lock();
    syncApplySysStairs();
  });
  els.applySysSaveBtn.addEventListener('click', saveUserSystem);

  // Interactive Pocket Field Guide controls (Spotlight, Filters, Search, Flip All, Show More)
  if (els.spotlightShuffleBtn) {
    els.spotlightShuffleBtn.addEventListener('click', shuffleSpotlightRule);
  }
  if (els.spotlightRevealBtn) {
    els.spotlightRevealBtn.addEventListener('click', () => {
      sfx.lock();
      guideSpotlightRevealed = true;
      renderGuideSpotlight(getActiveGuideBundle());
    });
  }
  if (els.spotlightSaveBtn) {
    els.spotlightSaveBtn.addEventListener('click', () => {
      const bundle = getActiveGuideBundle();
      const item = getSpotlightRule(bundle);
      toggleRuleSaved(makeRuleKey(bundle.topic, item.num));
    });
  }
  if (els.spotlightUsedBtn) {
    els.spotlightUsedBtn.addEventListener('click', () => {
      const bundle = getActiveGuideBundle();
      const item = getSpotlightRule(bundle);
      toggleRuleUsed(makeRuleKey(bundle.topic, item.num));
    });
  }
  if (els.spotlightApplyBtn) {
    els.spotlightApplyBtn.addEventListener('click', () => {
      const bundle = getActiveGuideBundle();
      const item = getSpotlightRule(bundle);
      openApplyModal('work', els.spotlightApplyBtn, item);
    });
  }
  if (els.spotlightShareBtn) {
    els.spotlightShareBtn.addEventListener('click', () => {
      const bundle = getActiveGuideBundle();
      const item = getSpotlightRule(bundle);
      shareRuleCard(item, bundle, els.spotlightShareBtn, els.spotlightShareLabel);
    });
  }

  els.guideFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-guide-filter]');
    if (!btn) return;
    sfx.click();
    activeGuideFilter = btn.dataset.guideFilter;
    renderFieldGuide();
  });

  if (els.guideSearchInput) {
    els.guideSearchInput.addEventListener('input', () => {
      guideSearchQuery = els.guideSearchInput.value;
      if (els.guideSearchClear) {
        els.guideSearchClear.hidden = guideSearchQuery.length === 0;
      }
      renderFieldGuide();
    });
  }

  if (els.guideSearchClear) {
    els.guideSearchClear.addEventListener('click', () => {
      sfx.click();
      guideSearchQuery = '';
      els.guideSearchInput.value = '';
      els.guideSearchClear.hidden = true;
      renderFieldGuide();
      els.guideSearchInput.focus();
    });
  }

  if (els.guideFlipAllBtn) {
    els.guideFlipAllBtn.addEventListener('click', () => {
      const bundle = getActiveGuideBundle();
      const cards = Array.from(els.guideGrid.querySelectorAll('.rule-card'));
      if (cards.length === 0) return;
      const allFlipped = cards.every((c) => c.classList.contains('is-flipped'));
      sfx.click();
      cards.forEach((c) => {
        const key = c.dataset.ruleKey;
        if (!key) return;
        if (allFlipped) flippedRuleKeys.delete(key);
        else flippedRuleKeys.add(key);
      });
      renderFieldGuide();
    });
  }

  if (els.guideMoreBtn) {
    els.guideMoreBtn.addEventListener('click', () => {
      sfx.click();
      guideExpanded = !guideExpanded;
      renderFieldGuide();
    });
  }

  if (els.guideEmptyAction) {
    els.guideEmptyAction.addEventListener('click', () => {
      sfx.click();
      activeGuideFilter = 'all';
      guideSearchQuery = '';
      if (els.guideSearchInput) els.guideSearchInput.value = '';
      if (els.guideSearchClear) els.guideSearchClear.hidden = true;
      renderFieldGuide();
    });
  }

  // Global Escape key closes any open modal/popover
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!els.topicPopover.hidden) {
        toggleTopicPopover(false);
        els.topicBtn.focus();
      } else if (!els.sessionModal.hidden) {
        closeSessionModal();
      } else if (!els.applyModal.hidden) {
        closeApplyModal();
      } else if (els.applyFp2Modal && !els.applyFp2Modal.hidden) {
        closeApplyFp2Modal();
      } else if (els.fp2Modal && !els.fp2Modal.hidden) {
        closeFp2TeaserModal();
      } else if (!els.applySoModal.hidden) {
        closeApplySoModal();
      } else if (!els.applySysModal.hidden) {
        closeApplySysModal();
      } else if (!els.secondOrderModal.hidden) {
        closeSecondOrderTeaserModal();
      } else if (!els.systemsModal.hidden) {
        closeSystemsTeaserModal();
      } else if (!els.inversionModal.hidden) {
        closeInversionModal();
      }
    }
  });

  // Keep SVG S-curve synced on resize
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) cancelAnimationFrame(resizeTimer);
    resizeTimer = requestAnimationFrame(drawWindingCurve);
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => drawWindingCurve());
    ro.observe(els.windingStage);
  }

  // =========================================================================
  // Initial Boot
  // =========================================================================

  renderAll();
})();
