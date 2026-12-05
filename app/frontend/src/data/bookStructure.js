export const BOOK_SECTIONS = [
  {
    id: 'sec1',
    title: 'Section I: How to Turn Depression and Anxiety into Joy',
    chapters: [
      {
        id: 'ch1',
        num: 1,
        title: 'Chapter 1: How Are You Feeling?',
        pages: 'pp. 11–17',
        summary: 'Establish your baseline across Depression, Anxiety, Anger, Relationship Satisfaction, Temptations, Happiness, and Willingness.',
        exercises: [
          {
            id: 'ch1_assessment',
            title: 'Complete Baseline Assessment (Parts 1–5)',
            engine: 'assessment',
            pages: 'pp. 11–17',
            config: {
              phase: 'baseline',
              scales: ['depression', 'anxiety', 'anger', 'relationship', 'temptations', 'happiness', 'willingness'],
            },
          },
        ],
      },
      {
        id: 'ch2',
        num: 2,
        title: 'Chapter 2: Feeling Great in 15 Minutes—The CliffsNotes Version',
        pages: 'pp. 18–20',
        summary: "Walk through Maria's Daily Mood Journals to see how TEAM-CBT works in practice.",
        exercises: [
          {
            id: 'ch2_maria_journal',
            title: "Maria's Daily Mood Journals (Interactive Case Study)",
            engine: 'daily_mood_journal',
            pages: 'pp. 18–20',
            config: { presetKey: 'maria_ch2', description: 'Explore Maria’s emotions, % Goals, % After, distortions, and positive thought—or edit/practice with it.' },
          },
        ],
      },
      {
        id: 'ch3',
        num: 3,
        title: 'Chapter 3: Why Do We Get Stuck & How Can We Get Unstuck?',
        pages: 'pp. 21–29',
        summary: 'Understand Outcome & Process Resistance using the Magic Button, Magical Thinking Quiz, and Resistance Table.',
        exercises: [
          {
            id: 'ch3_magic_button',
            title: 'Will Biyu & Fran Press the Magic Button?',
            engine: 'reflection',
            pages: 'pp. 22–25',
            config: {
              referenceTable: 'resistance',
              questions: [
                { id: 'biyu_choice', type: 'radio', label: 'Will Biyu press the magic button?', options: ["Yes, I think she'll press the magic button.", "No, I don't think she'll want to press it.", "I'm not sure."] },
                { id: 'biyu_why', type: 'textarea', label: 'Why might Biyu want or not want to press the magic button?' },
                { id: 'biyu_positives', type: 'textarea', label: 'What positive or awesome things might Biyu’s depression and anxiety be saying about her?' },
                { id: 'fran_choice', type: 'radio', label: 'Will Fran press the magic button?', options: ["Yes, I think she'll press the magic button.", "No, I don't think she'll want to press it.", "I'm not sure."] },
                { id: 'fran_why', type: 'textarea', label: 'Why might Fran want or not want to press the magic button?' },
              ],
            },
          },
          {
            id: 'ch3_magical_thinking',
            title: 'Magical Thinking Quiz (with Revealable Answers)',
            engine: 'magical_thinking',
            pages: 'pp. 26, 29',
            config: {},
          },
          {
            id: 'ch3_pedro_resistance',
            title: "Pedro's Resistance & Describing Resistance Table",
            engine: 'reflection',
            pages: 'pp. 27–28',
            config: {
              questions: [
                { id: 'pedro_exposure', type: 'textarea', label: 'What will Pedro have to do (that he probably won’t want to do) to defeat his fears and recover from OCD?' },
                { id: 'pedro_reaction', type: 'textarea', label: 'Do you think Pedro wanted to do this type of exposure? What do you think he said?' },
              ],
              tablePrompt: {
                title: 'Describing Resistance (p. 28)',
                columns: ['Target', 'Why Do We Resist Change?', 'What Will You Have to Do if You Want to Change?'],
                rows: ['Depression', 'Anxiety', 'Relationship Problems', 'Habits and Addictions'],
              },
            },
          },
        ],
      },
      {
        id: 'ch4',
        num: 4,
        title: "Chapter 4: Karen's Story: “I'm a Bad Mom.”",
        pages: 'pp. 30–44',
        summary: 'Diagnose causes of negative feelings, spot cognitive distortions, and practice Positive Reframing with Karen.',
        exercises: [
          {
            id: 'ch4_causes_quiz',
            title: 'What Causes Negative Feelings? & Karen’s Story Prompts',
            engine: 'reflection',
            pages: 'pp. 31, 33, 39, 41, 43',
            config: {
              questions: [
                { id: 'karen_why_bad', type: 'textarea', label: 'Why was Karen feeling so bad? What was causing her negative feelings? (p. 31)' },
                { id: 'causes_check', type: 'checkboxes', label: 'What Causes Negative Feelings? (Check all that apply, p. 33)', options: ['1. A chemical imbalance in the brain', '2. A bad childhood', '3. Repressed feelings and conflicts', '4. The circumstances in our lives', '5. Traumatic events', '6. Negative thoughts'] },
                { id: 'karen_dilemma', type: 'textarea', label: 'Solving Karen’s Dilemma: How will we resolve this dilemma? (p. 39)' },
                { id: 'karen_ft', type: 'textarea', label: 'Why is “I never should have let her go out and play...” an example of fortune telling? (p. 41)' },
                { id: 'karen_audience', type: 'radio', label: 'Should Karen ask the therapists in the audience if they’re judging her? (p. 43)', options: ["1. Yes, it's a great idea.", "2. No, it's too risky.", '3. It will be a waste of time.', "4. I'm not sure."] },
              ],
              revealAnswer: 'In CBT, #6 Negative thoughts are the direct cause of negative feelings. Asking the audience is a powerful Survey/Experimental Technique that melted Karen’s Mind Reading!',
            },
          },
          {
            id: 'ch4_distortions_quiz',
            title: 'Cognitive Distortions Quiz (Karen)',
            engine: 'distortions_quiz',
            pages: 'pp. 34, 40',
            config: { promptThought: "Karen's thoughts: 'I'm a bad mom' / 'I never should have let her go out and play.'" },
          },
          {
            id: 'ch4_positive_reframing',
            title: "Karen's Positive Reframing Chart (Guilt)",
            engine: 'positive_reframing',
            pages: 'pp. 36–38',
            config: {
              initialRows: [{ thought: 'Guilt', advantages: '', values: '' }],
              bookAnswer: 'Karen’s guilt motivated her to do everything possible for her daughter for 9 years, shows intense love, responsibility, a moral compass, and high standards.',
            },
          },
        ],
      },
      {
        id: 'ch5',
        num: 5,
        title: "Chapter 5: Melanie's Story: “She'll Tell Others Who Will Judge Me!”",
        pages: 'pp. 45–62',
        summary: 'Explore Melanie’s resistance, Positive Reframing, the 32-spoke Recovery Circle, and the Cheat Sheet Matrix.',
        exercises: [
          {
            id: 'ch5_prompts',
            title: "Melanie's Hidden Awards, Resistance & Positive Thoughts",
            engine: 'reflection',
            pages: 'pp. 47, 51, 53, 54, 57',
            config: {
              questions: [
                { id: 'melanie_awards', type: 'textarea', label: 'Why did Melanie hide her numerous civic awards in her office closet? (p. 47)' },
                { id: 'melanie_resistance', type: 'textarea', label: 'Why might jumping in to “help” Melanie have fired up her resistance? (p. 51)' },
                { id: 'melanie_pt1', type: 'radio', label: 'Will “Other people will not judge me for having two broken marriages” help Melanie? (p. 53)', options: ['Yes, I think this positive thought will be helpful.', "No, I don't think this positive thought will be helpful.", "I'm not sure."] },
                { id: 'melanie_pt2', type: 'radio', label: 'Will “Lots of people have had broken marriages” (100% true) help her? (p. 53)', options: ['Yes, I think this positive thought will be helpful.', "No, I don't think this positive thought will be helpful.", "I'm not sure."] },
                { id: 'melanie_og', type: 'radio', label: 'Is “She’ll tell other people who will judge me” an overgeneralization? (p. 57)', options: ['Yes', 'No', "I'm not sure"] },
              ],
            },
          },
          {
            id: 'ch5_positive_reframing',
            title: "Melanie's Positive Reframing Chart",
            engine: 'positive_reframing',
            pages: 'pp. 48–49',
            config: {
              initialRows: [
                { thought: 'Sadness', advantages: '', values: '' },
                { thought: 'Guilt and shame', advantages: '', values: '' },
                { thought: 'Anxiety', advantages: '', values: '' },
                { thought: 'Feelings of inadequacy / defectiveness', advantages: '', values: '' },
                { thought: 'Anger', advantages: '', values: '' },
                { thought: 'Hopelessness', advantages: '', values: '' },
                { thought: "“I'm a failure.”", advantages: '', values: '' },
                { thought: '“People will think I deserve to be punished.”', advantages: '', values: '' },
              ],
            },
          },
          {
            id: 'ch5_cheat_sheet',
            title: 'Interactive Cheat Sheet Matrix (Distortions × 50 Techniques)',
            engine: 'cheat_sheet',
            pages: 'pp. 55–56',
            config: {},
          },
          {
            id: 'ch5_recovery_circle',
            title: "Melanie's Recovery Circle",
            engine: 'recovery_circle',
            pages: 'pp. 52, 54, 58–59',
            config: { defaultThought: "She'll tell other people who will judge me. (100%)" },
          },
        ],
      },
      {
        id: 'ch6',
        num: 6,
        title: 'Chapter 6: High-Speed Treatment—Is It Possible?',
        pages: 'pp. 63–64',
        summary: 'Compare your own session before/after results against TEAM-CBT clinical benchmarks (91% Depression, 88% Anxiety, 89% Anger reduction; 85% Happiness increase).',
        exercises: [
          {
            id: 'ch6_benchmarks',
            title: 'TEAM-CBT Benchmarks & Personal Delta View',
            engine: 'benchmarks',
            pages: 'pp. 63–64',
            config: {},
          },
        ],
      },
      {
        id: 'ch7',
        num: 7,
        title: "Chapter 7: Mark's Story: “I've Been a Failure as a Father.”",
        pages: 'pp. 65–73',
        summary: 'Examine “Yes-But” resistance, build a 15-item Positive Reframing List, and explore Mark’s Recovery Circle.',
        exercises: [
          {
            id: 'ch7_yes_but',
            title: 'Mark’s “Yes-But” & Positive Reframing List (1–15)',
            engine: 'reflection',
            pages: 'pp. 67–68',
            config: {
              questions: [
                { id: 'mark_yes_but', type: 'textarea', label: 'Why might Mark have “yes-butted” Dr. Burns and insisted he really was a failure? (p. 67)' },
                { id: 'mark_reframe_list', type: 'list', count: 15, label: 'Mark’s Positive Reframing List (up to 15 positives, p. 68)' },
              ],
            },
          },
          {
            id: 'ch7_distortions_quiz',
            title: 'Cognitive Distortions Quiz (Mark)',
            engine: 'distortions_quiz',
            pages: 'p. 70',
            config: { promptThought: "Mark's thought: 'There is something defective in my brain that prevents me from having a loving relationship with my son.'" },
          },
          {
            id: 'ch7_recovery_circle',
            title: "Mark's Recovery Circle",
            engine: 'recovery_circle',
            pages: 'p. 71',
            config: { defaultThought: 'There is something defective in my brain that prevents me from having a loving relationship with my son. (90%)' },
          },
        ],
      },
      {
        id: 'ch8',
        num: 8,
        title: "Chapter 8: Marilyn's Story: “I've Got Stage 4 Lung Cancer.”",
        pages: 'pp. 74–85',
        summary: 'Practice the Brief Mood Survey, Positive Feelings Survey (0–40), and Marilyn’s Positive Reframing Table.',
        exercises: [
          {
            id: 'ch8_brief_mood',
            title: 'Brief Mood Survey & Positive Feelings Survey (Before / After)',
            engine: 'assessment',
            pages: 'pp. 75–76',
            config: {
              phase: 'before_after',
              scales: ['depression', 'suicidal', 'anxiety', 'anger', 'positive_feelings'],
            },
          },
          {
            id: 'ch8_positive_reframing',
            title: "Marilyn's Positive Reframing Table",
            engine: 'positive_reframing',
            pages: 'pp. 79–81',
            config: {
              initialRows: [
                { thought: 'Sad, blue, depressed, down, unhappy', advantages: '', values: '' },
                { thought: 'Anxious, worried, panicky, nervous, frightened', advantages: '', values: '' },
                { thought: 'Guilty, remorseful, bad, ashamed', advantages: '', values: '' },
                { thought: 'Inferior, worthless, inadequate, defective, incompetent', advantages: '', values: '' },
                { thought: 'Lonely, unloved, unwanted, rejected, alone, abandoned', advantages: '', values: '' },
                { thought: 'Hopeless, discouraged, pessimistic, despairing', advantages: '', values: '' },
                { thought: 'Frustrated, stuck, thwarted, defeated', advantages: '', values: '' },
                { thought: 'Angry, mad, resentful, annoyed, irritated, upset, furious', advantages: '', values: '' },
              ],
            },
          },
          {
            id: 'ch8_distortions_quiz',
            title: 'Cognitive Distortions Quiz (Marilyn)',
            engine: 'distortions_quiz',
            pages: 'p. 82',
            config: { promptThought: "Marilyn's thought: 'I may be a burden on others.'" },
          },
        ],
      },
      {
        id: 'ch9',
        num: 9,
        title: "Chapter 9: Sara's Story: “I'm Afraid of Germs!”",
        pages: 'pp. 86–88',
        summary: 'List positives of Sara’s germ phobia and OCD rituals to melt resistance.',
        exercises: [
          {
            id: 'ch9_sara_reframe',
            title: "Sara's Positive Reframing List (1–10)",
            engine: 'reflection',
            pages: 'p. 88',
            config: {
              questions: [
                { id: 'sara_list', type: 'list', count: 10, prefill: ['My germ phobia and rituals protect me from getting sick—and that’s a very good thing!'], label: 'Sara’s Positive Reframing List (p. 88)' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch10',
        num: 10,
        title: 'Chapter 10: Your Daily MoJo (Daily Mood Journal)',
        pages: 'pp. 89–105',
        summary: 'Your core daily CBT tool: log an upsetting event, circle emotions, set % Goals, spot distortions, and crush negative thoughts.',
        exercises: [
          {
            id: 'ch10_daily_mood_journal',
            title: 'Your Daily Mood Journal (Blank & Reusable)',
            engine: 'daily_mood_journal',
            pages: 'pp. 90–91, 105',
            config: { description: 'Record any upsetting event, rate emotions (% Now, % Goal, % After), identify distortions, and craft 100% true positive thoughts.' },
          },
          {
            id: 'ch10_positive_reframing_tool',
            title: 'Your Positive Reframing Tool (with Reframing Map)',
            engine: 'positive_reframing',
            pages: 'pp. 96–104',
            config: {
              initialRows: [
                { thought: 'Guilt', advantages: '', values: '' },
                { thought: 'Hopelessness', advantages: '', values: '' },
                { thought: '', advantages: '', values: '' },
              ],
              allowAddRows: true,
            },
          },
          {
            id: 'ch10_ben_quiz',
            title: "Ben's Negative Thoughts Quiz",
            engine: 'reflection',
            pages: 'p. 95',
            config: {
              questions: [
                { id: 'ben_check', type: 'checkboxes', label: 'Why is “I feel worthless and hurt because Richard rejected me” NOT a suitable negative thought? (p. 95)', options: ["1. It's a description of a negative event.", "2. It's a description of negative feelings.", '3. It contains a Freudian slip.', '4. It contains a rhetorical question.'] },
              ],
              revealAnswer: 'Items #1 and #2: It describes a negative event (Richard rejected me) and negative feelings (worthless and hurt) rather than the underlying negative thought.',
            },
          },
        ],
      },
      {
        id: 'ch11',
        num: 11,
        title: 'Chapter 11: How to Change the Way You Feel: Part 2—The Great Escape',
        pages: 'pp. 106–109',
        summary: 'Master the Necessary & Sufficient Conditions for Emotional Change and build your personal 32-spoke Recovery Circle.',
        exercises: [
          {
            id: 'ch11_conditions',
            title: 'Necessary & Sufficient Conditions Worksheet',
            engine: 'reflection',
            pages: 'pp. 106–107',
            config: {
              tablePrompt: {
                title: 'Necessary & Sufficient Conditions for Emotional Distress and Change',
                columns: ['State', 'Necessary Condition', 'Sufficient Condition'],
                rows: ['Emotional Distress', 'Emotional Change'],
              },
              revealAnswer: 'Distress: Necessary = negative thought; Sufficient = you believe it. Change: Necessary = 100% true positive thought; Sufficient = it crushes your belief in the negative thought.',
            },
          },
          {
            id: 'ch11_recovery_circle',
            title: 'Your Personal Recovery Circle (32 Spokes)',
            engine: 'recovery_circle',
            pages: 'pp. 108–109',
            config: { defaultThought: 'Enter your central negative thought here...' },
          },
        ],
      },
    ],
  },
  {
    id: 'sec2',
    title: 'Section II: How to Crush Distorted Thoughts',
    chapters: [
      {
        id: 'ch12',
        num: 12,
        title: 'Chapter 12: All-or-Nothing Thinking',
        pages: 'pp. 111–113',
        summary: 'Spot black-and-white thinking in Saul’s story and rephrase your own thoughts in Shades of Gray.',
        exercises: [
          {
            id: 'ch12_aon',
            title: 'All-or-Nothing Thinking & Shades of Gray',
            engine: 'reflection',
            pages: 'pp. 111–113',
            config: {
              questions: [
                { id: 'saul_pos', type: 'textarea', label: 'Why was Saul’s thought when he recovered an example of positive all-or-nothing thinking? (p. 111)' },
                { id: 'saul_neg', type: 'textarea', label: 'Why was Saul’s thought when he relapsed an example of negative all-or-nothing thinking? (p. 111)' },
                { id: 'your_aon_thought', type: 'textarea', label: 'Record an all-or-nothing negative thought from your Daily Mood Journal (p. 112)' },
                { id: 'your_aon_why', type: 'textarea', label: 'Why doesn’t this all-or-nothing thought reflect reality? (p. 112)' },
                { id: 'your_shades_gray', type: 'textarea', label: 'Rephrase your thought in terms of Thinking in Shades of Gray (p. 113)' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch13',
        num: 13,
        title: 'Chapter 13: Overgeneralization',
        pages: 'pp. 114–118',
        summary: 'Challenge “always/never” thinking and “I’m defective” beliefs with Ariella’s exercise and your own thoughts.',
        exercises: [
          {
            id: 'ch13_og',
            title: 'Overgeneralization Worksheet',
            engine: 'reflection',
            pages: 'pp. 114–118',
            config: {
              questions: [
                { id: 'ariella_valid', type: 'textarea', label: 'Is Ariella’s thinking valid? Why is it an overgeneralization? (p. 114)' },
                { id: 'ariella_unlovable', type: 'textarea', label: 'Why is “I’m unlovable” a classic overgeneralization? (p. 114)' },
                { id: 'ariella_positives', type: 'list', count: 5, label: 'List at least 5 positives/core values of believing “I’m unlovable” (p. 115)' },
                { id: 'your_og_thought', type: 'textarea', label: 'Select an overgeneralization thought from your Daily Mood Journal (p. 117)' },
                { id: 'your_og_why', type: 'textarea', label: 'Explain why this thought is an overgeneralization (p. 118)' },
                { id: 'your_og_challenge', type: 'textarea', label: 'Challenge it with a 100% true positive thought (p. 118)' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch14',
        num: 14,
        title: 'Chapter 14: Mental Filtering and Discounting the Positive',
        pages: 'pp. 119–120',
        summary: 'Use the Double Standard Technique and counting positives to defeat mental filtering.',
        exercises: [
          {
            id: 'ch14_mf_dp',
            title: 'Mental Filtering & Discounting the Positive Worksheet',
            engine: 'reflection',
            pages: 'p. 120',
            config: {
              questions: [
                { id: 'mf_thought', type: 'textarea', label: 'Record a negative thought involving mental filtering or discounting the positive (p. 120)' },
                { id: 'mf_why', type: 'textarea', label: 'Explain why it is mental filtering or discounting the positive and why it might not be accurate' },
                { id: 'mf_challenge', type: 'textarea', label: 'Challenge it using Counting the Positives or the Double Standard Technique' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch15',
        num: 15,
        title: 'Chapter 15: Jumping to Conclusions—Mind Reading',
        pages: 'pp. 121–122',
        summary: 'Identify Mind Reading assumptions and challenge them with 100% true thoughts.',
        exercises: [
          {
            id: 'ch15_mr',
            title: 'Mind Reading Worksheet',
            engine: 'reflection',
            pages: 'pp. 121–122',
            config: {
              questions: [
                { id: 'mr_thought', type: 'textarea', label: 'Record a negative thought involving Mind Reading (p. 121)' },
                { id: 'mr_why', type: 'textarea', label: 'Explain why it is Mind Reading and why it might not be accurate (p. 122)' },
                { id: 'mr_challenge', type: 'textarea', label: 'Challenge it with a 100% true positive thought that reduces your belief (p. 122)' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch16',
        num: 16,
        title: 'Chapter 16: Fortune Telling: Part 1—Hopelessness',
        pages: 'pp. 123–128',
        summary: 'Use Cost-Benefit Analysis on hopelessness and challenge definitions of a “hopelessly depressed person.”',
        exercises: [
          {
            id: 'ch16_cba',
            title: 'Cost-Benefit Analysis: “I’m hopeless and will never recover”',
            engine: 'cost_benefit',
            pages: 'pp. 123–125',
            config: {
              subjectPrompt: "I'm hopeless and will never recover or improve.",
              leftTitle: 'Advantages',
              rightTitle: 'Disadvantages',
            },
          },
          {
            id: 'ch16_defining_hopeless',
            title: 'Defining a Hopelessly Depressed Person & Keisha’s Positives',
            engine: 'reflection',
            pages: 'pp. 126–128',
            config: {
              questions: [
                { id: 'def1', type: 'textarea', label: 'Problem with defining a hopeless person as someone whose depression will always stay > 60/100? (p. 126)' },
                { id: 'def2', type: 'textarea', label: 'Problem with defining a hopeless person as someone whose score cannot fall to 0? (p. 126)' },
                { id: 'def3', type: 'textarea', label: 'Problem with defining a hopeless person as someone who will eventually relapse? (p. 127)' },
                { id: 'keisha_pos', type: 'list', count: 5, label: 'List 5 positives of Keisha’s hopelessness (p. 128)' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch17',
        num: 17,
        title: 'Chapter 17: Fortune Telling: Part 2—Anxiety & Relationships',
        pages: 'pp. 129–142',
        summary: 'Spot the 23 Self-Defeating Beliefs, run the Downward Arrow Technique, and practice the 5-Step Relationship Journal with EAR.',
        exercises: [
          {
            id: 'ch17_anxiety_resistance',
            title: 'Anxiety Resistance, Annie’s OCD & Roberto’s Euphoria',
            engine: 'reflection',
            pages: 'pp. 129–130, 136–137',
            config: {
              questions: [
                { id: 'anx_outcome', type: 'textarea', label: 'What causes Outcome Resistance in Anxiety? (p. 129)' },
                { id: 'anx_process', type: 'textarea', label: 'What does Process Resistance in Anxiety have to do with? (p. 129)' },
                { id: 'annie_ocd', type: 'textarea', label: 'What type of exposure will be crucial for Annie’s OCD? (p. 130)' },
                { id: 'roberto_euphoria', type: 'textarea', label: 'Why did Roberto’s anxiety suddenly vanish into euphoria? (p. 136)' },
                { id: 'lillya_hidden', type: 'textarea', label: 'Hidden Emotion Technique: What might Lillya be sweeping under the rug? (p. 137)' },
              ],
            },
          },
          {
            id: 'ch17_downward_arrow',
            title: 'Downward Arrow & 23 Common Self-Defeating Beliefs',
            engine: 'downward_arrow',
            pages: 'pp. 131–133',
            config: {},
          },
          {
            id: 'ch17_roberto_reframe',
            title: "Overcoming Outcome & Process Resistance (Positive Reframing)",
            engine: 'positive_reframing',
            pages: 'pp. 134–135',
            config: {
              initialRows: [{ thought: 'Shyness and public speaking anxiety', advantages: '', values: '' }],
              allowAddRows: true,
            },
          },
          {
            id: 'ch17_relationship_journal',
            title: 'Relationship Journal (5-Step EAR Worksheet)',
            engine: 'relationship_journal',
            pages: 'pp. 138–142',
            config: {},
          },
        ],
      },
      {
        id: 'ch18',
        num: 18,
        title: 'Chapter 18: Magnification and Minimization',
        pages: 'pp. 143–148',
        summary: 'Reframe Keeshawn’s negative feelings, challenge magnification, and run a timed Cognitive Flooding Flowsheet.',
        exercises: [
          {
            id: 'ch18_keeshawn_reframe',
            title: "Positively Reframing Keeshawn's Negative Feelings",
            engine: 'positive_reframing',
            pages: 'pp. 144–145',
            config: {
              initialRows: ['Sad', 'Anxious', 'Ashamed', 'Defective', 'Lonely', 'Embarrassed', 'Hopeless', 'Frustrated', 'Angry'].map((f) => ({ thought: f, advantages: '', values: '' })),
            },
          },
          {
            id: 'ch18_mag_min',
            title: 'Magnification or Minimization Journal',
            engine: 'reflection',
            pages: 'pp. 146–147',
            config: {
              questions: [
                { id: 'mm_thought', type: 'textarea', label: 'Select a Magnification/Minimization thought from your Daily Mood Journal (p. 146)' },
                { id: 'mm_why', type: 'textarea', label: 'Explain why it is Magnification or Minimization (p. 146)' },
                { id: 'mm_challenge', type: 'textarea', label: 'Challenge it using Examine the Evidence or Acceptance Paradox (p. 147)' },
              ],
            },
          },
          {
            id: 'ch18_flooding',
            title: 'Flooding Flowsheet (with Live Timer & Anxiety Curve)',
            engine: 'flooding',
            pages: 'p. 148',
            config: {},
          },
        ],
      },
      {
        id: 'ch19',
        num: 19,
        title: 'Chapter 19: Emotional Reasoning',
        pages: 'pp. 149–150',
        summary: 'Test emotional reasoning against reality using the Examine the Evidence Chart.',
        exercises: [
          {
            id: 'ch19_evidence',
            title: 'Examine the Evidence Chart',
            engine: 'cost_benefit',
            pages: 'p. 150',
            config: {
              subjectPrompt: 'Enter your negative thought here...',
              leftTitle: 'Evidence That This Negative Thought Might Be True',
              rightTitle: 'Evidence That This Negative Thought Might Not Be True',
            },
          },
        ],
      },
      {
        id: 'ch20',
        num: 20,
        title: 'Chapter 20: Should Statements',
        pages: 'pp. 151–155',
        summary: 'Classify Self-, Other-, World-directed, and Hidden Shoulds, and practice Healthy Acceptance.',
        exercises: [
          {
            id: 'ch20_shoulds',
            title: "Julia's Should Statements & Your Shoulds",
            engine: 'reflection',
            pages: 'pp. 151, 154–155',
            config: {
              questions: [
                { id: 'julia_types', type: 'checkboxes', label: "What kinds of shoulds are in Julia's statements? (p. 151)", options: ['Self-directed', 'Other-directed', 'World-directed', 'Hidden shoulds'] },
                { id: 'your_should_neg', type: 'textarea', label: 'Record one of your negative thoughts and explain why it is a Should Statement (p. 154)' },
                { id: 'your_should_pos', type: 'textarea', label: 'Record your 100% true positive thought (p. 155)' },
              ],
            },
          },
          {
            id: 'ch20_julia_reframe',
            title: "Julia's Positive Reframing",
            engine: 'positive_reframing',
            pages: 'pp. 152–153',
            config: {
              initialRows: [
                { thought: '“A loving mother shouldn’t feel ashamed of her son.”', advantages: '', values: '' },
                { thought: '“Jacob shouldn’t give up so easily. He should try harder.”', advantages: '', values: '' },
                { thought: '“I shouldn’t feel frustrated with Jacob. I should be more patient with him.”', advantages: '', values: '' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch21',
        num: 21,
        title: 'Chapter 21: Labeling',
        pages: 'pp. 156–158',
        summary: 'Replace global self-labels with specific behaviors using the Worst, Best, Average tool.',
        exercises: [
          {
            id: 'ch21_labeling',
            title: 'Your Daily Mood Journal: Labeling',
            engine: 'reflection',
            pages: 'pp. 156–157',
            config: {
              questions: [
                { id: 'lab_neg', type: 'textarea', label: 'Write down a labeling thought from your Daily Mood Journal and explain why it involves labeling (p. 156)' },
                { id: 'lab_pos', type: 'textarea', label: 'Write a 100% true positive thought accepting specific limitations without a global label (p. 157)' },
              ],
            },
          },
          {
            id: 'ch21_wba',
            title: 'Worst, Best, Average Worksheet',
            engine: 'worst_best_avg',
            pages: 'p. 158',
            config: {},
          },
        ],
      },
      {
        id: 'ch22',
        num: 22,
        title: 'Chapter 22: Self-Blame and Other-Blame',
        pages: 'pp. 159–165',
        summary: 'Explore positives of blame, practice Reattribution, and weigh Blame Cost-Benefit Analysis.',
        exercises: [
          {
            id: 'ch22_blame_prompts',
            title: 'Positives of Blame & Nathaniel’s Reattribution',
            engine: 'reflection',
            pages: 'pp. 159, 162',
            config: {
              questions: [
                { id: 'pos_sb', type: 'list', count: 5, label: 'Positives of Self-Blame (p. 159)' },
                { id: 'pos_ob', type: 'list', count: 5, label: 'Positives of Other-Blame (p. 159)' },
                { id: 'nathaniel', type: 'list', count: 10, label: 'Nathaniel’s Reattribution: 10 reasons someone might not respond to flirting (p. 162)' },
              ],
            },
          },
          {
            id: 'ch22_megan',
            title: "Megan's Positive Thoughts Practice",
            engine: 'positive_reframing',
            pages: 'pp. 160–161',
            config: {
              col1Label: 'Negative Thought',
              col2Label: 'Positive Thought',
              col3Label: 'Notes / Belief %',
              initialRows: [
                { thought: '1. I should have treated Helga more effectively.', advantages: '', values: '' },
                { thought: '2. Her suicide attempt was my fault.', advantages: '', values: '' },
                { thought: "3. She shouldn't have been so resistant and rigid.", advantages: '', values: '' },
                { thought: '4. She should have worked harder and done her homework.', advantages: '', values: '' },
                { thought: "5. She shouldn't complain so much.", advantages: '', values: '' },
                { thought: '6. She should have told me she was feeling suicidal.', advantages: '', values: '' },
              ],
            },
          },
          {
            id: 'ch22_blame_cba',
            title: 'Blame Cost-Benefit Analysis',
            engine: 'cost_benefit',
            pages: 'pp. 163–165',
            config: {
              subjectPrompt: 'Blaming the Other Person',
              leftTitle: 'Advantages of Blaming the Other Person',
              rightTitle: 'Disadvantages of Blaming the Other Person',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'sec3',
    title: 'Section III: The Spiritual/Philosophical Dimension — The Four “Great Deaths”',
    chapters: [
      {
        id: 'ch23',
        num: 23,
        title: 'Chapter 23: Do You Have a Self? Do You Need One?',
        pages: 'pp. 167–168',
        summary: 'Examine the concept of “self-worth” and spot distortions in ego-based thinking.',
        exercises: [
          {
            id: 'ch23_distortions_quiz',
            title: 'Cognitive Distortions Quiz (Self & Worth)',
            engine: 'distortions_quiz',
            pages: 'p. 168',
            config: { promptThought: 'Identify distortions in beliefs about having a superior or defective “self.”' },
          },
        ],
      },
      {
        id: 'ch24',
        num: 24,
        title: 'Chapter 24: Are Some People More Worthwhile? Are You One of Them?',
        pages: 'pp. 169–173',
        summary: 'Test definitions of a “more worthwhile human” (success, sliding scale, helping others) and discover why they fail.',
        exercises: [
          {
            id: 'ch24_worth',
            title: 'Defining a More Worthwhile Human (6 Prompts)',
            engine: 'reflection',
            pages: 'pp. 169–173',
            config: {
              questions: [
                { id: 'def_own', type: 'textarea', label: 'Your own definition of a more worthwhile human being (p. 169)' },
                { id: 'def_success', type: 'textarea', label: 'Problems with defining a worthwhile human as someone who is very successful? (p. 170)' },
                { id: 'def_50pct', type: 'textarea', label: 'Problems with defining a worthwhile human as successful > 50% of the time? (p. 170)' },
                { id: 'def_scale', type: 'textarea', label: 'Problems with a 0–1,000 sliding scale of success = worthwhileness? (p. 171)' },
                { id: 'def_something', type: 'textarea', label: 'Problems with “successful at something = worthwhile”? (p. 172)' },
                { id: 'def_helps', type: 'textarea', label: 'Problems with “someone who helps others / helps lots of people is more worthwhile”? (pp. 172–173)' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch25',
        num: 25,
        title: 'Chapter 25: Are Some People Less Worthwhile? Are You One of Them?',
        pages: 'pp. 174–176',
        summary: 'Challenge the concept of “inferior” or “worthless” human beings.',
        exercises: [
          {
            id: 'ch25_distortions_quiz',
            title: 'Cognitive Distortions Quiz (Inferiority)',
            engine: 'distortions_quiz',
            pages: 'p. 175',
            config: {},
          },
          {
            id: 'ch25_inferior',
            title: 'Defining an Inferior or Worthless Human',
            engine: 'reflection',
            pages: 'p. 176',
            config: {
              questions: [
                { id: 'inf_achieve', type: 'textarea', label: 'Problems with defining an inferior/worthless human as someone who hasn’t achieved anything significant? (p. 176)' },
                { id: 'inf_tyrant', type: 'textarea', label: 'Problems with defining a worthless human as someone who hurts/kills others? (p. 176)' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch26',
        num: 26,
        title: 'Chapter 26: Let’s Be Specific: What Are Your Flaws?',
        pages: 'pp. 177–178',
        summary: 'Embrace your specific flaws without global self-judgment.',
        exercises: [
          {
            id: 'ch26_distortions_quiz',
            title: 'Cognitive Distortions Quiz & Specific Flaws',
            engine: 'distortions_quiz',
            pages: 'p. 178',
            config: {},
          },
        ],
      },
      {
        id: 'ch27',
        num: 27,
        title: 'Chapter 27: How to Join the Grateful Dead!',
        pages: 'pp. 179–182',
        summary: 'Practice letting go of ego in relationships using Lee’s Relationship Journal and the Five Secrets (EAR).',
        exercises: [
          {
            id: 'ch27_relationship',
            title: 'Relationship Journal & EAR Practice (Ch 27)',
            engine: 'relationship_journal',
            pages: 'pp. 180–182',
            config: {},
          },
        ],
      },
    ],
  },
  {
    id: 'sec4',
    title: 'Section IV: Relapse Prevention Training',
    chapters: [
      {
        id: 'ch28',
        num: 28,
        title: 'Chapter 28: How Are You Feeling Now?',
        pages: 'pp. 185–188',
        summary: 'Retake the 6 core scales and use the Score Calculator to measure your transformation since Chapter 1.',
        exercises: [
          {
            id: 'ch28_retake',
            title: 'Retake Mood, Relationship, Temptations & Happiness Scales',
            engine: 'assessment',
            pages: 'pp. 185–188',
            config: {
              phase: 'retake',
              scales: ['depression', 'anxiety', 'anger', 'relationship', 'temptations', 'happiness'],
              showComparisonTable: true,
            },
          },
        ],
      },
      {
        id: 'ch29',
        num: 29,
        title: 'Chapter 29: Feeling Great for Good!',
        pages: 'pp. 189–191',
        summary: 'Prepare for future setbacks by completing the Relapse Prevention Journal before negative thoughts return.',
        exercises: [
          {
            id: 'ch29_relapse_journal',
            title: 'Relapse Prevention Journal',
            engine: 'daily_mood_journal',
            pages: 'p. 190',
            config: { presetKey: 'relapse_ch29', description: 'Pre-loaded with the 10 classic relapse thoughts from p. 190. Practice crushing each one now!' },
          },
          {
            id: 'ch29_distortions_quiz',
            title: 'Cognitive Distortions Quiz (Relapse Thought #1)',
            engine: 'distortions_quiz',
            pages: 'p. 191',
            config: { promptThought: '“This relapse proves that I’ll never get better. I’m a hopeless case.”' },
          },
        ],
      },
    ],
  },
  {
    id: 'sec5',
    title: 'Section V: Research Update — Does Science Support TEAM-CBT?',
    chapters: [
      {
        id: 'ch30',
        num: 30,
        title: 'Chapter 30: TEAM-CBT and the Art of Micro-Neurosurgery',
        pages: 'p. 193',
        summary: 'Recommended neuroscience & framing reading list (Lakoff, LeDoux, Sapolsky) and personal takeaways.',
        exercises: [
          {
            id: 'ch30_notes',
            title: 'Reading & Reflection Notes',
            engine: 'reflection',
            pages: 'p. 193',
            config: {
              questions: [
                { id: 'neuro_notes', type: 'textarea', label: 'Key takeaways from Chapter 30 & neuroscience reading' },
              ],
            },
          },
        ],
      },
      {
        id: 'ch31',
        num: 31,
        title: 'Chapter 31: What Causes Depression and Anxiety? What’s the Best Way to Treat It?',
        pages: 'pp. 194–197',
        summary: 'Full Before & After Session Mood Survey, Relationship Satisfaction, Homework Tracker, and Evaluation of Therapy Session.',
        exercises: [
          {
            id: 'ch31_brief_mood',
            title: 'Brief Mood Survey, Happiness & Relationship (Before & After Session)',
            engine: 'assessment',
            pages: 'pp. 195–196',
            config: {
              phase: 'before_after',
              scales: ['depression', 'suicidal', 'anxiety', 'anger', 'happiness', 'relationship'],
            },
          },
          {
            id: 'ch31_session_eval',
            title: 'Evaluation of Therapy / Self-Help Session',
            engine: 'session_eval',
            pages: 'p. 197',
            config: {},
          },
        ],
      },
    ],
  },
  {
    id: 'sec6',
    title: 'Section VI: Additional Resources — Fifty Ways to Untwist Your Thinking',
    chapters: [
      {
        id: 'ch33',
        num: 33,
        title: 'Chapter 33: Fifty Ways to Untwist Your Thinking',
        pages: 'pp. 199–223',
        summary: 'Complete interactive encyclopedia of all 50 TEAM-CBT techniques plus workable behavioral tools (#15, #32, #33, #34, #35, #36, #42, #50).',
        exercises: [
          {
            id: 'ch33_techniques_hub',
            title: '50 Techniques Encyclopedia & Reference Cards',
            engine: 'techniques_hub',
            pages: 'pp. 200–223',
            config: {},
          },
          {
            id: 'ch33_decision_tool',
            title: 'Tool #32: Decision-Making Tool (Option A vs. Option B)',
            engine: 'decision_tool',
            pages: 'p. 210',
            config: {},
          },
          {
            id: 'ch33_behavioral_tools',
            title: 'Behavioral & Exposure Tools (#15, #33, #34, #35, #36, #42, #50)',
            engine: 'behavioral_tools',
            pages: 'pp. 203, 210–217',
            config: {},
          },
        ],
      },
    ],
  },
];

export function findExerciseById(exerciseId) {
  for (const sec of BOOK_SECTIONS) {
    for (const ch of sec.chapters) {
      for (const ex of ch.exercises) {
        if (ex.id === exerciseId) {
          return { section: sec, chapter: ch, exercise: ex };
        }
      }
    }
  }
  return null;
}
