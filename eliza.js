/* Eliza-style rule-based chatbot engine.
   No server, no libraries: keyword rules, regex decomposition,
   pronoun reflection, and a small memory. */

(function (root) {
  'use strict';

  var reflections = {
    'i': 'you', "i'm": 'you are', 'im': 'you are', 'am': 'are', 'was': 'were',
    "i'd": 'you would', "i've": 'you have', "i'll": 'you will',
    'my': 'your', 'me': 'you', 'myself': 'yourself',
    'you': 'I', "you're": 'I am', "you've": 'I have', "you'll": 'I will',
    'your': 'my', 'yours': 'mine', 'yourself': 'myself', 'are': 'am'
  };

  function reflect(fragment) {
    return fragment
      .split(/\s+/)
      .map(function (w) { return reflections.hasOwnProperty(w) ? reflections[w] : w; })
      .join(' ');
  }

  function clean(text) {
    return text
      .toLowerCase()
      .replace(/[.!?,;:"]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* Each rule: a keyword rank (higher wins) and a list of
     [regex, [responses]] pairs. $1 is replaced by the reflected capture. */
  var rules = [
    {
      rank: 100,
      patterns: [
        [/\b(suicide|kill myself|want to die|end my life|hurt myself)\b/, [
          "I'm only a simple program, and I can't give you the help you deserve. If you are thinking about hurting yourself, please call or text 988 (in the US) or reach out to someone you trust right now."
        ]]
      ]
    },
    {
      rank: 20,
      patterns: [
        [/\bi need (.+)/, [
          'Why do you need $1?',
          'Would it really help you to get $1?',
          'Are you sure you need $1?'
        ]],
        [/\bi want (.+)/, [
          'What would it mean to you if you got $1?',
          'Why do you want $1?',
          'What would you do if you got $1?'
        ]]
      ]
    },
    {
      rank: 19,
      patterns: [
        [/\bi (?:am|m) (?:feeling )?(.+)/, [
          'How long have you been $1?',
          'Do you believe it is normal to be $1?',
          'Do you enjoy being $1?',
          'How does being $1 make you feel?'
        ]],
        [/\bi feel (.+)/, [
          'Tell me more about feeling $1.',
          'Do you often feel $1?',
          'When you feel $1, what do you do?',
          'What do you think is behind feeling $1?'
        ]]
      ]
    },
    {
      rank: 18,
      patterns: [
        [/\bi (?:can't|cannot) (.+)/, [
          'What makes you think you cannot $1?',
          'Have you tried to $1?',
          'Perhaps you could $1 if you really wanted to.'
        ]],
        [/\bi don't (.+)/, [
          "Why don't you $1?",
          'Do you wish you could $1?',
          'Does it bother you that you do not $1?'
        ]],
        [/\bi (?:was|used to) (.+)/, [
          'What made you $1 back then?',
          'Do you think about that time often?'
        ]]
      ]
    },
    {
      rank: 17,
      patterns: [
        [/\bi (?:think|believe|guess) (.+)/, [
          'Do you really think $1?',
          'What makes you believe $1?',
          'But you are not sure $1.'
        ]],
        [/\bi (?:hate|love|like) (.+)/, [
          'What is it about $1 that stirs that feeling in you?',
          'How long have you felt that way about $1?'
        ]]
      ]
    },
    {
      rank: 16,
      patterns: [
        [/\b(?:because|cause)\b (.*)/, [
          'Is that the real reason?',
          'What other reasons come to mind?',
          'Does that reason explain anything else?'
        ]],
        [/\bwhy (?:don't|do not) you (.+)/, [
          'Do you really believe I do not $1?',
          'Perhaps one day I will $1.'
        ]],
        [/\bwhy (?:can't|cannot) i (.+)/, [
          'Do you think you should be able to $1?',
          'What would it take for you to $1?'
        ]]
      ]
    },
    {
      rank: 15,
      patterns: [
        [/\b(mother|mom|father|dad|sister|brother|family|parents|wife|husband|son|daughter|girlfriend|boyfriend)\b/, [
          'Tell me more about your family.',
          'How do you get along with your $1?',
          'What is your relationship with your $1 like?',
          'Who else in your life comes to mind?'
        ]]
      ]
    },
    {
      rank: 14,
      patterns: [
        [/\b(school|class|classes|exam|exams|homework|professor|college|grade|grades|major|assignment)\b/, [
          'How do you feel about school right now?',
          'What part of school weighs on you most?',
          'Does your work ever feel like too much?',
          'Tell me more about your $1.'
        ]],
        [/\b(job|work|boss|internship|career|interview)\b/, [
          'How does your $1 affect the rest of your life?',
          'What do you want out of your work?',
          'Tell me more about your $1.'
        ]]
      ]
    },
    {
      rank: 13,
      patterns: [
        [/\b(dream|dreams|dreamed|nightmare)\b/, [
          'What does that dream suggest to you?',
          'Do you dream often?',
          'What persons appear in your dreams?'
        ]],
        [/\b(computer|computers|machine|robot|ai|artificial intelligence|chatbot|program)\b/, [
          'Do computers worry you?',
          'Why do you mention computers?',
          'What do you think machines have to do with your problem?',
          'Do you think a program like me can really understand you?'
        ]]
      ]
    },
    {
      rank: 12,
      patterns: [
        [/\bare you (.+)/, [
          'Why does it matter whether I am $1?',
          'Would you prefer it if I were not $1?',
          'Perhaps you believe I am $1.'
        ]],
        [/\byou are (.+)/, [
          'What makes you think I am $1?',
          'Does it please you to believe I am $1?',
          'Do you sometimes wish you were $1?'
        ]],
        [/\b(?:what|who) are you\b/, [
          'I am a small rule-based program, a cousin of the original ELIZA. I mostly listen.',
          'Just a pattern matcher that likes to ask questions. What about you?'
        ]]
      ]
    },
    {
      rank: 10,
      patterns: [
        [/\b(?:remember|recall) (.+)/, [
          'Do you often think of $1?',
          'What else do you remember about $1?',
          'Why do you recall $1 right now?'
        ]],
        [/\b(always|never)\b/, [
          'Can you think of a specific example?',
          'Really, $1?',
          'When was the last time that was not true?'
        ]],
        [/\b(everyone|everybody|nobody|no one)\b/, [
          'Surely not $1.',
          'Can you think of anyone in particular?',
          'Who, for example?'
        ]]
      ]
    },
    {
      rank: 8,
      patterns: [
        [/\b(sorry|apologize)\b/, [
          'There is no need to apologize.',
          'Apologies are not necessary here.',
          'What feelings come up when you apologize?'
        ]],
        [/\b(thanks|thank you)\b/, [
          'You are welcome. What else is on your mind?',
          'Happy to listen. Where would you like to go next?'
        ]]
      ]
    },
    {
      rank: 6,
      patterns: [
        [/^(?:hello|hi|hey|howdy|greetings)\b/, [
          'Hello. How are you feeling today?',
          'Hi there. What is on your mind?',
          'Hello. Please tell me what is bothering you.'
        ]],
        [/\b(?:bye|goodbye|quit|exit)\b/, [
          'Goodbye. Thank you for talking with me.',
          'Take care. Come back any time.'
        ]]
      ]
    },
    {
      rank: 5,
      patterns: [
        [/^(?:yes|yeah|yep|sure|definitely)\b/, [
          'You seem quite sure.',
          'I see. Can you say more about that?',
          'Okay. Why do you say that?'
        ]],
        [/^(?:no|nope|nah)\b/, [
          'Why not?',
          'You seem a little hesitant.',
          'Are you saying no just to be negative?'
        ]],
        [/\b(?:maybe|perhaps|possibly)\b/, [
          'You do not seem certain.',
          'Why the uncertain tone?',
          'What would make you more certain?'
        ]]
      ]
    },
    {
      rank: 3,
      patterns: [
        [/\b(?:what|how|why|when|where|who)\b.*/, [
          'Why do you ask?',
          'What do you think?',
          'Does that question matter to you for a reason?',
          'What answer would please you most?'
        ]]
      ]
    }
  ];

  var fallbacks = [
    'Please tell me more.',
    'I see. Go on.',
    'Can you elaborate on that?',
    'How does that make you feel?',
    'Let us explore that a bit further.',
    'What does that suggest to you?',
    'Why do you say that?'
  ];

  var memoryLeads = [
    'Earlier you mentioned $1. Does that connect to this?',
    'Let us return to something you said before: $1. Tell me more.'
  ];

  function Eliza() {
    this.counters = {};
    this.memory = [];
    this.fallbackIndex = 0;
    this.turns = 0;
  }

  Eliza.prototype.greeting = function () {
    return 'Hello, I am Eliza. I am a simple rule-based chatbot. What is on your mind today?';
  };

  Eliza.prototype._pick = function (id, options) {
    var i = this.counters[id] || 0;
    this.counters[id] = i + 1;
    return options[i % options.length];
  };

  Eliza.prototype.respond = function (input) {
    this.turns += 1;
    var text = clean(input);

    if (!text) {
      return 'Please say something. I am listening.';
    }

    var best = null;

    for (var r = 0; r < rules.length; r++) {
      var rule = rules[r];
      for (var p = 0; p < rule.patterns.length; p++) {
        var re = rule.patterns[p][0];
        var match = text.match(re);
        if (match && (!best || rule.rank > best.rank)) {
          best = {
            rank: rule.rank,
            match: match,
            responses: rule.patterns[p][1],
            id: r + '-' + p
          };
        }
      }
    }

    if (best) {
      var captured = best.match[1] ? reflect(best.match[1]) : '';
      var reply = this._pick(best.id, best.responses).replace(/\$1/g, captured);

      // Save a "my ..." style statement for later recall.
      var mine = text.match(/\bmy (.+)/);
      if (mine && best.rank < 100) {
        this.memory.push('your ' + reflect(mine[1]));
        if (this.memory.length > 5) { this.memory.shift(); }
      }
      return reply.replace(/\s+/g, ' ').trim();
    }

    // No keyword matched: sometimes bring back a remembered topic.
    if (this.memory.length > 0 && this.turns % 3 === 0) {
      var topic = this.memory.shift();
      return this._pick('memory', memoryLeads).replace(/\$1/g, topic);
    }

    var line = fallbacks[this.fallbackIndex % fallbacks.length];
    this.fallbackIndex += 1;
    return line;
  };

  root.Eliza = Eliza;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Eliza;
  }
})(typeof window !== 'undefined' ? window : this);
